"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, FileText, Search } from "lucide-react";
import { formatBDT } from "@/lib/pricing";

export interface WingRevenuePoint {
  wing: string;
  subtotal: number;
  vat: number;
  bookingsCount: number;
}

export interface StatusMixPoint {
  name: string;
  value: number;
  color: string;
}

export interface AuditLogRow {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  actor_name: string;
  actor_role: string;
}

function subscribeClient() {
  return () => {};
}

interface AuditorConsoleProps {
  staffName: string;
  grossRevenue: number;
  vatCollected: number;
  checkoutRevenue: number;
  occupancyRate: number;
  wingData: WingRevenuePoint[];
  statusMix: StatusMixPoint[];
  auditLogs: AuditLogRow[];
}

export function AuditorConsole({
  staffName,
  grossRevenue,
  vatCollected,
  checkoutRevenue,
  occupancyRate,
  wingData,
  statusMix,
  auditLogs,
}: AuditorConsoleProps) {
  const isClient = useSyncExternalStore(
    subscribeClient,
    () => true,
    () => false
  );
  const [logFilter, setLogFilter] = useState<"all" | "checkout" | "operations">(
    "all"
  );
  const [search, setSearch] = useState("");

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditLogs.filter((log) => {
      if (logFilter === "checkout" && log.action !== "CHECK_OUT") return false;
      if (logFilter === "operations" && log.action === "CHECK_OUT") return false;
      if (!q) return true;
      const metaStr = JSON.stringify(log.metadata).toLowerCase();
      return (
        log.action.toLowerCase().includes(q) ||
        log.actor_name.toLowerCase().includes(q) ||
        metaStr.includes(q)
      );
    });
  }, [auditLogs, logFilter, search]);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.26em] text-gold">
            <BarChart3 className="w-4 h-4" />
            Read-Only Financial Clearance · {staffName}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-ink">
            Auditor Revenue &amp; Compliance
          </h1>
        </div>
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
          BDT (৳) · 15% Govt. VAT Ledger
        </span>
      </div>

      {/* Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-1.5">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            Locked Gross Revenue
          </p>
          <p className="font-mono text-2xl font-semibold text-gold">
            {formatBDT(grossRevenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-1.5">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            15% VAT Collected
          </p>
          <p className="font-mono text-2xl font-semibold text-ink">
            {formatBDT(vatCollected)}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-1.5">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            Settled Checkouts
          </p>
          <p
            className="font-mono text-2xl font-semibold"
            style={{ color: "var(--status-available)" }}
          >
            {formatBDT(checkoutRevenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-1.5">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            Active Occupancy
          </p>
          <p className="font-serif text-4xl font-semibold text-ink">
            {occupancyRate}%
          </p>
        </div>
      </div>

      {/* Nocturne Recharts Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl border border-border bg-surface p-6 space-y-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
              Wing Yield Breakdown
            </p>
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Net Revenue vs. 15% VAT (BDT)
            </h2>
          </div>

          <div className="h-72 w-full">
            {isClient ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={wingData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(214,184,130,0.14)"
                  />
                  <XAxis
                    dataKey="wing"
                    stroke="#c2b8a9"
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis stroke="#c2b8a9" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#141210",
                      borderColor: "rgba(214,184,130,0.35)",
                      borderRadius: "12px",
                      color: "#faf6ee",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="subtotal"
                    name="Net Subtotal (৳)"
                    fill="#d6b578"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="vat"
                    name="15% VAT (৳)"
                    fill="#34d399"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-2xl bg-elevated/40 animate-pulse" />
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-border bg-surface p-6 space-y-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
              Folio Distribution
            </p>
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Reservation Lifecycle Mix
            </h2>
          </div>

          <div className="h-56 w-full">
            {isClient ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusMix}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={4}
                  >
                    {statusMix.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#141210",
                      borderColor: "rgba(214,184,130,0.35)",
                      borderRadius: "12px",
                      color: "#faf6ee",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-2xl bg-elevated/40 animate-pulse" />
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-2">
            {statusMix.map((s) => (
              <div key={s.name} className="flex items-center gap-2 text-xs">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                <span className="font-mono text-muted">
                  {s.name} ({s.value})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Immutable Audit Log */}
      <section className="rounded-3xl border border-border bg-surface overflow-hidden shadow-xl">
        <div className="p-6 border-b border-border flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
              Immutable Compliance Trail
            </p>
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Completed Checkouts &amp; Staff Audit Log
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gold absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search action, actor, ref..."
                className="pl-10 pr-4 py-2 rounded-full bg-canvas border border-border text-xs text-ink focus:outline-none focus:border-gold"
              />
            </div>

            {(["all", "checkout", "operations"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setLogFilter(f)}
                className={`px-3.5 py-2 rounded-full border text-xs font-mono uppercase tracking-wider cursor-pointer ${
                  logFilter === f
                    ? "border-gold bg-elevated text-ink font-semibold"
                    : "border-border text-muted hover:text-ink"
                }`}
              >
                {f === "checkout" ? "Checkouts Only" : f}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-border bg-elevated/50 font-mono text-xs uppercase tracking-[0.16em] text-muted">
                <th className="py-3.5 px-5">Timestamp</th>
                <th className="py-3.5 px-5">Action</th>
                <th className="py-3.5 px-5">Staff Actor</th>
                <th className="py-3.5 px-5">Details / Snapshot</th>
                <th className="py-3.5 px-5 text-right">Folio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70 text-xs">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-muted">
                    No audit trail records found yet. Perform a check-out or
                    tariff update to record events.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-elevated/30">
                    <td className="py-3.5 px-5 font-mono text-muted whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString("en-GB", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="px-2.5 py-1 rounded-full border border-gold/40 bg-elevated font-mono text-[11px] uppercase tracking-wider text-gold">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="font-medium text-ink">
                        {log.actor_name}
                      </span>{" "}
                      <span className="font-mono text-muted">
                        ({log.actor_role})
                      </span>
                    </td>
                    <td className="py-3.5 px-5 font-mono text-muted max-w-md truncate">
                      {JSON.stringify(log.metadata)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {log.entity_type === "booking" && log.entity_id ? (
                        <Link
                          href={`/invoice/${log.entity_id}`}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-border hover:border-gold/50 text-ink"
                        >
                          <FileText className="w-3 h-3 text-gold" />
                          <span>Invoice</span>
                        </Link>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
