"use client";

import { motion, useReducedMotion } from "motion/react";
import { Lock, Sparkles, Users, Wrench } from "lucide-react";
import { formatBDT } from "@/lib/pricing";
import type { CorridorRoom, DisplayStatus } from "@/types/database";

const STATUS_META: Record<
  DisplayStatus,
  { label: string; colorVar: string; glowVar: string }
> = {
  available: {
    label: "Available",
    colorVar: "var(--status-available)",
    glowVar: "var(--glow-available)",
  },
  occupied: {
    label: "Occupied",
    colorVar: "var(--status-occupied)",
    glowVar: "var(--glow-occupied)",
  },
  maintenance: {
    label: "Maintenance",
    colorVar: "var(--status-maintenance)",
    glowVar: "var(--glow-maintenance)",
  },
  inactive: {
    label: "Inactive",
    colorVar: "var(--status-inactive)",
    glowVar: "var(--glow-inactive)",
  },
};

interface LuxuryDoorProps {
  room: CorridorRoom;
  isOpen: boolean;
  onToggle: () => void;
  onReserve: (room: CorridorRoom) => void;
}

export function LuxuryDoor({
  room,
  isOpen,
  onToggle,
  onReserve,
}: LuxuryDoorProps) {
  const prefersReducedMotion = useReducedMotion();
  const meta = STATUS_META[room.display_status];
  const isBookable = room.display_status === "available";
  const discountPercent = Number(room.active_discount_percent);
  const effectiveRate = Number(room.effective_nightly_rate);
  const basePrice = Number(room.base_price);

  return (
    <div className="group flex flex-col items-center w-full max-w-[248px]">
      {/* Architectural Wall Sconce Indicator (Clean, No Bulky Text Badge) */}
      <div
        className="mb-3 flex items-center justify-center"
        title={`Suite ${room.room_number} — ${meta.label}`}
      >
        <div
          className="h-1.5 w-10 rounded-full transition-all duration-300"
          style={{
            backgroundColor: meta.colorVar,
            boxShadow: `0 0 12px ${meta.colorVar}`,
          }}
        />
      </div>

      {/* Thick Architectural Door Frame + 3D Perspective Stage */}
      <div
        className="relative w-full h-[368px] rounded-t-xl p-3 border border-border/80 shadow-xl transition-transform duration-300 group-hover:-translate-y-0.5"
        style={{
          backgroundColor: "var(--door-frame)",
          perspective: "1200px",
          transformStyle: "preserve-3d",
        }}
      >
        {/* LAYER 1: Recessed Room Interior (Strictly Behind Closed Door) */}
        <div
          aria-hidden={!isOpen}
          className={`relative z-0 w-full h-full rounded-t-md overflow-hidden flex flex-col justify-between p-4 border border-border/40 transition-opacity duration-300 ${
            isOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }`}
          style={{
            backgroundColor: "var(--bg-surface)",
          }}
        >
          {/* Volumetric Status-Colored Interior Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: meta.glowVar,
            }}
          />

          <div className="relative z-10 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest font-semibold"
                style={{ color: meta.colorVar }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: meta.colorVar }}
                />
                {meta.label}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-muted">
                <Users className="w-3 h-3" />
                {room.capacity}
              </span>
            </div>

            <div>
              <p className="font-mono text-[11px] text-gold">
                Suite {room.room_number}
              </p>
              <h3 className="font-serif text-xl font-semibold text-ink leading-snug">
                {room.category_name}
              </h3>
            </div>

            <p className="text-xs text-muted line-clamp-3 leading-relaxed">
              {room.description}
            </p>

            {discountPercent > 0 && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider"
                style={{
                  backgroundColor: "var(--accent-gold-soft)",
                  color: "var(--accent-gold)",
                }}
              >
                <Sparkles className="w-3 h-3" />
                {discountPercent}% Off
              </span>
            )}
          </div>

          <div className="relative z-10 pt-3 border-t border-border/60 space-y-2.5">
            <div>
              <span className="block text-[10px] font-mono uppercase tracking-wider text-muted">
                Nightly Rate (excl. VAT)
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-base font-semibold text-ink">
                  {formatBDT(effectiveRate)}
                </span>
                {discountPercent > 0 && (
                  <span className="font-mono text-xs text-muted line-through">
                    {formatBDT(basePrice)}
                  </span>
                )}
              </div>
            </div>

            {isBookable ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onReserve(room);
                }}
                className="w-full py-2 px-3 rounded-lg text-xs font-semibold tracking-wide text-surface transition-opacity hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: "var(--accent-gold)" }}
              >
                Book Now
              </button>
            ) : (
              <div className="w-full py-2 px-3 rounded-lg text-[11px] font-medium text-muted bg-elevated/90 border border-border flex items-center justify-center gap-1.5">
                {room.display_status === "maintenance" ? (
                  <>
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Maintenance</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>
                      {room.display_status === "occupied"
                        ? "Reserved"
                        : "Inactive"}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* LAYER 2: Minimalist 3D Swinging Door Leaf */}
        <motion.button
          type="button"
          aria-expanded={isOpen}
          aria-label={`Suite ${room.room_number}, ${room.category_name}, ${meta.label}. Click to ${isOpen ? "close" : "open"} door.`}
          onClick={onToggle}
          initial={false}
          animate={
            prefersReducedMotion
              ? { opacity: isOpen ? 0.05 : 1 }
              : { rotateY: isOpen ? -102 : 0 }
          }
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{
            backgroundColor: "var(--door-wood)",
            transformOrigin: "left center",
            transformStyle: "preserve-3d",
            backfaceVisibility: "hidden",
            pointerEvents: isOpen ? "none" : "auto",
          }}
          className="absolute inset-3 z-20 rounded-t-md border border-black/40 shadow-inner flex flex-col items-center justify-between py-5 px-4 cursor-pointer select-none"
        >
          {/* Upper Decorative Molding + Brushed Brass Plaque + Peephole */}
          <div className="w-full flex flex-col items-center gap-3">
            <div
              className="px-4 py-1 rounded border shadow-sm"
              style={{
                borderColor: "var(--accent-gold)",
                backgroundColor: "rgba(0, 0, 0, 0.28)",
              }}
            >
              <span
                className="font-serif text-xl font-semibold tracking-widest"
                style={{ color: "var(--accent-gold)" }}
              >
                {room.room_number}
              </span>
            </div>

            {/* Realistic Peephole */}
            <div
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full border border-white/25 bg-black/70 shadow-inner"
            />

            {/* Upper Recessed Molding Panel */}
            <div className="w-full h-24 rounded-sm border border-white/10 bg-black/15 shadow-inner" />
          </div>

          {/* Right-Edge Metallic Brass Lever Handle */}
          <div className="w-full flex items-center justify-end pr-1">
            <div className="relative flex items-center">
              <span
                className="w-6 h-1.5 rounded-full shadow-md -mr-1 z-10"
                style={{ backgroundColor: "var(--accent-gold)" }}
              />
              <span
                className="w-2.5 h-7 rounded-sm border border-black/30"
                style={{ backgroundColor: "var(--accent-gold)" }}
              />
            </div>
          </div>

          {/* Lower Recessed Molding Panel */}
          <div className="w-full h-24 rounded-sm border border-white/10 bg-black/15 shadow-inner" />
        </motion.button>
      </div>

      {/* Subtle Floor Threshold & Close Helper */}
      <div className="w-full h-2 rounded-b-sm bg-black/25 border-x border-b border-border/50" />
      <div className="mt-2 h-6 flex items-center justify-center">
        {isOpen && (
          <button
            type="button"
            onClick={onToggle}
            className="font-mono text-[11px] uppercase tracking-wider text-muted hover:text-ink underline underline-offset-4 cursor-pointer"
          >
            Close Door
          </button>
        )}
      </div>
    </div>
  );
}
