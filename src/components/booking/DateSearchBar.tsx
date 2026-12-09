"use client";

import { Calendar, Search } from "lucide-react";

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
    <div className="w-full max-w-3xl mx-auto">
      <div className="p-2 sm:p-3 rounded-2xl bg-surface border border-border shadow-md flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
        <label className="flex-1 flex items-center gap-3 px-3 py-2 rounded-xl bg-elevated/60 border border-border/60">
          <Calendar className="w-4 h-4 text-gold shrink-0" />
          <div className="flex flex-col w-full">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
              Check-In
            </span>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => onChangeCheckIn(e.target.value)}
              className="bg-transparent text-xs sm:text-sm font-medium text-ink focus:outline-none w-full"
            />
          </div>
        </label>

        <label className="flex-1 flex items-center gap-3 px-3 py-2 rounded-xl bg-elevated/60 border border-border/60">
          <Calendar className="w-4 h-4 text-gold shrink-0" />
          <div className="flex flex-col w-full">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
              Check-Out
            </span>
            <input
              type="date"
              value={checkOut}
              min={checkIn}
              onChange={(e) => onChangeCheckOut(e.target.value)}
              className="bg-transparent text-xs sm:text-sm font-medium text-ink focus:outline-none w-full"
            />
          </div>
        </label>

        <div className="hidden md:flex flex-col items-center px-3">
          <span className="font-mono text-sm font-semibold text-ink">
            {nights}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
            {nights === 1 ? "Night" : "Nights"}
          </span>
        </div>

        <button
          type="button"
          onClick={onSearch}
          disabled={isLoading}
          className="px-5 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider text-surface flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
          style={{ backgroundColor: "var(--accent-gold)" }}
        >
          <Search className="w-4 h-4" />
          <span>{isLoading ? "Checking..." : "Check Dates"}</span>
        </button>
      </div>

      {error && (
        <p
          className="mt-2 text-center text-xs font-medium"
          style={{ color: "var(--status-occupied)" }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
