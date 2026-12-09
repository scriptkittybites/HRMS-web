"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { CheckCircle2, KeyRound, Sparkles, Users, X } from "lucide-react";
import {
  submitPublicBooking,
  type GuestKeyRecord,
} from "@/app/actions/booking";
import { QrCodeSvg } from "@/components/ui/QrCodeSvg";
import { calculateStayBreakdown, formatBDT } from "@/lib/pricing";
import type { BookingRecord, CorridorRoom } from "@/types/database";

const RECENT_KEYS_STORAGE = "daffodil-recent-keys";

function saveRecentKey(record: GuestKeyRecord) {
  try {
    const raw = localStorage.getItem(RECENT_KEYS_STORAGE);
    const existing: GuestKeyRecord[] = raw ? JSON.parse(raw) : [];
    const next = [
      record,
      ...existing.filter((item) => item.booking_ref !== record.booking_ref),
    ].slice(0, 5);
    localStorage.setItem(RECENT_KEYS_STORAGE, JSON.stringify(next));
    window.dispatchEvent(new Event("daffodil-keys-change"));
  } catch {
    // Ignore storage quota errors
  }
}

interface BookingModalProps {
  room: CorridorRoom;
  checkIn: string;
  checkOut: string;
  onClose: () => void;
  onConfirmed: () => void;
}

export function BookingModal({
  room,
  checkIn,
  checkOut,
  onClose,
  onConfirmed,
}: BookingModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<BookingRecord | null>(null);
  const [cardTilt, setCardTilt] = useState({ rotateX: 0, rotateY: 0 });

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const nights = Math.max(
    1,
    Math.round(
      (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
        (1000 * 60 * 60 * 24)
    ) || 1
  );

  const breakdown = calculateStayBreakdown(
    Number(room.base_price),
    Number(room.active_discount_percent),
    nights
  );

  const amenities = Array.isArray(room.amenities) ? room.amenities : [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const result = await submitPublicBooking({
      roomId: room.room_id,
      guestName,
      guestEmail,
      guestPhone,
      checkIn,
      checkOut,
    });

    setSubmitting(false);

    if (!result.ok || !result.booking) {
      setError(result.error ?? "Unable to complete reservation.");
      return;
    }

    setConfirmedBooking(result.booking);
    saveRecentKey({
      id: result.booking.id,
      booking_ref: result.booking.booking_ref,
      guest_name: result.booking.guest_name,
      guest_email: result.booking.guest_email,
      check_in: result.booking.check_in,
      check_out: result.booking.check_out,
      status: result.booking.status,
      locked_nightly_rate: Number(result.booking.locked_nightly_rate),
      locked_discount_percent: Number(result.booking.locked_discount_percent),
      subtotal: Number(result.booking.subtotal),
      vat_amount: Number(result.booking.vat_amount),
      total_amount: Number(result.booking.total_amount),
      room_number: room.room_number,
      floor: room.floor,
      category_name: room.category_name,
    });
    onConfirmed();
  }

  function handleCardMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setCardTilt({ rotateX: -y * 14, rotateY: x * 18 });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-surface border border-border shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-border bg-elevated/50">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-gold">
              Daffodil · Floor 0{room.floor} · Suite {room.room_number}
            </span>
            <h2
              id="booking-modal-title"
              className="font-serif text-2xl sm:text-3xl font-medium text-ink"
            >
              {confirmedBooking ? "Suite Key Issued" : room.category_name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-full border border-border text-muted hover:text-ink hover:border-gold/50 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="p-6 sm:p-8 space-y-6">
            {/* Interactive 3D-Tilt Brushed-Brass Digital Keycard */}
            <div style={{ perspective: "1000px" }} className="max-w-md mx-auto">
              <motion.div
                onMouseMove={handleCardMouseMove}
                onMouseLeave={() => setCardTilt({ rotateX: 0, rotateY: 0 })}
                animate={cardTilt}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                style={{
                  background: "var(--brass-metallic)",
                  color: "var(--accent-ink)",
                  transformStyle: "preserve-3d",
                }}
                className="relative rounded-2xl p-6 shadow-2xl border border-white/30 overflow-hidden select-none"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-serif text-2xl font-bold tracking-[0.2em] uppercase">
                      THE DAFFODIL
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.24em] opacity-80">
                      Private Digital Suite Key
                    </p>
                  </div>
                  <KeyRound className="w-6 h-6 opacity-80 shrink-0" />
                </div>

                <div className="mt-6 flex items-end justify-between gap-4">
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-[0.2em] opacity-75">
                      Guest
                    </span>
                    <span className="font-serif text-xl font-semibold">
                      {confirmedBooking.guest_name}
                    </span>
                    <span className="block mt-1 font-mono text-xs font-semibold">
                      Suite {room.room_number} · Floor 0{room.floor}
                    </span>
                  </div>
                  <Link
                    href={`/invoice/${confirmedBooking.id}`}
                    title="Open Official 15% VAT Invoice"
                    className="p-1.5 rounded-xl bg-white/95 shadow-md hover:scale-105 transition-transform"
                  >
                    <QrCodeSvg
                      value={`/invoice/${confirmedBooking.id}`}
                      size={60}
                    />
                  </Link>
                </div>

                <div className="mt-5 pt-4 border-t border-black/15 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
                  <span>
                    {confirmedBooking.check_in} → {confirmedBooking.check_out}
                  </span>
                  <span className="font-semibold">
                    {confirmedBooking.booking_ref}
                  </span>
                </div>
              </motion.div>
            </div>

            {/* Locked Financial Summary */}
            <div className="max-w-md mx-auto rounded-2xl border border-border bg-elevated/40 p-4 space-y-2 text-xs">
              <div className="flex items-center gap-2 pb-2 border-b border-border/70">
                <CheckCircle2
                  className="w-4 h-4 shrink-0"
                  style={{ color: "var(--status-available)" }}
                />
                <span className="font-medium text-ink">
                  Confirmed &amp; rate locked in BDT
                </span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="font-mono text-ink">
                  {formatBDT(Number(confirmedBooking.subtotal))}
                </span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Government VAT (15%)</span>
                <span className="font-mono text-ink">
                  {formatBDT(Number(confirmedBooking.vat_amount))}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-border font-semibold text-sm text-ink">
                <span>Total Locked Amount</span>
                <span className="font-mono text-gold">
                  {formatBDT(Number(confirmedBooking.total_amount))}
                </span>
              </div>
            </div>

            <div className="max-w-md mx-auto">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-full text-[11px] font-mono font-semibold uppercase tracking-[0.22em] cursor-pointer transition-all hover:brightness-110"
                style={{
                  background: "var(--brass-metallic)",
                  color: "var(--accent-ink)",
                }}
              >
                Return to Corridor
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-border">
            {/* Left Column: Suite Dossier */}
            <div className="md:col-span-5 p-6 space-y-5 bg-elevated/25">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                    Suite Dossier
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                    <Users className="w-3.5 h-3.5 text-gold" />
                    Up to {room.capacity}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-muted leading-relaxed">
                  {room.description}
                </p>
              </div>

              {amenities.length > 0 && (
                <div className="space-y-2">
                  <span className="block font-mono text-[9px] uppercase tracking-[0.24em] text-muted">
                    Included Amenities
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {amenities.map((item) => (
                      <span
                        key={item}
                        className="px-2.5 py-1 rounded-full border border-border bg-surface text-[11px] text-ink"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Live BDT + 15% VAT Ledger */}
              <div className="rounded-2xl bg-surface border border-border p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-border/70">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                    {checkIn} → {checkOut}
                  </span>
                  <span className="font-mono font-semibold text-ink">
                    {breakdown.nights}{" "}
                    {breakdown.nights === 1 ? "Night" : "Nights"}
                  </span>
                </div>

                <div className="flex justify-between text-muted">
                  <span>
                    {formatBDT(breakdown.baseRate)} × {breakdown.nights}
                  </span>
                  <span className="font-mono text-ink">
                    {formatBDT(breakdown.baseRate * breakdown.nights)}
                  </span>
                </div>

                {breakdown.discountPercent > 0 && (
                  <div
                    className="flex justify-between items-center"
                    style={{ color: "var(--status-available)" }}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Seasonal ({breakdown.discountPercent}%)
                    </span>
                    <span className="font-mono">
                      −
                      {formatBDT(
                        breakdown.baseRate * breakdown.nights -
                          breakdown.subtotal
                      )}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-muted">
                  <span>Net Subtotal</span>
                  <span className="font-mono text-ink">
                    {formatBDT(breakdown.subtotal)}
                  </span>
                </div>

                <div className="flex justify-between text-muted">
                  <span>VAT (15%)</span>
                  <span className="font-mono text-ink">
                    {formatBDT(breakdown.vatAmount)}
                  </span>
                </div>

                <div className="flex justify-between pt-2 border-t border-border text-sm font-semibold text-ink">
                  <span>Total (BDT)</span>
                  <span className="font-mono text-gold">
                    {formatBDT(breakdown.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Guest Details Form */}
            <form
              onSubmit={handleSubmit}
              className="md:col-span-7 p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold">
                  Guest Registration
                </p>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted mb-1.5">
                    Guest Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Farhan Chowdhury"
                    className="w-full px-4 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted mb-1.5">
                    Telephone
                  </label>
                  <input
                    type="tel"
                    required
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+88017..."
                    className="w-full px-4 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                {error && (
                  <p
                    className="text-xs font-medium p-3 rounded-xl bg-elevated border border-border"
                    style={{ color: "var(--status-occupied)" }}
                  >
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full text-[11px] font-mono font-semibold uppercase tracking-[0.22em] transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer shadow-lg"
                style={{
                  background: "var(--brass-metallic)",
                  color: "var(--accent-ink)",
                }}
              >
                {submitting
                  ? "Confirming Suite..."
                  : `Confirm Reservation · ${formatBDT(breakdown.totalAmount)}`}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
