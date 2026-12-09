"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ConciergeBell,
  FileText,
  LogIn,
  LogOut,
  Plus,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { fetchCorridorAvailability } from "@/app/actions/booking";
import {
  createWalkInBookingAction,
  transitionBookingStatusAction,
} from "@/app/actions/reception";
import { calculateStayBreakdown, formatBDT } from "@/lib/pricing";
import type { BookingStatus, CorridorRoom } from "@/types/database";

export interface ReceptionBookingRow {
  id: string;
  booking_ref: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  check_in: string;
  check_out: string;
  status: BookingStatus;
  locked_nightly_rate: number;
  locked_discount_percent: number;
  subtotal: number;
  vat_amount: number;
  total_amount: number;
  created_at: string;
  room_number: string;
  floor: number;
  category_name: string;
}

const STATUS_BADGE_STYLE: Record<BookingStatus, { label: string; color: string }> =
  {
    pending: { label: "Pending", color: "var(--status-maintenance)" },
    confirmed: { label: "Confirmed", color: "var(--accent-gold)" },
    checked_in: { label: "Checked-In", color: "var(--status-available)" },
    checked_out: { label: "Checked-Out", color: "var(--status-inactive)" },
    cancelled: { label: "Cancelled", color: "var(--status-occupied)" },
  };

interface ReceptionConsoleProps {
  staffName: string;
  initialBookings: ReceptionBookingRow[];
  initialRooms: CorridorRoom[];
  defaultCheckIn: string;
  defaultCheckOut: string;
}

export function ReceptionConsole({
  staffName,
  initialBookings,
  initialRooms,
  defaultCheckIn,
  defaultCheckOut,
}: ReceptionConsoleProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BookingStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Walk-In Modal state
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [availRooms, setAvailRooms] = useState<CorridorRoom[]>(
    initialRooms.filter((r) => r.display_status === "available")
  );
  const [selectedRoomId, setSelectedRoomId] = useState(
    initialRooms.find((r) => r.display_status === "available")?.room_id ?? ""
  );
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [checkingDates, setCheckingDates] = useState(false);
  const [submittingWalkIn, setSubmittingWalkIn] = useState(false);

  const counts = useMemo(() => {
    const confirmed = initialBookings.filter(
      (b) => b.status === "confirmed"
    ).length;
    const checkedIn = initialBookings.filter(
      (b) => b.status === "checked_in"
    ).length;
    const checkedOut = initialBookings.filter(
      (b) => b.status === "checked_out"
    ).length;
    const activeTotal = initialBookings
      .filter((b) => b.status !== "cancelled")
      .reduce((acc, b) => acc + Number(b.total_amount), 0);
    return { confirmed, checkedIn, checkedOut, activeTotal };
  }, [initialBookings]);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialBookings.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.booking_ref.toLowerCase().includes(q) ||
        b.guest_name.toLowerCase().includes(q) ||
        b.guest_email.toLowerCase().includes(q) ||
        b.room_number.toLowerCase().includes(q)
      );
    });
  }, [initialBookings, search, statusFilter]);

  async function handleStatusChange(
    bookingId: string,
    nextStatus: "checked_in" | "checked_out" | "cancelled"
  ) {
    setBusyId(bookingId);
    setFeedback(null);
    const res = await transitionBookingStatusAction(bookingId, nextStatus);
    setBusyId(null);

    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Status update failed." });
      return;
    }

    setFeedback({
      type: "ok",
      text: `Reservation updated to ${nextStatus.replace("_", " ")}.`,
    });
    router.refresh();
  }

  async function refreshWalkInRooms(nextIn: string, nextOut: string) {
    if (nextOut <= nextIn) return;
    setCheckingDates(true);
    const res = await fetchCorridorAvailability(nextIn, nextOut);
    setCheckingDates(false);
    if (!res.error) {
      const onlyAvail = res.data.filter((r) => r.display_status === "available");
      setAvailRooms(onlyAvail);
      setSelectedRoomId(onlyAvail[0]?.room_id ?? "");
    }
  }

  const activeWalkInRoom = useMemo(
    () => availRooms.find((r) => r.room_id === selectedRoomId) ?? null,
    [availRooms, selectedRoomId]
  );

  const walkInNights = Math.max(
    1,
    Math.round(
      (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
        (1000 * 60 * 60 * 24)
    ) || 1
  );

  const walkInBreakdown = activeWalkInRoom
    ? calculateStayBreakdown(
        Number(activeWalkInRoom.base_price),
        Number(activeWalkInRoom.active_discount_percent),
        walkInNights
      )
    : null;

  async function handleWalkInSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRoomId) return;
    setSubmittingWalkIn(true);
    setFeedback(null);

    const res = await createWalkInBookingAction({
      roomId: selectedRoomId,
      guestName,
      guestEmail,
      guestPhone,
      checkIn,
      checkOut,
    });

    setSubmittingWalkIn(false);

    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Walk-in booking failed." });
      return;
    }

    setWalkInOpen(false);
    setGuestName("");
    setGuestEmail("");
    setGuestPhone("");
    setFeedback({
      type: "ok",
      text: `Walk-in reservation ${res.bookingRef} confirmed & locked.`,
    });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.26em] text-gold">
            <ConciergeBell className="w-4 h-4" />
            Front Desk Clearance · {staffName}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-ink">
            Receptionist Front Desk
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setWalkInOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-xs font-mono font-semibold uppercase tracking-[0.18em] transition-all hover:brightness-110 cursor-pointer shadow-lg self-start md:self-auto"
          style={{
            background: "var(--brass-metallic)",
            color: "var(--accent-ink)",
          }}
        >
          <Plus className="w-4 h-4" />
          <span>New Walk-In Reservation</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-1.5">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            Confirmed Arrivals
          </p>
          <p className="font-serif text-4xl font-semibold text-gold">
            {counts.confirmed}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-1.5">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            Currently Checked-In
          </p>
          <p
            className="font-serif text-4xl font-semibold"
            style={{ color: "var(--status-available)" }}
          >
            {counts.checkedIn}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-1.5">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            Completed Checkouts
          </p>
          <p className="font-serif text-4xl font-semibold text-ink">
            {counts.checkedOut}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-1.5">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            Active BDT Ledger
          </p>
          <p className="font-mono text-2xl font-semibold text-gold pt-1">
            {formatBDT(counts.activeTotal)}
          </p>
        </div>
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

      {/* Search & Status Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gold absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ref, guest, email, or suite..."
            className="w-full pl-11 pr-4 py-2.5 rounded-full bg-surface border border-border text-sm text-ink focus:outline-none focus:border-gold"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            ["all", "confirmed", "checked_in", "checked_out", "cancelled"] as const
          ).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-full border text-xs font-mono uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                statusFilter === st
                  ? "border-gold bg-elevated text-ink font-semibold"
                  : "border-border bg-surface text-muted hover:text-ink"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Reservations Ledger */}
      <div className="rounded-3xl border border-border bg-surface overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-border bg-elevated/50 font-mono text-xs uppercase tracking-[0.18em] text-muted">
                <th className="py-4 px-5">Ref</th>
                <th className="py-4 px-5">Guest</th>
                <th className="py-4 px-5">Suite</th>
                <th className="py-4 px-5">Stay Dates</th>
                <th className="py-4 px-5">Status</th>
                <th className="py-4 px-5 text-right">Locked Total (15% VAT)</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70 text-sm">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-muted text-sm"
                  >
                    No reservations match your filter.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => {
                  const st = STATUS_BADGE_STYLE[b.status];
                  const isBusy = busyId === b.id;

                  return (
                    <tr
                      key={b.id}
                      className="hover:bg-elevated/30 transition-colors"
                    >
                      <td className="py-4 px-5 font-mono text-xs font-semibold text-gold">
                        {b.booking_ref}
                      </td>
                      <td className="py-4 px-5">
                        <p className="font-medium text-ink">{b.guest_name}</p>
                        <p className="text-xs text-muted">{b.guest_email}</p>
                      </td>
                      <td className="py-4 px-5">
                        <p className="font-mono text-xs font-semibold text-ink">
                          Suite {b.room_number}
                        </p>
                        <p className="text-xs text-muted">{b.category_name}</p>
                      </td>
                      <td className="py-4 px-5 font-mono text-xs text-muted">
                        {b.check_in} → {b.check_out}
                      </td>
                      <td className="py-4 px-5">
                        <span
                          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] font-medium"
                          style={{ color: st.color }}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: st.color }}
                          />
                          {st.label}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right">
                        <p className="font-mono font-semibold text-ink">
                          {formatBDT(Number(b.total_amount))}
                        </p>
                        <p className="font-mono text-[11px] text-muted">
                          VAT: {formatBDT(Number(b.vat_amount))}
                        </p>
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center justify-end gap-2">
                          {b.status === "confirmed" && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void handleStatusChange(b.id, "checked_in")
                                }
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider border border-gold/50 text-gold hover:bg-gold/10 cursor-pointer disabled:opacity-50"
                              >
                                <LogIn className="w-3.5 h-3.5" />
                                <span>Check In</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void handleStatusChange(b.id, "cancelled")
                                }
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider border border-border text-muted hover:text-ink cursor-pointer disabled:opacity-50"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                              </button>
                            </>
                          )}

                          {b.status === "checked_in" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handleStatusChange(b.id, "checked_out")
                              }
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider border border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10 cursor-pointer disabled:opacity-50"
                            >
                              <LogOut className="w-3.5 h-3.5" />
                              <span>Check Out</span>
                            </button>
                          )}

                          <Link
                            href={`/invoice/${b.id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider border border-border bg-elevated hover:border-gold/50 text-ink transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5 text-gold" />
                            <span>Invoice</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Walk-In Reservation Modal */}
      {walkInOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setWalkInOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl bg-surface border border-border shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-5 border-b border-border bg-elevated/50 flex items-center justify-between">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-gold">
                  Front Desk Booking
                </p>
                <h2 className="font-serif text-2xl font-semibold text-ink">
                  New Walk-In Reservation
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWalkInOpen(false)}
                className="p-2 rounded-full border border-border text-muted hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleWalkInSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-xs uppercase tracking-[0.16em] text-muted mb-1">
                    Check-In
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCheckIn(val);
                      void refreshWalkInRooms(val, checkOut);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase tracking-[0.16em] text-muted mb-1">
                    Check-Out
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    min={checkIn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCheckOut(val);
                      void refreshWalkInRooms(checkIn, val);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs uppercase tracking-[0.16em] text-muted mb-1">
                  Available Suite ({checkingDates ? "Checking..." : `${availRooms.length} Free`})
                </label>
                <select
                  required
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
                >
                  {availRooms.length === 0 ? (
                    <option value="">No available suites for dates</option>
                  ) : (
                    availRooms.map((r) => (
                      <option key={r.room_id} value={r.room_id}>
                        Suite {r.room_number} · {r.category_name} (
                        {formatBDT(Number(r.effective_nightly_rate))}/night)
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Guest Full Name"
                  className="w-full px-4 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
                  />
                  <input
                    type="tel"
                    required
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+88017..."
                    className="w-full px-4 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              {walkInBreakdown && (
                <div className="rounded-2xl border border-border bg-elevated/50 p-4 space-y-1.5 text-xs">
                  <div className="flex justify-between text-muted">
                    <span>
                      Subtotal ({walkInBreakdown.nights} nights
                      {walkInBreakdown.discountPercent > 0
                        ? `, -${walkInBreakdown.discountPercent}%`
                        : ""}
                      )
                    </span>
                    <span className="font-mono text-ink">
                      {formatBDT(walkInBreakdown.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>15% Government VAT</span>
                    <span className="font-mono text-ink">
                      {formatBDT(walkInBreakdown.vatAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-border text-sm font-semibold text-ink">
                    <span>Total Locked Payable</span>
                    <span className="font-mono text-gold">
                      {formatBDT(walkInBreakdown.totalAmount)}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submittingWalkIn || !selectedRoomId}
                className="w-full py-3.5 rounded-full text-xs font-mono font-semibold uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all hover:brightness-110 disabled:opacity-50 cursor-pointer"
                style={{
                  background: "var(--brass-metallic)",
                  color: "var(--accent-ink)",
                }}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {submittingWalkIn
                    ? "Confirming..."
                    : "Confirm Walk-In Reservation"}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
