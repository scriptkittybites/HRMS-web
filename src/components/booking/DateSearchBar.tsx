"use client";

import { ArrowRight, Calendar } from "lucide-react";

interface DateSearchBarProps {
  checkIn: string;
  checkOut: string;
  onChangeCheckIn: (val: string) => void;
  onChangeCheckOut: (val: string) => void;
  onSearch: () => void;
  isLoading: boolean;
  error?: string;
}

export function DateSearchBar({
  checkIn,
  checkOut,
  onChangeCheckIn,
  onChangeCheckOut,
  onSearch,
  isLoading,
  error,
}: DateSearchBarProps) {
  const nights = Math.max(
    1,
    Math.round(
      (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
        (1000 * 60 * 60 * 24)
    ) || 1
  );

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div
        className="p-2.5 sm:p-3 rounded-2xl sm:rounded-full border backdrop-blur-xl shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-0"
        style={{
          backgroundColor: "var(--bg-glass)",
          borderColor: "var(--border-strong)",
        }}
      >
        <label className="flex-1 flex items-center gap-3.5 px-5 py-2 sm:py-1.5 cursor-pointer">
          <Calendar className="w-5 h-5 text-gold shrink-0" />
          <div className="flex flex-col w-full">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
              Arrival
            </span>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => onChangeCheckIn(e.target.value)}
              className="bg-transparent text-sm sm:text-base font-medium text-ink focus:outline-none w-full cursor-pointer"
            />
          </div>
        </label>

        <div
          aria-hidden="true"
          className="hidden sm:block w-px h-10 bg-border shrink-0"
        />

        <label className="flex-1 flex items-center gap-3.5 px-5 py-2 sm:py-1.5 cursor-pointer">
          <Calendar className="w-5 h-5 text-gold shrink-0" />
          <div className="flex flex-col w-full">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
              Departure
            </span>
            <input
              type="date"
              value={checkOut}
              min={checkIn}
              onChange={(e) => onChangeCheckOut(e.target.value)}
              className="bg-transparent text-sm sm:text-base font-medium text-ink focus:outline-none w-full cursor-pointer"
            />
          </div>
        </label>

        <div
          aria-hidden="true"
          className="hidden md:block w-px h-10 bg-border shrink-0"
        />

        <div className="hidden md:flex flex-col items-center justify-center px-6 shrink-0">
          <span className="font-serif text-2xl font-medium text-ink leading-none">
            {String(nights).padStart(2, "0")}
          </span>
          <span className="mt-1 font-mono text-xs uppercase tracking-[0.18em] text-muted">
            {nights === 1 ? "Night" : "Nights"}
          </span>
        </div>

        <button
          type="button"
          onClick={onSearch}
          disabled={isLoading}
          className="px-7 py-3.5 rounded-xl sm:rounded-full text-xs font-mono font-semibold uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer shrink-0 shadow-md"
          style={{
            background: "var(--brass-metallic)",
            color: "var(--accent-ink)",
          }}
        >
          <span>{isLoading ? "Updating..." : "Update Stay"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <p
          className="mt-3 text-center text-sm font-medium"
          style={{ color: "var(--status-occupied)" }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
