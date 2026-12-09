"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { FileText, KeyRound, RotateCw } from "lucide-react";
import { DaffodilCrest } from "@/components/ui/DaffodilCrest";
import { QrCodeSvg } from "@/components/ui/QrCodeSvg";
import { formatBDT } from "@/lib/pricing";

interface DigitalRoomKeyProps {
  bookingId: string;
  bookingRef: string;
  guestName: string;
  roomNumber: string;
  floor: number;
  categoryName: string;
  checkIn: string;
  checkOut: string;
  totalAmount?: number;
}

export function DigitalRoomKey({
  bookingId,
  bookingRef,
  guestName,
  roomNumber,
  floor,
  categoryName,
  checkIn,
  checkOut,
  totalAmount,
}: DigitalRoomKeyProps) {
  const prefersReducedMotion = useReducedMotion();
  const [pinnedBack, setPinnedBack] = useState(false);
  const [hoverFlipped, setHoverFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 35, active: false });

  const showingBack = pinnedBack || hoverFlipped;

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;

    setGlare({ x: relX * 100, y: relY * 100, active: true });

    if (relX >= 0.64) {
      setHoverFlipped(true);
      setTilt({ rotateX: (0.5 - relY) * 8, rotateY: 0 });
    } else {
      if (!pinnedBack) {
        setHoverFlipped(false);
      }
      setTilt({
        rotateX: (0.5 - relY) * 14,
        rotateY: (relX - 0.5) * 18,
      });
    }
  }

  function handleMouseLeave() {
    setHoverFlipped(false);
    setTilt({ rotateX: 0, rotateY: 0 });
    setGlare((prev) => ({ ...prev, active: false }));
  }

  function handleToggleFlip() {
    setPinnedBack((prev) => !prev);
    setHoverFlipped(false);
  }

  return (
    <div className="space-y-3 max-w-md mx-auto">
      <div
        style={{ perspective: "1200px" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleToggleFlip}
        role="button"
        tabIndex={0}
        aria-label={
          showingBack
            ? "Digital keycard backside showing QR code. Click to flip to front."
            : "Digital keycard front. Sweep mouse right or click to flip for QR code."
        }
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleToggleFlip();
          }
        }}
        className="relative h-[238px] w-full cursor-pointer select-none"
      >
        <motion.div
          animate={
            prefersReducedMotion
              ? { rotateX: 0, rotateY: 0 }
              : {
                  rotateX: tilt.rotateX,
                  rotateY: (showingBack ? 180 : 0) + tilt.rotateY,
                }
          }
          transition={{ type: "spring", stiffness: 210, damping: 24 }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative w-full h-full"
        >
          {/* FRONT FACE: Brushed Champagne-Brass Suite Keycard */}
          <div
            style={{
              background: "var(--brass-metallic)",
              color: "var(--accent-ink)",
              backfaceVisibility: "hidden",
              opacity: prefersReducedMotion && showingBack ? 0 : 1,
              pointerEvents: showingBack ? "none" : "auto",
            }}
            className="absolute inset-0 rounded-2xl p-6 shadow-2xl border border-white/35 overflow-hidden flex flex-col justify-between transition-opacity duration-300"
          >
            {/* Dynamic Pointer-Tracked Specular Metallic Sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: glare.active ? 0.55 : 0.15,
                background: `radial-gradient(circle 180px at ${glare.x}% ${glare.y}%, rgba(255,250,235,0.65), transparent 72%)`,
              }}
            />

            <div className="relative z-10 flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <DaffodilCrest className="w-7 h-7 opacity-90 shrink-0" />
                <div>
                  <p className="font-serif text-xl font-bold tracking-[0.2em] uppercase leading-none">
                    THE DAFFODIL
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.22em] opacity-80">
                    Private Suite Key · {categoryName}
                  </p>
                </div>
              </div>
              <KeyRound className="w-5 h-5 opacity-80 shrink-0" />
            </div>

            <div className="relative z-10 flex items-end justify-between gap-4">
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.2em] opacity-75">
                  Resident Guest
                </span>
                <span className="font-serif text-2xl font-semibold leading-tight">
                  {guestName}
                </span>
              </div>
              <div className="text-right">
                <span className="block font-mono text-[10px] uppercase tracking-[0.2em] opacity-75">
                  Floor 0{floor}
                </span>
                <span className="font-serif text-4xl font-bold leading-none">
                  {roomNumber}
                </span>
              </div>
            </div>

            <div className="relative z-10 pt-3 border-t border-black/15 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
              <span>
                {checkIn} → {checkOut}
              </span>
              <span className="font-semibold opacity-90">
                Flip for QR →
              </span>
            </div>
          </div>

          {/* BACK FACE: Satin Obsidian Magnetic Strip + Framed Verification QR */}
          <div
            style={{
              background: "var(--corridor-wall)",
              color: "var(--alcove-ink)",
              transform: prefersReducedMotion ? undefined : "rotateY(180deg)",
              backfaceVisibility: "hidden",
              opacity: prefersReducedMotion && !showingBack ? 0 : 1,
              pointerEvents: showingBack ? "auto" : "none",
            }}
            className="absolute inset-0 rounded-2xl shadow-2xl border border-gold/55 overflow-hidden flex flex-col justify-between transition-opacity duration-300"
          >
            {/* Metallic Brushed-Brass Magnetic Key Stripe */}
            <div
              className="w-full h-9 mt-4 flex items-center justify-between px-5"
              style={{
                background: "var(--brass-metallic)",
                color: "var(--accent-ink)",
              }}
            >
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em]">
                Verified Electronic Folio
              </span>
              <span className="font-mono text-xs font-bold tracking-wider">
                {bookingRef}
              </span>
            </div>

            {/* Center QR + Invoice Action */}
            <div className="px-5 py-4 flex items-center justify-between gap-4 flex-1">
              <div className="p-2 rounded-xl bg-white shadow-lg shrink-0">
                <QrCodeSvg value={`/invoice/${bookingId}`} size={92} />
              </div>

              <div className="flex-1 space-y-2 text-left">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
                  Suite {roomNumber} · Floor 0{floor}
                </p>
                {typeof totalAmount === "number" && (
                  <p className="font-mono text-base font-semibold text-ink">
                    {formatBDT(totalAmount)}
                  </p>
                )}
                <p className="text-[11px] text-muted leading-snug">
                  Scan QR or tap below for your official 15% VAT tax invoice.
                </p>
                <Link
                  href={`/invoice/${bookingId}`}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-mono font-semibold uppercase tracking-[0.16em] transition-all hover:brightness-110"
                  style={{
                    background: "var(--brass-metallic)",
                    color: "var(--accent-ink)",
                  }}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Open Invoice</span>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Subtle Tactile Flip Control (Ideal for Mobile & Keyboard) */}
      <div className="flex items-center justify-between px-1 text-xs text-muted">
        <span className="font-mono text-[11px]">
          Hover right edge or tap card to inspect QR
        </span>
        <button
          type="button"
          onClick={handleToggleFlip}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-gold hover:underline underline-offset-4 cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>{showingBack ? "Show Front" : "Show QR Back"}</span>
        </button>
      </div>
    </div>
  );
}
