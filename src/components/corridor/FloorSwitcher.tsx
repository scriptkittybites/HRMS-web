"use client";

import { DoorClosed, DoorOpen } from "lucide-react";

const FLOORS = [
  { floor: 1, label: "Floor 01", wing: "Single Wing" },
  { floor: 2, label: "Floor 02", wing: "Double Wing" },
  { floor: 3, label: "Floor 03", wing: "Luxury Suite Wing" },
] as const;

interface FloorSwitcherProps {
  selectedFloor: number;
  onSelectFloor: (floor: number) => void;
  allOpen: boolean;
  onToggleAllDoors: () => void;
}

export function FloorSwitcher({
  selectedFloor,
  onSelectFloor,
  allOpen,
  onToggleAllDoors,
}: FloorSwitcherProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
      <div
        role="tablist"
        aria-label="Hotel Floors"
        className="inline-flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-elevated border border-border"
      >
        {FLOORS.map((item) => {
          const active = selectedFloor === item.floor;
          return (
            <button
              key={item.floor}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => onSelectFloor(item.floor)}
              className={`px-4 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                active
                  ? "bg-surface text-ink shadow-sm border border-border"
                  : "text-muted hover:text-ink"
              }`}
            >
              <span className="block font-mono text-[11px] uppercase tracking-widest text-gold">
                {item.label}
              </span>
              <span className="block text-xs font-medium">{item.wing}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onToggleAllDoors}
        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-surface hover:bg-elevated text-xs font-medium text-ink transition-colors cursor-pointer"
      >
        {allOpen ? (
          <>
            <DoorClosed className="w-4 h-4 text-gold" />
            <span>Close All Doors</span>
          </>
        ) : (
          <>
            <DoorOpen className="w-4 h-4 text-gold" />
            <span>Open All Doors</span>
          </>
        )}
      </button>
    </div>
  );
}
