"use client";

import { motion, useReducedMotion } from "motion/react";
import { Sparkles, Users, X } from "lucide-react";
import { playDoorSound } from "@/lib/audio";
import { formatBDT } from "@/lib/pricing";
import type { CorridorRoom, DisplayStatus } from "@/types/database";

const STATUS_META: Record<
  DisplayStatus,
  {
    label: string;
    closedLabel: string;
    colorVar: string;
    bulbCoreVar: string;
    glowVar: string;
    spillVar: string;
  }
> = {
  available: {
    label: "Available",
    closedLabel: "Available",
    colorVar: "var(--status-available)",
    bulbCoreVar: "var(--bulb-core-available)",
    glowVar: "var(--glow-available)",
    spillVar: "var(--spill-available)",
  },
  occupied: {
    label: "Occupied",
    closedLabel: "Reserved for Dates",
    colorVar: "var(--status-occupied)",
    bulbCoreVar: "var(--bulb-core-occupied)",
    glowVar: "var(--glow-occupied)",
    spillVar: "var(--spill-occupied)",
  },
  maintenance: {
    label: "Maintenance",
    closedLabel: "In Maintenance",
    colorVar: "var(--status-maintenance)",
    bulbCoreVar: "var(--bulb-core-maintenance)",
    glowVar: "var(--glow-maintenance)",
    spillVar: "var(--spill-maintenance)",
  },
  inactive: {
    label: "Inactive",
    closedLabel: "Currently Offline",
    colorVar: "var(--status-inactive)",
    bulbCoreVar: "var(--bulb-core-inactive)",
    glowVar: "var(--glow-inactive)",
    spillVar: "var(--spill-inactive)",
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

  function handleDoorToggle() {
    playDoorSound(!isOpen);
    onToggle();
  }

  return (
    <div className="group flex flex-col items-center w-full max-w-[328px]">
      {/* Minimalist Over-Door Brushed-Brass Transom Sconce */}
      <div
        className="mb-4 flex flex-col items-center gap-1.5"
        title={`Suite ${room.room_number} — ${meta.label}`}
      >
        <div
          className="h-[3px] w-16 rounded-full opacity-85"
          style={{ background: "var(--brass-metallic)" }}
        />
        <div
          className="h-2 w-8 rounded-full transition-all duration-500"
          style={{
            backgroundColor: meta.colorVar,
            boxShadow: `0 0 14px ${meta.colorVar}, 0 2px 20px ${meta.colorVar}`,
          }}
        />
      </div>

      {/* Stately Architectural Door Casing + 3D Perspective Stage (overflow-visible so -110deg door swings clear outside) */}
      <div
        className="relative w-full h-[448px] rounded-t-2xl p-3.5 border border-border/80 shadow-2xl overflow-visible transition-transform duration-500 group-hover:-translate-y-0.5"
        style={{
          background: "var(--door-frame)",
          perspective: "1400px",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Inner Recessed Architectural Jamb */}
        <div
          className="relative w-full h-full rounded-t-lg p-2 shadow-inner overflow-visible"
          style={{
            backgroundColor: "var(--door-jamb)",
            transformStyle: "preserve-3d",
          }}
        >
          {/* LAYER 1: Spacious Recessed Suite Alcove (100% Unclipped When Open) */}
          <div
            aria-hidden={!isOpen}
            className={`relative z-0 w-full h-full rounded-t-md overflow-hidden flex flex-col justify-between p-5 border border-white/12 transition-opacity duration-500 ${
              isOpen
                ? "opacity-100 pointer-events-auto"
                : "opacity-0 pointer-events-none"
            }`}
            style={{
              background: "var(--alcove-surface)",
              color: "var(--alcove-ink)",
            }}
          >
            {/* Subtle Architectural Suite Archway Silhouette */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-5 top-12 bottom-16 rounded-t-full border border-white/[0.07]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-14 h-px bg-white/[0.08]"
            />

            {/* Physical Recessed Ceiling Pendant & Filament Light Bulb */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center"
            >
              <div
                className="w-8 h-1.5 rounded-b-sm"
                style={{ background: "var(--brass-metallic)" }}
              />
              <div
                className="w-[2px] h-3.5"
                style={{ background: "var(--brass-metallic)" }}
              />
              <div
                className="w-3.5 h-2 rounded-t-xs"
                style={{ background: "var(--brass-metallic)" }}
              />
              <motion.div
                initial={false}
                animate={{
                  opacity: isOpen ? 1 : 0.15,
                  scale: isOpen ? 1 : 0.9,
                }}
                transition={{
                  duration: 0.45,
                  delay: isOpen ? 0.08 : 0,
                  ease: "easeOut",
                }}
                className="w-5 h-6 rounded-b-full rounded-t-sm border border-white/35"
                style={{
                  background: meta.bulbCoreVar,
                  boxShadow: isOpen
                    ? `0 0 22px ${meta.colorVar}, 0 0 48px ${meta.colorVar}`
                    : "none",
                }}
              />
            </div>

            {/* Volumetric Downward Light Cone From Ceiling Bulb */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{ opacity: isOpen ? 1 : 0 }}
              transition={{
                duration: 0.6,
                delay: isOpen ? 0.1 : 0,
                ease: "easeOut",
              }}
              className="pointer-events-none absolute inset-0 z-0"
              style={{
                background: meta.glowVar,
                clipPath: "polygon(34% 4%, 66% 4%, 100% 100%, 0% 100%)",
              }}
            />

            {/* Soft Ambient Room Fill */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{ opacity: isOpen ? 0.85 : 0 }}
              transition={{ duration: 0.65, delay: isOpen ? 0.12 : 0 }}
              className="pointer-events-none absolute inset-0 z-0"
              style={{ background: meta.glowVar }}
            />

            {/* Top Row: Clear Status Indicator + Close Trigger */}
            <div className="relative z-10 pt-10 flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] font-semibold"
                style={{ color: meta.colorVar }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: meta.colorVar }}
                />
                {meta.label}
              </span>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDoorToggle();
                }}
                aria-label={`Close Suite ${room.room_number} door`}
                className="w-7 h-7 rounded-full border border-white/20 bg-black/40 hover:bg-black/70 text-white/85 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Bottom Editorial Suite Plaque (Generous Breathing Room, Sharp Fonts) */}
            <div className="relative z-10 space-y-4 pt-4 border-t border-white/15">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-[0.22em] text-gold font-medium">
                    Suite {room.room_number}
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 font-mono text-xs"
                    style={{ color: "var(--alcove-muted)" }}
                  >
                    <Users className="w-3.5 h-3.5 text-gold" />
                    Up to {room.capacity}
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-semibold tracking-wide leading-snug">
                  {room.category_name}
                </h3>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="font-mono text-lg font-semibold">
                    {formatBDT(effectiveRate)}
                  </span>
                  {discountPercent > 0 && (
                    <span
                      className="font-mono text-xs line-through"
                      style={{ color: "var(--alcove-muted)" }}
                    >
                      {formatBDT(basePrice)}
                    </span>
                  )}
                </div>

                {discountPercent > 0 && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono font-medium"
                    style={{
                      backgroundColor: "var(--accent-gold-soft)",
                      color: "var(--accent-gold)",
                    }}
                  >
                    <Sparkles className="w-3 h-3" />-{discountPercent}%
                  </span>
                )}
              </div>

              {isBookable ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onReserve(room);
                  }}
                  className="w-full py-3 px-4 rounded-xl text-xs font-mono font-semibold uppercase tracking-[0.18em] transition-all hover:brightness-110 cursor-pointer shadow-lg"
                  style={{
                    background: "var(--brass-metallic)",
                    color: "var(--accent-ink)",
                  }}
                >
                  Reserve Suite
                </button>
              ) : (
                <div
                  className="w-full py-3 px-4 rounded-xl text-xs font-mono uppercase tracking-[0.16em] text-center border border-white/15 bg-black/45"
                  style={{ color: "var(--alcove-muted)" }}
                >
                  {meta.closedLabel}
                </div>
              )}
            </div>
          </div>

          {/* LAYER 2: True Two-Faced 3D Solid-Core Swinging Door Slab (-110deg swings completely clear!) */}
          <motion.div
            initial={false}
            animate={
              prefersReducedMotion
                ? { opacity: isOpen ? 0 : 1 }
                : { rotateY: isOpen ? -110 : 0 }
            }
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{
              transformOrigin: "left center",
              transformStyle: "preserve-3d",
              pointerEvents: prefersReducedMotion && isOpen ? "none" : "auto",
            }}
            className="absolute inset-2 z-20"
          >
            {/* FRONT CORRIDOR FACE (rotateY 0deg) */}
            <button
              type="button"
              aria-expanded={isOpen}
              aria-label={`Suite ${room.room_number}, ${room.category_name}, ${meta.label}. Click to open door.`}
              onClick={handleDoorToggle}
              style={{
                background: "var(--door-wood)",
                backfaceVisibility: "hidden",
              }}
              className="absolute inset-0 rounded-t-md border border-black/50 shadow-2xl flex flex-col items-center justify-between py-7 px-5 cursor-pointer select-none"
            >
              {/* Subtle Specular Vertical Timber Sheen */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-t-md opacity-35"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0.06) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.3) 100%)",
                }}
              />

              {/* Upper Door: Engraved Brushed-Brass Plaque + Optical Peephole + Molded Panel */}
              <div className="relative z-10 w-full flex flex-col items-center gap-4">
                <div
                  className="relative px-6 py-2 rounded-xs border shadow-md"
                  style={{
                    borderColor: "var(--accent-gold)",
                    background:
                      "linear-gradient(145deg, rgba(22,17,13,0.92), rgba(10,8,6,0.96))",
                  }}
                >
                  <span className="absolute top-1.5 left-1.5 w-1 h-1 rounded-full bg-gold/65" />
                  <span className="absolute top-1.5 right-1.5 w-1 h-1 rounded-full bg-gold/65" />
                  <span className="absolute bottom-1.5 left-1.5 w-1 h-1 rounded-full bg-gold/65" />
                  <span className="absolute bottom-1.5 right-1.5 w-1 h-1 rounded-full bg-gold/65" />
                  <span
                    className="font-serif text-2xl font-semibold tracking-[0.2em]"
                    style={{ color: "var(--accent-gold)" }}
                  >
                    {room.room_number}
                  </span>
                </div>

                {/* Optical Glass Peephole */}
                <div
                  aria-hidden="true"
                  className="w-3 h-3 rounded-full p-[1.5px] shadow-sm"
                  style={{ background: "var(--brass-metallic)" }}
                >
                  <div className="w-full h-full rounded-full bg-black/85 shadow-inner" />
                </div>

                {/* Upper Double-Stepped Recessed Architectural Panel */}
                <div
                  className="w-full h-28 rounded-xs p-2 border bg-black/20 shadow-inner"
                  style={{ borderColor: "var(--door-molding-border)" }}
                >
                  <div className="w-full h-full border border-white/[0.06] bg-black/10" />
                </div>
              </div>

              {/* Right-Edge Sculpted Metallic Brass Lever Handle & Escutcheon */}
              <div className="relative z-10 w-full flex items-center justify-end pr-0.5">
                <div className="relative flex items-center">
                  <span
                    className="w-8 h-2 rounded-full shadow-lg -mr-1.5 z-10"
                    style={{ background: "var(--brass-metallic)" }}
                  />
                  <span
                    className="w-3.5 h-9 rounded-xs border border-black/40 flex flex-col items-center justify-end pb-1.5 shadow-md"
                    style={{ background: "var(--brass-metallic)" }}
                  >
                    <span className="w-1 h-2 rounded-full bg-black/60" />
                  </span>
                </div>
              </div>

              {/* Lower Wainscot Recessed Panel */}
              <div
                className="relative z-10 w-full h-28 rounded-xs p-2 border bg-black/20 shadow-inner"
                style={{ borderColor: "var(--door-molding-border)" }}
              >
                <div className="w-full h-full border border-white/[0.06] bg-black/10" />
              </div>
            </button>

            {/* INNER SUITE BACK FACE (rotateY 180deg — Visible When Swung to -110deg!) */}
            <button
              type="button"
              aria-label={`Close Suite ${room.room_number} door`}
              onClick={handleDoorToggle}
              style={{
                background: "var(--door-back)",
                transform: "rotateY(180deg)",
                backfaceVisibility: "hidden",
              }}
              className="absolute inset-0 rounded-t-md border border-black/50 shadow-2xl flex flex-col items-center justify-between py-7 px-5 cursor-pointer select-none"
            >
              <div
                className="w-full h-36 rounded-xs border bg-black/20 shadow-inner"
                style={{ borderColor: "var(--door-molding-border)" }}
              />
              <div className="w-full flex items-center justify-start pl-1">
                <span
                  className="w-7 h-1.5 rounded-full shadow-md"
                  style={{ background: "var(--brass-metallic)" }}
                />
              </div>
              <div
                className="w-full h-28 rounded-xs border bg-black/20 shadow-inner"
                style={{ borderColor: "var(--door-molding-border)" }}
              />
            </button>

            {/* 3D SOLID-TIMBER LOCK-STILE EDGE (rotateY 90deg) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 -right-[6px] w-[6px] h-full flex items-center justify-center"
              style={{
                background: "var(--door-edge)",
                transform: "rotateY(90deg)",
                transformOrigin: "left center",
              }}
            >
              <span
                className="w-[3px] h-6 rounded-xs"
                style={{ background: "var(--brass-metallic)" }}
              />
            </span>
          </motion.div>
        </div>
      </div>

      {/* Stone & Brass Threshold Sill */}
      <div className="w-full h-2.5 rounded-b-sm bg-black/45 border-x border-b border-border/60" />

      {/* Volumetric Status Floor Light Spill Pool */}
      <div
        aria-hidden="true"
        className="w-4/5 h-5 -mt-1 rounded-full blur-md transition-opacity duration-700 pointer-events-none"
        style={{
          background: meta.spillVar,
          opacity: isOpen ? 0.92 : 0,
        }}
      />
    </div>
  );
}
