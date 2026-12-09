"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Radio,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Wrench,
  X,
} from "lucide-react";
import {
  createDiscountAction,
  toggleDiscountAction,
  updateCategoryTariffAction,
  updateRoomStatusAction,
} from "@/app/actions/manager";
import { formatBDT } from "@/lib/pricing";
import type { RoomPhysicalStatus } from "@/types/database";

export interface ManagerRoomRow {
  id: string;
  room_number: string;
  floor: number;
  physical_status: RoomPhysicalStatus;
  category_name: string;
}

export interface ManagerCategoryRow {
  id: string;
  name: string;
  base_price: number;
  capacity: number;
}

export interface ManagerDiscountRow {
  id: string;
  category_id: string | null;
  category_name: string | null;
  name: string;
  discount_percent: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

const STATUS_OPTS: { value: RoomPhysicalStatus; label: string; dot: string }[] =
  [
    { value: "ready", label: "Ready", dot: "var(--status-available)" },
    {
      value: "maintenance",
      label: "Maintenance",
      dot: "var(--status-maintenance)",
    },
    { value: "inactive", label: "Inactive", dot: "var(--status-inactive)" },
  ];

interface ManagerConsoleProps {
  staffName: string;
  rooms: ManagerRoomRow[];
  categories: ManagerCategoryRow[];
  discounts: ManagerDiscountRow[];
}

export function ManagerConsole({
  staffName,
  rooms,
  categories,
  discounts,
}: ManagerConsoleProps) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [tariffInputs, setTariffInputs] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        categories.map((c) => [c.id, String(Number(c.base_price))])
      )
  );
  const [offerName, setOfferName] = useState("");
  const [offerCategoryId, setOfferCategoryId] = useState("");
  const [offerPercent, setOfferPercent] = useState("10");
  const [offerStart, setOfferStart] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [offerEnd, setOfferEnd] = useState(() => {
    const dt = new Date();
    dt.setDate(dt.getDate() + 30);
    return dt.toISOString().split("T")[0];
  });
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function handleRoomStatus(
    roomId: string,
    status: RoomPhysicalStatus,
    roomNum: string
  ) {
    setBusyId(roomId);
    setFeedback(null);
    const res = await updateRoomStatusAction(roomId, status);
    setBusyId(null);

    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Update failed." });
      return;
    }

    setFeedback({
      type: "ok",
      text: `Suite ${roomNum} set to ${status} — live 3D corridor updated.`,
    });
    router.refresh();
  }

  async function handleSaveTariff(cat: ManagerCategoryRow) {
    const num = Number(tariffInputs[cat.id]);
    setBusyId(cat.id);
    setFeedback(null);
    const res = await updateCategoryTariffAction(cat.id, num);
    setBusyId(null);

    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Tariff update failed." });
      return;
    }

    setFeedback({
      type: "ok",
      text: `${cat.name} base rate updated to ${formatBDT(num)} for future bookings.`,
    });
    router.refresh();
  }

  async function handleCreateDiscount(e: React.FormEvent) {
    e.preventDefault();
    setBusyId("new-offer");
    setFeedback(null);

    const res = await createDiscountAction({
      categoryId: offerCategoryId || null,
      name: offerName,
      discountPercent: Number(offerPercent),
      startDate: offerStart,
      endDate: offerEnd,
    });

    setBusyId(null);

    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Failed to add offer." });
      return;
    }

    setOfferName("");
    setFeedback({
      type: "ok",
      text: "Seasonal privilege published to live availability.",
    });
    router.refresh();
  }

  async function handleToggleDiscount(d: ManagerDiscountRow) {
    setBusyId(d.id);
    const res = await toggleDiscountAction(d.id, !d.is_active);
    setBusyId(null);

    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Toggle failed." });
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.26em] text-gold">
            <SlidersHorizontal className="w-4 h-4" />
            Suite Operations Clearance · {staffName}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-ink">
            Manager Suite &amp; Yield Control
          </h1>
        </div>

        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-surface font-mono text-xs uppercase tracking-[0.16em] text-ink">
          <Radio
            className="w-3.5 h-3.5 animate-pulse"
            style={{ color: "var(--status-available)" }}
          />
          <span>Syncs Live to 3D Corridor</span>
        </span>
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

      {/* Section 1: Live Physical Suite Status Matrix */}
      <section className="space-y-5">
        <div className="flex items-center gap-2.5">
          <Wrench className="w-4 h-4 text-gold" />
          <h2 className="font-serif text-3xl font-semibold text-ink">
            Corridor Physical Status Matrix
          </h2>
        </div>

        {[1, 2, 3].map((floor) => {
          const floorRooms = rooms.filter((r) => r.floor === floor);
          if (floorRooms.length === 0) return null;

          return (
            <div key={floor} className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-gold">
                Floor 0{floor} · {floorRooms[0]?.category_name}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {floorRooms.map((room) => {
                  const activeOpt = STATUS_OPTS.find(
                    (o) => o.value === room.physical_status
                  );

                  return (
                    <div
                      key={room.id}
                      className="rounded-2xl border border-border bg-surface p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-2xl font-semibold text-ink">
                          Suite {room.room_number}
                        </span>
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor: activeOpt?.dot,
                            boxShadow: `0 0 10px ${activeOpt?.dot}`,
                          }}
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {STATUS_OPTS.map((opt) => {
                          const selected = room.physical_status === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              disabled={busyId === room.id}
                              onClick={() =>
                                void handleRoomStatus(
                                  room.id,
                                  opt.value,
                                  room.room_number
                                )
                              }
                              className={`py-2 px-2 rounded-xl border text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${
                                selected
                                  ? "border-gold bg-elevated text-ink font-semibold"
                                  : "border-border bg-canvas/50 text-muted hover:text-ink"
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* Section 2: Category Base BDT Tariffs */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Tag className="w-4 h-4 text-gold" />
            <h2 className="font-serif text-3xl font-semibold text-ink">
              Wing Base Tariffs (BDT ৳)
            </h2>
          </div>
          <p className="text-xs text-muted">
            Updates apply to new reservations only; existing invoices stay
            locked.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-2xl border border-border bg-surface p-6 space-y-4"
            >
              <div>
                <h3 className="font-serif text-2xl font-semibold text-ink">
                  {cat.name}
                </h3>
                <p className="font-mono text-xs text-muted">
                  Capacity: Up to {cat.capacity} Guests
                </p>
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase tracking-[0.16em] text-muted">
                  Nightly Base Rate (BDT)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="500"
                    step="100"
                    value={tariffInputs[cat.id] ?? ""}
                    onChange={(e) =>
                      setTariffInputs((prev) => ({
                        ...prev,
                        [cat.id]: e.target.value,
                      }))
                    }
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-canvas border border-border font-mono text-sm text-ink focus:outline-none focus:border-gold"
                  />
                  <button
                    type="button"
                    disabled={busyId === cat.id}
                    onClick={() => void handleSaveTariff(cat)}
                    className="px-4 py-2.5 rounded-xl text-xs font-mono font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                    style={{
                      background: "var(--brass-metallic)",
                      color: "var(--accent-ink)",
                    }}
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Seasonal Privileges */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreateDiscount}
          className="lg:col-span-5 rounded-3xl border border-border bg-surface p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-gold" />
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Create Seasonal Privilege
            </h2>
          </div>

          <input
            type="text"
            required
            value={offerName}
            onChange={(e) => setOfferName(e.target.value)}
            placeholder="e.g. Monsoon Sanctuary Offer"
            className="w-full px-4 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
          />

          <div className="grid grid-cols-2 gap-3">
            <select
              value={offerCategoryId}
              onChange={(e) => setOfferCategoryId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
            >
              <option value="">All Residence Wings</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="1"
              max="90"
              required
              value={offerPercent}
              onChange={(e) => setOfferPercent(e.target.value)}
              placeholder="% Off"
              className="px-3.5 py-2.5 rounded-xl bg-canvas border border-border font-mono text-sm text-ink focus:outline-none focus:border-gold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              required
              value={offerStart}
              onChange={(e) => setOfferStart(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
            />
            <input
              type="date"
              required
              value={offerEnd}
              min={offerStart}
              onChange={(e) => setOfferEnd(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
            />
          </div>

          <button
            type="submit"
            disabled={busyId === "new-offer"}
            className="w-full py-3 rounded-full text-xs font-mono font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            style={{
              background: "var(--brass-metallic)",
              color: "var(--accent-ink)",
            }}
          >
            <Plus className="w-4 h-4" />
            <span>Publish Seasonal Offer</span>
          </button>
        </form>

        <div className="lg:col-span-7 rounded-3xl border border-border bg-surface p-6 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Active &amp; Scheduled Discounts
          </h2>

          <div className="divide-y divide-border/70">
            {discounts.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted">
                No seasonal discounts configured.
              </p>
            ) : (
              discounts.map((d) => (
                <div
                  key={d.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-medium text-ink">{d.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-elevated font-mono text-xs text-gold">
                        -{Number(d.discount_percent)}%
                      </span>
                    </div>
                    <p className="font-mono text-xs text-muted mt-1">
                      {d.category_name ?? "All Wings"} · {d.start_date} →{" "}
                      {d.end_date}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={busyId === d.id}
                    onClick={() => void handleToggleDiscount(d)}
                    className={`px-4 py-1.5 rounded-full border text-xs font-mono uppercase tracking-wider cursor-pointer disabled:opacity-50 ${
                      d.is_active
                        ? "border-emerald-500/50 text-emerald-400"
                        : "border-border text-muted"
                    }`}
                  >
                    {d.is_active ? "Active" : "Paused"}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
