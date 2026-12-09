"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Calculator, Sparkles } from "lucide-react";
import { calculateStayBreakdown, formatBDT } from "@/lib/pricing";
import type { CorridorRoom } from "@/types/database";

const WING_OPTIONS: { floor: 1 | 2 | 3; label: string; fallbackRate: number }[] =
  [
    { floor: 1, label: "Single Wing", fallbackRate: 6500 },
    { floor: 2, label: "Double Wing", fallbackRate: 10500 },
    { floor: 3, label: "Grand Suites", fallbackRate: 18500 },
  ];

interface TariffEstimatorBandProps {
  rooms: CorridorRoom[];
  onReserveFloorWithNights: (floor: 1 | 2 | 3, nights: number) => void;
}

export function TariffEstimatorBand({
  rooms,
  onReserveFloorWithNights,
}: TariffEstimatorBandProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedFloor, setSelectedFloor] = useState<1 | 2 | 3>(3);
  const [nights, setNights] = useState(3);

  const selectedMeta = useMemo(() => {
    const floorRooms = rooms.filter((r) => r.floor === selectedFloor);
    const sample = floorRooms[0];
    const available = floorRooms.some((r) => r.display_status === "available");
    const fallback =
      WING_OPTIONS.find((w) => w.floor === selectedFloor)?.fallbackRate ?? 6500;

    return {
      baseRate: sample ? Number(sample.base_price) : fallback,
      discountPercent: sample ? Number(sample.active_discount_percent) : 0,
      available,
    };
  }, [rooms, selectedFloor]);

  const breakdown = calculateStayBreakdown(
    selectedMeta.baseRate,
    selectedMeta.discountPercent,
    nights
  );

  return (
    <motion.section
      id="tariff-atelier"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="relative rounded-[2.25rem] border border-gold/35 p-7 sm:p-10 lg:p-12 shadow-2xl overflow-hidden"
      style={{ background: "var(--corridor-wall)" }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40"
        style={{ background: "var(--corridor-ceiling)" }}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Instrument Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.26em] text-gold font-medium">
              <Calculator className="w-4 h-4" />
              Stay &amp; Tariff Atelier
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-ink leading-tight">
              Instant BDT &amp; 15% VAT Estimator
            </h2>
            <p className="text-sm sm:text-base text-muted">
              Simulate your residence duration and inspect transparent
              Bangladesh VAT totals before opening a suite door.
            </p>
          </div>

          {/* Wing Selector Pills */}
          <div className="flex flex-wrap gap-2.5">
            {WING_OPTIONS.map((opt) => {
              const active = selectedFloor === opt.floor;
              return (
                <button
                  key={opt.floor}
                  type="button"
                  onClick={() => setSelectedFloor(opt.floor)}
                  className={`px-4 py-2.5 rounded-full border text-xs font-mono uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                    active
                      ? "border-gold bg-surface text-ink font-semibold shadow-sm"
                      : "border-border bg-canvas/40 text-muted hover:text-ink"
                  }`}
                >
                  0{opt.floor} · {opt.label}
                </button>
              );
            })}
          </div>

          {/* Tactile Stay Length Slider */}
          <div className="rounded-2xl border border-border bg-surface/70 p-5 space-y-3">
            <div className="flex items-baseline justify-between">
              <label
                htmlFor="stay-nights-slider"
                className="font-mono text-xs uppercase tracking-[0.2em] text-muted"
              >
                Length of Stay
              </label>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-4xl font-semibold text-gold leading-none">
                  {String(nights).padStart(2, "0")}
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-ink">
                  {nights === 1 ? "Night" : "Nights"}
                </span>
              </div>
            </div>

            <input
              id="stay-nights-slider"
              type="range"
              min={1}
              max={14}
              value={nights}
              onChange={(e) => setNights(Number(e.target.value))}
              style={{ accentColor: "var(--accent-gold)" }}
              className="w-full h-2 rounded-full cursor-pointer"
            />
            <div className="flex justify-between font-mono text-xs text-muted">
              <span>1 Night</span>
              <span>7 Nights</span>
              <span>14 Nights</span>
            </div>
          </div>
        </div>

        {/* Right Live Financial Readout */}
        <div className="lg:col-span-6 rounded-2xl border border-border bg-surface/90 p-6 sm:p-8 space-y-5 shadow-xl">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-gold">
              Itemized Estimate (BDT)
            </span>
            {breakdown.discountPercent > 0 && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-medium"
                style={{
                  backgroundColor: "var(--accent-gold-soft)",
                  color: "var(--accent-gold)",
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />-{breakdown.discountPercent}%
                Privilege
              </span>
            )}
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-muted">
              <span>
                Base Tariff ({formatBDT(breakdown.baseRate)} × {breakdown.nights}
                )
              </span>
              <span className="font-mono text-ink">
                {formatBDT(breakdown.baseRate * breakdown.nights)}
              </span>
            </div>

            {breakdown.discountPercent > 0 && (
              <div
                className="flex justify-between"
                style={{ color: "var(--status-available)" }}
              >
                <span>Seasonal Deduction ({breakdown.discountPercent}%)</span>
                <span className="font-mono">
                  −
                  {formatBDT(
                    breakdown.baseRate * breakdown.nights - breakdown.subtotal
                  )}
                </span>
              </div>
            )}

            <div className="flex justify-between text-muted">
              <span>Net Accommodation Subtotal</span>
              <span className="font-mono text-ink">
                {formatBDT(breakdown.subtotal)}
              </span>
            </div>

            <div className="flex justify-between text-muted">
              <span>Bangladesh Government VAT (15%)</span>
              <span className="font-mono text-ink">
                {formatBDT(breakdown.vatAmount)}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="block font-mono text-xs uppercase tracking-[0.2em] text-muted">
                Total Locked Payable
              </span>
              <span className="font-mono text-3xl font-semibold text-gold">
                {formatBDT(breakdown.totalAmount)}
              </span>
            </div>

            <button
              type="button"
              disabled={!selectedMeta.available}
              onClick={() => onReserveFloorWithNights(selectedFloor, nights)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-xs font-mono font-semibold uppercase tracking-[0.18em] transition-all hover:brightness-110 disabled:opacity-40 cursor-pointer shadow-md"
              style={{
                background: "var(--brass-metallic)",
                color: "var(--accent-ink)",
              }}
            >
              <span>
                {selectedMeta.available
                  ? "Lock Rate & Reserve"
                  : "Wing Fully Reserved"}
              </span>
              {selectedMeta.available && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
