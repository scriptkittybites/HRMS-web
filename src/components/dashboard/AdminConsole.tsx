"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Download,
  FileJson,
  FileSpreadsheet,
  Plus,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  updateStaffClearanceAction,
  upsertSuiteAction,
} from "@/app/actions/admin";
import type {
  Profile,
  RoomCategory,
  RoomPhysicalStatus,
  StaffRole,
} from "@/types/database";

export interface AdminSuiteRow {
  id: string;
  room_number: string;
  floor: number;
  category_id: string;
  category_name: string;
  physical_status: RoomPhysicalStatus;
  corridor_order: number;
}

interface AdminConsoleProps {
  currentAdminId: string;
  staffName: string;
  suites: AdminSuiteRow[];
  categories: RoomCategory[];
  staffProfiles: Profile[];
  exportPayload: {
    bookings: Record<string, unknown>[];
    auditLogs: Record<string, unknown>[];
  };
}

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (val: unknown) => {
    const str =
      val === null || val === undefined
        ? ""
        : typeof val === "object"
        ? JSON.stringify(val)
        : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  return [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(",")),
  ].join("\n");
}

export function AdminConsole({
  currentAdminId,
  staffName,
  suites,
  categories,
  staffProfiles,
  exportPayload,
}: AdminConsoleProps) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [roomNumber, setRoomNumber] = useState("");
  const [floor, setFloor] = useState(1);
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [physicalStatus, setPhysicalStatus] =
    useState<RoomPhysicalStatus>("ready");
  const [corridorOrder, setCorridorOrder] = useState(7);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function handleAddSuite(e: React.FormEvent) {
    e.preventDefault();
    setBusyId("add-suite");
    setFeedback(null);

    const res = await upsertSuiteAction({
      roomNumber,
      floor,
      categoryId,
      physicalStatus,
      corridorOrder,
    });

    setBusyId(null);

    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Failed to save suite." });
      return;
    }

    setRoomNumber("");
    setFeedback({
      type: "ok",
      text: `Suite ${roomNumber} added to Floor 0${floor}.`,
    });
    router.refresh();
  }

  async function handleStaffUpdate(
    target: Profile,
    nextRole: StaffRole,
    nextActive: boolean
  ) {
    setBusyId(target.id);
    setFeedback(null);
    const res = await updateStaffClearanceAction({
      targetProfileId: target.id,
      role: nextRole,
      isActive: nextActive,
    });
    setBusyId(null);

    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Staff update failed." });
      return;
    }

    setFeedback({
      type: "ok",
      text: `Updated clearance for ${target.full_name} (${nextRole}).`,
    });
    router.refresh();
  }

  function handleFullJsonBackup() {
    const stamp = new Date().toISOString().split("T")[0];
    downloadBlob(
      `daffodil-backup-${stamp}.json`,
      JSON.stringify(
        {
          exported_at: new Date().toISOString(),
          hotel: "THE DAFFODIL Dhaka",
          categories,
          suites,
          staff_profiles: staffProfiles,
          bookings: exportPayload.bookings,
          audit_logs: exportPayload.auditLogs,
        },
        null,
        2
      ),
      "application/json"
    );
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.26em] text-gold">
            <ShieldCheck className="w-4 h-4" />
            Administrator Clearance · {staffName}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-ink">
            Admin Command Center
          </h1>
        </div>

        <button
          type="button"
          onClick={handleFullJsonBackup}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-mono font-semibold uppercase tracking-[0.18em] cursor-pointer shadow-lg self-start md:self-auto"
          style={{
            background: "var(--brass-metallic)",
            color: "var(--accent-ink)",
          }}
        >
          <FileJson className="w-4 h-4" />
          <span>Full JSON Backup</span>
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-2xl border border-border bg-elevated/70 px-5 py-3.5 flex items-center justify-between gap-3 text-sm"
        >
          <span
            className="font-medium"
            style={{
              color:
                feedback.type === "ok"
                  ? "var(--status-available)"
                  : "var(--status-occupied)",
            }}
          >
            {feedback.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-muted hover:text-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Section 1: Suite Inventory + Add Suite Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAddSuite}
          className="lg:col-span-4 rounded-3xl border border-border bg-surface p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-gold" />
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Register New Suite
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              placeholder="Suite # (e.g. 107)"
              className="px-3.5 py-2.5 rounded-xl bg-canvas border border-border font-mono text-sm text-ink focus:outline-none focus:border-gold"
            />
            <select
              value={floor}
              onChange={(e) => setFloor(Number(e.target.value))}
              className="px-3.5 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
            >
              <option value={1}>Floor 01</option>
              <option value={2}>Floor 02</option>
              <option value={3}>Floor 03</option>
            </select>
          </div>

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-3">
            <select
              value={physicalStatus}
              onChange={(e) =>
                setPhysicalStatus(e.target.value as RoomPhysicalStatus)
              }
              className="px-3.5 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
            >
              <option value="ready">Ready</option>
              <option value="maintenance">Maintenance</option>
              <option value="inactive">Inactive</option>
            </select>
            <input
              type="number"
              min={1}
              value={corridorOrder}
              onChange={(e) => setCorridorOrder(Number(e.target.value))}
              placeholder="Order"
              className="px-3.5 py-2.5 rounded-xl bg-canvas border border-border font-mono text-sm text-ink focus:outline-none focus:border-gold"
            />
          </div>

          <button
            type="submit"
            disabled={busyId === "add-suite"}
            className="w-full py-3 rounded-full text-xs font-mono font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            style={{
              background: "var(--brass-metallic)",
              color: "var(--accent-ink)",
            }}
          >
            <Plus className="w-4 h-4" />
            <span>Add Suite to Corridor</span>
          </button>
        </form>

        <div className="lg:col-span-8 rounded-3xl border border-border bg-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Suite Inventory ({suites.length})
            </h2>
            <button
              type="button"
              onClick={() =>
                downloadBlob(
                  "daffodil-suites.csv",
                  toCsv(
                    suites as unknown as Record<string, unknown>[]
                  ),
                  "text/csv"
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-border hover:border-gold/50 text-xs font-mono uppercase tracking-wider text-ink cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-gold" />
              <span>CSV</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {suites.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-border bg-canvas/60 p-3 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-lg font-semibold text-ink">
                    {s.room_number}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-gold">
                    FL 0{s.floor}
                  </span>
                </div>
                <p className="text-xs text-muted truncate">{s.category_name}</p>
                <p className="font-mono text-[11px] uppercase text-ink">
                  {s.physical_status}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Staff RBAC Governance */}
      <section className="rounded-3xl border border-border bg-surface overflow-hidden shadow-xl">
        <div className="px-6 py-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-gold" />
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Staff Role Governance ({staffProfiles.length})
            </h2>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-border bg-elevated/50 font-mono text-xs uppercase tracking-[0.16em] text-muted">
                <th className="py-3.5 px-6">Staff Member</th>
                <th className="py-3.5 px-6">Email</th>
                <th className="py-3.5 px-6">Assigned Role</th>
                <th className="py-3.5 px-6 text-right">Access Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70 text-sm">
              {staffProfiles.map((member) => {
                const isSelf = member.id === currentAdminId;
                return (
                  <tr key={member.id} className="hover:bg-elevated/30">
                    <td className="py-4 px-6 font-medium text-ink">
                      {member.full_name}{" "}
                      {isSelf && (
                        <span className="ml-1 font-mono text-[10px] uppercase text-gold">
                          (You)
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 font-mono text-xs text-muted">
                      {member.email}
                    </td>
                    <td className="py-4 px-6">
                      <select
                        disabled={busyId === member.id || isSelf}
                        value={member.role}
                        onChange={(e) =>
                          void handleStaffUpdate(
                            member,
                            e.target.value as StaffRole,
                            member.is_active
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-canvas border border-border font-mono text-xs uppercase text-ink focus:outline-none focus:border-gold disabled:opacity-50"
                      >
                        <option value="admin">admin</option>
                        <option value="manager">manager</option>
                        <option value="receptionist">receptionist</option>
                        <option value="auditor">auditor</option>
                      </select>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        type="button"
                        disabled={busyId === member.id || isSelf}
                        onClick={() =>
                          void handleStaffUpdate(
                            member,
                            member.role,
                            !member.is_active
                          )
                        }
                        className={`px-3.5 py-1.5 rounded-full border text-xs font-mono uppercase tracking-wider cursor-pointer disabled:opacity-50 ${
                          member.is_active
                            ? "border-emerald-500/50 text-emerald-400"
                            : "border-rose-500/50 text-rose-400"
                        }`}
                      >
                        {member.is_active ? "Active" : "Suspended"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 3: Data Export & Backup Center */}
      <section className="rounded-3xl border border-border bg-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
            Data Backup &amp; Portability
          </p>
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Export Operational Records
          </h2>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              downloadBlob(
                "daffodil-bookings-vat.csv",
                toCsv(exportPayload.bookings),
                "text/csv"
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-border hover:border-gold/55 text-xs font-mono uppercase tracking-wider text-ink cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-gold" />
            <span>Bookings &amp; VAT CSV</span>
          </button>

          <button
            type="button"
            onClick={() =>
              downloadBlob(
                "daffodil-audit-logs.csv",
                toCsv(exportPayload.auditLogs),
                "text/csv"
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-border hover:border-gold/55 text-xs font-mono uppercase tracking-wider text-ink cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-gold" />
            <span>Audit Logs CSV</span>
          </button>
        </div>
      </section>
    </div>
  );
}
