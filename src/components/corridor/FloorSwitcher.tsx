"use client";

import { motion } from "motion/react";
import { DoorClosed, DoorOpen } from "lucide-react";

export type FloorFilter = "all" | 1 | 2 | 3;

const FLOOR_TABS: {
  value: FloorFilter;
  numeral: string;
  wing: string;
  subtitle: string;
}[] = [
  { value: "all", numeral: "ALL", wing: "All Wings", subtitle: "Grand Atrium" },
  { value: 1, numeral: "01", wing: "Single Wing", subtitle: "Floor 01" },
  { value: 2, numeral: "02", wing: "Double Wing", subtitle: "Floor 02" },
  { value: 3, numeral: "03", wing: "Grand Suites", subtitle: "Floor 03" },
];

interface FloorSwitcherProps {
  selectedFloor: FloorFilter;
  onSelectFloor: (floor: FloorFilter) => void;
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
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-border">
      <div
        role="tablist"
        aria-label="THE DAFFODIL Residential Wings"
        className="inline-flex flex-wrap items-center gap-1.5 sm:gap-2"
      >
        {FLOOR_TABS.map((item) => {
          const active = selectedFloor === item.value;
          return (
            <button
              key={String(item.value)}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => onSelectFloor(item.value)}
              className={`relative px-4 py-3 rounded-xl text-left transition-colors cursor-pointer ${
                active ? "text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {active && (
                <motion.div
                  layoutId="daffodil-floor-indicator"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-0 rounded-xl border border-gold/45 bg-surface shadow-sm"
                />
              )}
              <div className="relative z-10 flex items-baseline gap-2.5">
                <span className="font-serif text-xl font-semibold text-gold leading-none">
                  {item.numeral}
                </span>
                <div>
                  <span className="block text-sm font-medium tracking-wide leading-tight">
                    {item.wing}
                  </span>
                  <span className="block font-mono text-xs text-muted">
                    {item.subtitle}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onToggleAllDoors}
        className="inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-full border border-border hover:border-gold/60 bg-surface text-xs font-mono uppercase tracking-[0.18em] text-ink transition-colors cursor-pointer self-start lg:self-auto"
      >
        {allOpen ? (
          <>
            <DoorClosed className="w-4 h-4 text-gold" />
            <span>Close All Suites</span>
          </>
        ) : (
          <>
            <DoorOpen className="w-4 h-4 text-gold" />
            <span>Open All Suites</span>
          </>
        )}
      </button>
    </div>
  );
}
