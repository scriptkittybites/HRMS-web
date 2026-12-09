"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock, ShieldCheck, Sparkles, X } from "lucide-react";
import { DaffodilCat } from "@/components/ui/DaffodilCat";
import { calculateStayBreakdown, formatBDT } from "@/lib/pricing";
import type { CorridorRoom } from "@/types/database";

interface ConciergeDrawerProps {
  open: boolean;
  onClose: () => void;
  rooms: CorridorRoom[];
  checkIn: string;
  checkOut: string;
  onRevealAvailableInFloor: (floor: 1 | 2 | 3) => void;
}

const WING_LABELS: { floor: 1 | 2 | 3; name: string }[] = [
  { floor: 1, name: "Floor 01 · Atelier Single Wing" },
  { floor: 2, name: "Floor 02 · Premier Double Wing" },
  { floor: 3, name: "Floor 03 · Daffodil Grand Suites" },
];

type PromptKey = "best_value" | "family" | "vat_estimate" | "policies";

export function ConciergeDrawer({
  open,
  onClose,
  rooms,
  checkIn,
  checkOut,
  onRevealAvailableInFloor,
}: ConciergeDrawerProps) {
  const [activePrompt, setActivePrompt] = useState<PromptKey>("best_value");

  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  const availableRooms = useMemo(
    () => rooms.filter((r) => r.display_status === "available"),
    [rooms]
  );

  const conciergeReply = useMemo(() => {
    if (activePrompt === "best_value") {
      const sorted = [...availableRooms].sort(
        (a, b) =>
          Number(a.effective_nightly_rate) - Number(b.effective_nightly_rate)
      );
      const pick = sorted[0];
      if (!pick) {
        return {
          title: "All suites are reserved for these dates",
          body: "Try shifting your departure date by one day in the Stay Ribbon above to uncover newly vacated residences.",
          floor: null as 1 | 2 | 3 | null,
        };
      }
      return {
        title: `Suite ${pick.room_number} (${pick.category_name}) is tonight's finest value`,
        body: `Currently available at ${formatBDT(Number(pick.effective_nightly_rate))} per night (excl. 15% VAT) for ${checkIn} → ${checkOut}.`,
        floor: pick.floor as 1 | 2 | 3,
      };
    }

    if (activePrompt === "family") {
      const grand = availableRooms.find((r) => r.floor === 3);
      const dbl = availableRooms.find((r) => r.floor === 2);
      const pick = grand ?? dbl;
      if (!pick) {
        return {
          title: "Grand & Double Wings are fully booked",
          body: "Only Single Wing ateliers remain for your chosen window. Check alternate dates for multi-guest suites.",
          floor: null as 1 | 2 | 3 | null,
        };
      }
      return {
        title: `Recommend Suite ${pick.room_number} · Up to ${pick.capacity} Guests`,
        body: `${pick.category_name} offers spacious living quarters at ${formatBDT(Number(pick.effective_nightly_rate))}/night${Number(pick.active_discount_percent) > 0 ? ` with a ${Number(pick.active_discount_percent)}% seasonal privilege` : ""}.`,
        floor: pick.floor as 1 | 2 | 3,
      };
    }

    if (activePrompt === "vat_estimate") {
      const sample = availableRooms[0] ?? rooms[0];
      if (!sample) {
        return {
          title: "BDT & 15% VAT Calculation",
          body: "Select stay dates to view exact per-suite VAT totals.",
          floor: null as 1 | 2 | 3 | null,
        };
      }
      const b = calculateStayBreakdown(
        Number(sample.base_price),
        Number(sample.active_discount_percent),
        3
      );
      return {
        title: `3 Nights in ${sample.category_name}: ${formatBDT(b.totalAmount)}`,
        body: `Includes Net Subtotal ${formatBDT(b.subtotal)} plus statutory 15% Bangladesh VAT (${formatBDT(b.vatAmount)}). Rates lock permanently upon booking.`,
        floor: sample.floor as 1 | 2 | 3,
      };
    }

    return {
      title: "Arrival, Chauffeur & Keycard Protocol",
      body: "Check-in opens at 14:00 BST; check-out at 12:00 BST. Public reservations confirm instantaneously and issue a QR-linked Digital Suite Key.",
      floor: null as 1 | 2 | 3 | null,
    };
  }, [activePrompt, availableRooms, rooms, checkIn, checkOut]);

  if (!open) return null;

  const discountedRooms = rooms.filter(
    (r) => Number(r.active_discount_percent) > 0
  );
  const maxDiscount = discountedRooms.reduce(
    (acc, r) => Math.max(acc, Number(r.active_discount_percent)),
    0
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="concierge-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-surface border-l border-border shadow-2xl flex flex-col overflow-y-auto"
      >
        <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-elevated/50">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl border border-gold/45 bg-canvas flex items-center justify-center text-gold shadow-inner">
              <DaffodilCat variant="badge" className="w-9 h-9" />
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                Miso · Resident Concierge
              </p>
              <h2
                id="concierge-title"
                className="font-serif text-2xl font-semibold text-ink"
              >
                AI &amp; Private Desk
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close concierge drawer"
            className="p-2 rounded-full border border-border text-muted hover:text-ink hover:border-gold/50 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {/* Interactive Quick Concierge Prompts */}
          <div className="rounded-2xl border border-gold/35 bg-elevated/45 p-4 space-y-3.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
              Ask THE DAFFODIL Concierge
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "best_value", label: "Best Rate Tonight" },
                  { id: "family", label: "For 2–4 Guests" },
                  { id: "vat_estimate", label: "3-Night VAT Sample" },
                  { id: "policies", label: "Arrival & Policy" },
                ] as const
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setActivePrompt(chip.id)}
                  className={`px-3 py-1.5 rounded-full border text-[11px] font-mono transition-colors cursor-pointer ${
                    activePrompt === chip.id
                      ? "border-gold bg-surface text-ink font-semibold"
                      : "border-border bg-canvas/50 text-muted hover:text-ink"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-border bg-canvas/70 p-3.5 space-y-2">
              <p className="text-sm font-medium text-ink">
                {conciergeReply.title}
              </p>
              <p className="text-xs text-muted leading-relaxed">
                {conciergeReply.body}
              </p>
              {conciergeReply.floor && (
                <button
                  type="button"
                  onClick={() => {
                    const targetFloor = conciergeReply.floor!;
                    onClose();
                    onRevealAvailableInFloor(targetFloor);
                  }}
                  className="inline-flex items-center font-mono text-xs uppercase tracking-[0.16em] text-gold hover:underline underline-offset-4 cursor-pointer pt-1"
                >
                  Open Recommended Suite →
                </button>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-elevated/40 p-4 space-y-1">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-gold">
              Active Stay Window
            </p>
            <p className="text-sm font-medium text-ink">
              {checkIn} to {checkOut}
            </p>
          </div>

          {/* Live Availability by Wing */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
              Live Residence Availability
            </h3>
            {WING_LABELS.map((wing) => {
              const wingRooms = rooms.filter((r) => r.floor === wing.floor);
              const avail = wingRooms.filter(
                (r) => r.display_status === "available"
              );
              const minRate = wingRooms.length
                ? Math.min(
                    ...wingRooms.map((r) => Number(r.effective_nightly_rate))
                  )
                : 0;

              return (
                <div
                  key={wing.floor}
                  className="rounded-2xl border border-border bg-canvas/60 p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">{wing.name}</p>
                    <p className="text-xs text-muted mt-0.5">
                      {avail.length} of {wingRooms.length} available
                      {minRate > 0 ? ` · From ${formatBDT(minRate)}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={avail.length === 0}
                    onClick={() => {
                      onClose();
                      onRevealAvailableInFloor(wing.floor);
                    }}
                    className="px-3.5 py-2 rounded-full text-xs font-mono uppercase tracking-[0.16em] border border-gold/50 text-gold hover:bg-gold/10 disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    Reveal
                  </button>
                </div>
              );
            })}
          </div>

          {maxDiscount > 0 && (
            <div className="rounded-2xl border border-gold/35 bg-elevated/50 p-4 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-gold shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-ink">
                  Seasonal Privilege Active ({maxDiscount}% Off)
                </p>
                <p className="text-xs text-muted leading-relaxed">
                  Automatically applied to qualifying Grand Suite reservations
                  and locked at confirmation.
                </p>
              </div>
            </div>
          )}

          {/* Residence Policies */}
          <div className="space-y-3 pt-2 border-t border-border">
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <div className="text-xs text-muted leading-relaxed">
                <span className="text-ink font-medium block">
                  Arrival &amp; Departure
                </span>
                Check-in from 14:00 BST · Check-out until 12:00 BST.
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <div className="text-xs text-muted leading-relaxed">
                <span className="text-ink font-medium block">
                  BDT Rate Lock &amp; 15% Government VAT
                </span>
                Nightly rates and seasonal discounts are permanently snapshotted
                at booking time so future tariff adjustments never alter your
                invoice.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
