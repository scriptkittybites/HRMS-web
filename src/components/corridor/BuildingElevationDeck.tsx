"use client";

import { Flame, MoonStar } from "lucide-react";
import {
  FloorSwitcher,
  type FloorFilter,
} from "@/components/corridor/FloorSwitcher";
import { StatusLegend } from "@/components/corridor/StatusLegend";
import type { CorridorRoom, DisplayStatus } from "@/types/database";

export type CorridorMood = "obsidian" | "candlelight";

const STATUS_DOT_VAR: Record<DisplayStatus, string> = {
  available: "var(--status-available)",
  occupied: "var(--status-occupied)",
  maintenance: "var(--status-maintenance)",
  inactive: "var(--status-inactive)",
};

const ELEVATION_FLOORS: { floor: 3 | 2 | 1; label: string; tag: string }[] = [
  { floor: 3, label: "FL 03", tag: "Grand Suites" },
  { floor: 2, label: "FL 02", tag: "Premier Double" },
  { floor: 1, label: "FL 01", tag: "Atelier Single" },
];

interface BuildingElevationDeckProps {
  rooms: CorridorRoom[];
  selectedFloor: FloorFilter;
  onSelectFloor: (floor: FloorFilter) => void;
  allOpen: boolean;
  onToggleAllDoors: () => void;
  corridorMood: CorridorMood;
  onChangeMood: (mood: CorridorMood) => void;
  isLive: boolean;
  checkIn: string;
  checkOut: string;
  onJumpToRoom: (room: CorridorRoom) => void;
}

export function BuildingElevationDeck({
  rooms,
  selectedFloor,
  onSelectFloor,
  allOpen,
  onToggleAllDoors,
  corridorMood,
  onChangeMood,
  isLive,
  checkIn,
  checkOut,
  onJumpToRoom,
}: BuildingElevationDeckProps) {
  return (
    <div className="relative z-10 space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Left: Interactive 3-Story Building Cross-Section Schematic */}
        <div className="xl:col-span-7 rounded-2xl border border-border bg-surface/65 backdrop-blur-md p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-border/70">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-gold font-medium">
              Living Building Elevation
            </span>
            <span className="font-mono text-xs text-muted">
              Click any suite window to open
            </span>
          </div>

          {/* Pitched Conservatory Roofline Accent */}
          <div className="flex items-center justify-center gap-3 py-0.5">
            <span className="h-px flex-1 bg-border/80" />
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-gold/85">
              Rooftop Conservatory
            </span>
            <span className="h-px flex-1 bg-border/80" />
          </div>

          {/* 3 Architectural Floor Plates */}
          <div className="space-y-2">
            {ELEVATION_FLOORS.map((row) => {
              const floorRooms = rooms.filter((r) => r.floor === row.floor);
              const isSelected =
                selectedFloor === "all" || selectedFloor === row.floor;

              return (
                <div
                  key={row.floor}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border transition-colors ${
                    isSelected
                      ? "border-gold/30 bg-elevated/60"
                      : "border-border/50 bg-canvas/35 opacity-60"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectFloor(row.floor)}
                    className="flex items-baseline gap-2.5 text-left cursor-pointer group"
                  >
                    <span className="font-serif text-lg font-semibold text-gold">
                      {row.label}
                    </span>
                    <span className="font-mono text-xs uppercase tracking-[0.16em] text-ink group-hover:text-gold transition-colors">
                      {row.tag}
                    </span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {floorRooms.map((room) => {
                      const dotColor = STATUS_DOT_VAR[room.display_status];
                      return (
                        <button
                          key={room.room_id}
                          type="button"
                          onClick={() => onJumpToRoom(room)}
                          title={`Suite ${room.room_number} — ${room.display_status}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border/80 bg-canvas/80 hover:border-gold/70 font-mono text-xs text-ink transition-all hover:-translate-y-0.5 cursor-pointer"
                        >
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{
                              backgroundColor: dotColor,
                              boxShadow: `0 0 8px ${dotColor}`,
                            }}
                          />
                          <span>{room.room_number}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Lighting Mood Switcher + Stay Window + Status Legend */}
        <div className="xl:col-span-5 rounded-2xl border border-border bg-surface/65 backdrop-blur-md p-5 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <span className="block font-mono text-xs uppercase tracking-[0.22em] text-gold font-medium">
              Corridor Lighting Atmosphere
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onChangeMood("candlelight")}
                className={`flex items-center justify-center gap-2 px-3.5 py-3 rounded-xl border text-xs font-mono uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                  corridorMood === "candlelight"
                    ? "border-gold/60 bg-elevated text-ink shadow-sm"
                    : "border-border bg-canvas/40 text-muted hover:text-ink"
                }`}
              >
                <Flame className="w-4 h-4 text-gold" />
                <span>Candlelit</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeMood("obsidian")}
                className={`flex items-center justify-center gap-2 px-3.5 py-3 rounded-xl border text-xs font-mono uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                  corridorMood === "obsidian"
                    ? "border-gold/60 bg-elevated text-ink shadow-sm"
                    : "border-border bg-canvas/40 text-muted hover:text-ink"
                }`}
              >
                <MoonStar className="w-4 h-4 text-gold" />
                <span>Obsidian</span>
              </button>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-border/70">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
              Active Dates ·{" "}
              <span className="text-ink font-medium">
                {checkIn} → {checkOut}
              </span>
            </p>
            <StatusLegend isLive={isLive} />
          </div>
        </div>
      </div>

      <FloorSwitcher
        selectedFloor={selectedFloor}
        onSelectFloor={onSelectFloor}
        allOpen={allOpen}
        onToggleAllDoors={onToggleAllDoors}
      />
    </div>
  );
}
