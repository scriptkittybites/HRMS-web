"use client";

import { useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { submitPublicBooking } from "@/app/actions/booking";
import { calculateStayBreakdown, formatBDT } from "@/lib/pricing";
import type { BookingRecord, CorridorRoom } from "@/types/database";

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
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<BookingRecord | null>(null);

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
    onConfirmed();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-surface border border-border shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-elevated/50">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-gold">
              Suite {room.room_number} · {room.category_name}
            </span>
            <h2
              id="booking-modal-title"
              className="font-serif text-2xl font-semibold text-ink"
            >
              {confirmedBooking ? "Reservation Confirmed" : "Complete Reservation"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-muted hover:text-ink hover:bg-elevated cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-elevated border border-border">
              <CheckCircle2
                className="w-6 h-6 shrink-0 mt-0.5"
                style={{ color: "var(--status-available)" }}
              />
              <div className="space-y-1">
                <p className="text-sm font-medium text-ink">
                  Your suite is confirmed for {confirmedBooking.check_in} to{" "}
                  {confirmedBooking.check_out}.
                </p>
                <p className="font-mono text-xs text-muted">
                  Reference:{" "}
                  <span className="font-semibold text-gold">
                    {confirmedBooking.booking_ref}
                  </span>
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border p-4 space-y-2 text-xs">
              <div className="flex justify-between text-muted">
                <span>Locked Nightly Rate</span>
                <span className="font-mono text-ink">
                  {formatBDT(Number(confirmedBooking.locked_nightly_rate))}
                </span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="font-mono text-ink">
                  {formatBDT(Number(confirmedBooking.subtotal))}
                </span>
              </div>
              <div className="flex justify-between text-muted">
                <span>VAT (15%)</span>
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

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-xl text-xs font-semibold uppercase tracking-wider text-surface cursor-pointer"
              style={{ backgroundColor: "var(--accent-gold)" }}
            >
              Return to Corridor
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Live BDT + 15% VAT Breakdown */}
            <div className="rounded-xl bg-elevated/70 border border-border p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-border/60">
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  {checkIn} → {checkOut}
                </span>
                <span className="font-mono font-semibold text-ink">
                  {breakdown.nights}{" "}
                  {breakdown.nights === 1 ? "Night" : "Nights"}
                </span>
              </div>

              <div className="flex justify-between text-muted">
                <span>
                  Base Rate ({formatBDT(breakdown.baseRate)} ×{" "}
                  {breakdown.nights})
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
                  <span>Seasonal Discount ({breakdown.discountPercent}%)</span>
                  <span className="font-mono">
                    −
                    {formatBDT(
                      breakdown.baseRate * breakdown.nights - breakdown.subtotal
                    )}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="font-mono text-ink">
                  {formatBDT(breakdown.subtotal)}
                </span>
              </div>

              <div className="flex justify-between text-muted">
                <span>Government VAT (15%)</span>
                <span className="font-mono text-ink">
                  {formatBDT(breakdown.vatAmount)}
                </span>
              </div>

              <div className="flex justify-between pt-2 border-t border-border text-sm font-semibold text-ink">
                <span>Total Payable (BDT)</span>
                <span className="font-mono text-gold">
                  {formatBDT(breakdown.totalAmount)}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="e.g. Farhan Chowdhury"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-muted mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-muted mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    required
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+88017..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
                  />
                </div>
              </div>
            </div>

            {error && (
              <p
                className="text-xs font-medium p-3 rounded-lg bg-elevated border border-border"
                style={{ color: "var(--status-occupied)" }}
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl text-xs font-semibold uppercase tracking-wider text-surface transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: "var(--accent-gold)" }}
            >
              {submitting
                ? "Confirming Suite..."
                : `Confirm Booking · ${formatBDT(breakdown.totalAmount)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
