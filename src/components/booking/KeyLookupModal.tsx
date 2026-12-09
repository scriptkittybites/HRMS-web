"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { FileText, KeyRound, Search, X } from "lucide-react";
import {
  lookupPublicBooking,
  type GuestKeyRecord,
} from "@/app/actions/booking";
import { DigitalRoomKey } from "@/components/booking/DigitalRoomKey";
import { formatBDT } from "@/lib/pricing";

const RECENT_KEYS_STORAGE = "daffodil-recent-keys";
const EMPTY_KEYS: GuestKeyRecord[] = [];
let cachedRaw: string | null = null;
let cachedParsed: GuestKeyRecord[] = EMPTY_KEYS;

function subscribeKeys(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("daffodil-keys-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("daffodil-keys-change", callback);
  };
}

function getRecentKeysSnapshot(): GuestKeyRecord[] {
  try {
    const raw = localStorage.getItem(RECENT_KEYS_STORAGE);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    cachedParsed = raw ? (JSON.parse(raw) as GuestKeyRecord[]) : EMPTY_KEYS;
    return cachedParsed;
  } catch {
    return EMPTY_KEYS;
  }
}

function getServerKeysSnapshot(): GuestKeyRecord[] {
  return EMPTY_KEYS;
}

interface KeyLookupModalProps {
  open: boolean;
  onClose: () => void;
}

export function KeyLookupModal({ open, onClose }: KeyLookupModalProps) {
  const recentKeys = useSyncExternalStore(
    subscribeKeys,
    getRecentKeysSnapshot,
    getServerKeysSnapshot
  );

  const [bookingRef, setBookingRef] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeKey, setActiveKey] = useState<GuestKeyRecord | null>(null);

  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const localMatch = recentKeys.find(
      (k) =>
        k.booking_ref.toUpperCase() === bookingRef.trim().toUpperCase() &&
        k.guest_email.toLowerCase() === guestEmail.trim().toLowerCase()
    );
    if (localMatch) {
      setActiveKey(localMatch);
      setLoading(false);
      return;
    }

    const res = await lookupPublicBooking(bookingRef, guestEmail);
    setLoading(false);

    if (!res.ok || !res.record) {
      setError(res.error ?? "Reservation not found.");
      return;
    }
    setActiveKey(res.record);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="key-lookup-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl bg-surface border border-border shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-elevated/50">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-gold">
              THE DAFFODIL · Guest Pass
            </p>
            <h2
              id="key-lookup-title"
              className="font-serif text-2xl sm:text-3xl font-semibold text-ink"
            >
              Digital Suite Key &amp; QR
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close key lookup"
            className="p-2 rounded-full border border-border text-muted hover:text-ink hover:border-gold/50 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {activeKey ? (
            <div className="space-y-5">
              <DigitalRoomKey
                bookingId={activeKey.id}
                bookingRef={activeKey.booking_ref}
                guestName={activeKey.guest_name}
                roomNumber={activeKey.room_number}
                floor={activeKey.floor}
                categoryName={activeKey.category_name}
                checkIn={activeKey.check_in}
                checkOut={activeKey.check_out}
                totalAmount={Number(activeKey.total_amount)}
              />

              <div className="rounded-2xl border border-border bg-elevated/40 p-4 flex items-center justify-between text-xs">
                <div>
                  <span className="block font-mono uppercase tracking-[0.18em] text-muted">
                    Locked Total (incl. 15% VAT)
                  </span>
                  <span className="font-mono text-base font-semibold text-gold">
                    {formatBDT(Number(activeKey.total_amount))}
                  </span>
                </div>
                <Link
                  href={`/invoice/${activeKey.id}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gold/50 text-gold hover:bg-gold/10 font-mono text-xs uppercase tracking-[0.16em] transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Invoice</span>
                </Link>
              </div>

              <button
                type="button"
                onClick={() => setActiveKey(null)}
                className="w-full py-2.5 rounded-full border border-border hover:border-gold/50 text-xs font-mono uppercase tracking-[0.18em] text-muted hover:text-ink cursor-pointer"
              >
                Look Up Another Reservation
              </button>
            </div>
          ) : (
            <>
              {recentKeys.length > 0 && (
                <div className="space-y-2.5">
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-gold">
                    Recently Issued on This Device
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recentKeys.map((item) => (
                      <button
                        key={item.booking_ref}
                        type="button"
                        onClick={() => setActiveKey(item)}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-gold/40 bg-elevated/60 hover:bg-elevated text-xs font-mono text-ink cursor-pointer transition-colors"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-gold" />
                        <span>
                          {item.booking_ref} · Suite {item.room_number}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <form onSubmit={handleLookup} className="space-y-4">
                <div>
                  <label className="block font-mono text-xs uppercase tracking-[0.18em] text-muted mb-1.5">
                    Booking Reference
                  </label>
                  <input
                    type="text"
                    required
                    value={bookingRef}
                    onChange={(e) => setBookingRef(e.target.value)}
                    placeholder="e.g. DAF-8F2A1C"
                    className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm font-mono uppercase text-ink focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs uppercase tracking-[0.18em] text-muted mb-1.5">
                    Guest Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold"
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

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-full text-xs font-mono font-semibold uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
                  style={{
                    background: "var(--brass-metallic)",
                    color: "var(--accent-ink)",
                  }}
                >
                  <Search className="w-4 h-4" />
                  <span>{loading ? "Locating Key..." : "Summon Digital Key"}</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
