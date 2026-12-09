"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bell, DoorClosed, DoorOpen, KeyRound, Radio } from "lucide-react";
import { fetchCorridorAvailability } from "@/app/actions/booking";
import { BookingModal } from "@/components/booking/BookingModal";
import { DateSearchBar } from "@/components/booking/DateSearchBar";
import { KeyLookupModal } from "@/components/booking/KeyLookupModal";
import {
  BuildingElevationDeck,
  type CorridorMood,
} from "@/components/corridor/BuildingElevationDeck";
import { ConciergeDrawer } from "@/components/corridor/ConciergeDrawer";
import { FloatingCatConcierge } from "@/components/corridor/FloatingCatConcierge";
import type { FloorFilter } from "@/components/corridor/FloorSwitcher";
import { HospitalityBento } from "@/components/corridor/HospitalityBento";
import { LuxuryDoor } from "@/components/corridor/LuxuryDoor";
import { SanctuaryLookbook } from "@/components/corridor/SanctuaryLookbook";
import { TariffEstimatorBand } from "@/components/corridor/TariffEstimatorBand";
import { playBellChime, playDoorSound } from "@/lib/audio";
import { formatBDT } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/client";
import type { CorridorRoom } from "@/types/database";

const WING_DIRECTORY: {
  floor: 1 | 2 | 3;
  numeral: string;
  title: string;
  subtitle: string;
}[] = [
  {
    floor: 1,
    numeral: "01",
    title: "Atelier Single Wing",
    subtitle: "Intimate walnut sanctuaries crafted for quiet solo retreats.",
  },
  {
    floor: 2,
    numeral: "02",
    title: "Premier Double Wing",
    subtitle: "Corner residences with warm limestone baths and evening views.",
  },
  {
    floor: 3,
    numeral: "03",
    title: "The Daffodil Grand Suites",
    subtitle:
      "Penthouse-grade living rooms, private terraces, and butler service.",
  },
];

function addDaysISO(baseDate: string, days: number): string {
  const dt = new Date(`${baseDate}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().split("T")[0];
}

interface CorridorSceneProps {
  initialRooms: CorridorRoom[];
  initialCheckIn: string;
  initialCheckOut: string;
  initialError?: string;
}

export function CorridorScene({
  initialRooms,
  initialCheckIn,
  initialCheckOut,
  initialError,
}: CorridorSceneProps) {
  const [rooms, setRooms] = useState<CorridorRoom[]>(initialRooms);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [selectedFloor, setSelectedFloor] = useState<FloorFilter>("all");
  const [corridorMood, setCorridorMood] = useState<CorridorMood>("candlelight");
  const [openDoors, setOpenDoors] = useState<Set<string>>(new Set());
  const [bookingRoom, setBookingRoom] = useState<CorridorRoom | null>(null);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [keyLookupOpen, setKeyLookupOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | undefined>(
    initialError
  );
  const [isLive, setIsLive] = useState(false);
  const [realtimeNotice, setRealtimeNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showRealtimeToast = useCallback((message: string) => {
    setRealtimeNotice(message);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => {
      setRealtimeNotice(null);
    }, 4500);
  }, []);

  const refreshAvailability = useCallback(
    async (start: string, end: string) => {
      setIsLoading(true);
      setSearchError(undefined);
      const res = await fetchCorridorAvailability(start, end);
      setIsLoading(false);

      if (res.error) {
        setSearchError(res.error);
        return;
      }
      setRooms(res.data);
    },
    []
  );

  // Supabase Realtime sync on rooms & bookings + Twin-Screen Live Telemetry Toast
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("corridor-live-sync")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "rooms" },
        () => {
          void refreshAvailability(checkIn, checkOut);
          showRealtimeToast("Suite physical status updated live via Realtime");
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings" },
        () => {
          void refreshAvailability(checkIn, checkOut);
          showRealtimeToast("Reservation ledger synced live via Realtime");
        }
      )
      .subscribe((status) => {
        setIsLive(status === "SUBSCRIBED");
      });

    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      void supabase.removeChannel(channel);
    };
  }, [checkIn, checkOut, refreshAvailability, showRealtimeToast]);

  const visibleWings = useMemo(() => {
    if (selectedFloor === "all") return WING_DIRECTORY;
    return WING_DIRECTORY.filter((w) => w.floor === selectedFloor);
  }, [selectedFloor]);

  const visibleRooms = useMemo(() => {
    if (selectedFloor === "all") return rooms;
    return rooms.filter((r) => r.floor === selectedFloor);
  }, [rooms, selectedFloor]);

  const totalAvailableCount = useMemo(
    () => rooms.filter((r) => r.display_status === "available").length,
    [rooms]
  );

  const allVisibleDoorsOpen =
    visibleRooms.length > 0 &&
    visibleRooms.every((r) => openDoors.has(r.room_id));

  function handleToggleDoor(roomId: string) {
    setOpenDoors((prev) => {
      const next = new Set(prev);
      if (next.has(roomId)) {
        next.delete(roomId);
      } else {
        next.add(roomId);
      }
      return next;
    });
  }

  function handleToggleAllDoors() {
    playDoorSound(!allVisibleDoorsOpen);
    setOpenDoors((prev) => {
      const next = new Set(prev);
      if (allVisibleDoorsOpen) {
        visibleRooms.forEach((r) => next.delete(r.room_id));
      } else {
        visibleRooms.forEach((r) => next.add(r.room_id));
      }
      return next;
    });
  }

  function handleToggleWingDoors(floorRooms: CorridorRoom[]) {
    const wingAllOpen =
      floorRooms.length > 0 &&
      floorRooms.every((r) => openDoors.has(r.room_id));
    playDoorSound(!wingAllOpen);
    setOpenDoors((prev) => {
      const next = new Set(prev);
      if (wingAllOpen) {
        floorRooms.forEach((r) => next.delete(r.room_id));
      } else {
        floorRooms.forEach((r) => next.add(r.room_id));
      }
      return next;
    });
  }

  function handleJumpToRoom(room: CorridorRoom) {
    if (selectedFloor !== "all" && selectedFloor !== room.floor) {
      setSelectedFloor("all");
    }
    playDoorSound(true);
    setOpenDoors((prev) => {
      const next = new Set(prev);
      next.add(room.room_id);
      return next;
    });
    const target = document.getElementById(`wing-${room.floor}`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleRevealAvailableInFloor(floor: 1 | 2 | 3) {
    const candidate = rooms.find(
      (r) => r.floor === floor && r.display_status === "available"
    );
    if (candidate) {
      handleJumpToRoom(candidate);
    } else {
      const target = document.getElementById(`wing-${floor}`);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  async function handleReserveFloorWithNights(
    floor: 1 | 2 | 3,
    nights: number
  ) {
    const nextCheckOut = addDaysISO(checkIn, nights);
    setCheckOut(nextCheckOut);
    const res = await fetchCorridorAvailability(checkIn, nextCheckOut);
    const freshRooms = res.error ? rooms : res.data;
    if (!res.error) setRooms(res.data);

    const candidate = freshRooms.find(
      (r) => r.floor === floor && r.display_status === "available"
    );
    if (candidate) {
      setBookingRoom(candidate);
    } else {
      handleRevealAvailableInFloor(floor);
    }
  }

  function handleRingConcierge() {
    playBellChime();
    setConciergeOpen(true);
  }

  return (
    <div className="space-y-20 sm:space-y-28">
      {/* Live Availability Pulse + Quick Guest Controls + Stay Ribbon */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-border bg-surface/85 font-mono text-xs uppercase tracking-[0.18em] text-ink">
            <span
              className="h-2 w-2 rounded-full animate-pulse"
              style={{
                backgroundColor: "var(--status-available)",
                boxShadow: "0 0 10px var(--status-available)",
              }}
            />
            {totalAvailableCount} of {rooms.length} Private Suites Available
          </span>

          <button
            type="button"
            onClick={handleRingConcierge}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gold/45 bg-surface/85 hover:bg-elevated font-mono text-xs uppercase tracking-[0.18em] text-gold transition-colors cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Ring Concierge</span>
          </button>

          <button
            type="button"
            onClick={() => setKeyLookupOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border hover:border-gold/55 bg-surface/85 hover:bg-elevated font-mono text-xs uppercase tracking-[0.18em] text-ink transition-colors cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-gold" />
            <span>Retrieve Key</span>
          </button>
        </div>

        <DateSearchBar
          checkIn={checkIn}
          checkOut={checkOut}
          onChangeCheckIn={setCheckIn}
          onChangeCheckOut={setCheckOut}
          onSearch={() => void refreshAvailability(checkIn, checkOut)}
          isLoading={isLoading}
          error={searchError}
        />
      </div>

      {/* BAND 2: GRAND MULTI-WING 3D CORRIDOR ATRIUM + BUILDING ELEVATION DECK */}
      <section
        id="corridor-atrium"
        data-corridor-mood={corridorMood}
        className="relative rounded-[2.25rem] border border-border p-5 sm:p-10 shadow-2xl overflow-hidden space-y-10"
        style={{ background: "var(--corridor-wall)" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-56"
          style={{ background: "var(--corridor-ceiling)" }}
        />

        <BuildingElevationDeck
          rooms={rooms}
          selectedFloor={selectedFloor}
          onSelectFloor={setSelectedFloor}
          allOpen={allVisibleDoorsOpen}
          onToggleAllDoors={handleToggleAllDoors}
          corridorMood={corridorMood}
          onChangeMood={setCorridorMood}
          isLive={isLive}
          checkIn={checkIn}
          checkOut={checkOut}
          onJumpToRoom={handleJumpToRoom}
        />

        {searchError ? (
          <div className="relative z-10 py-20 px-6 text-center space-y-3 rounded-2xl border border-border bg-surface/60">
            <p
              className="font-mono text-xs uppercase tracking-[0.24em] font-semibold"
              style={{ color: "var(--status-occupied)" }}
            >
              Corridor Data Unavailable
            </p>
            <p className="text-base text-ink max-w-xl mx-auto">{searchError}</p>
            <p className="text-sm text-muted max-w-lg mx-auto">
              Verify that <code className="font-mono">DB_SCHEMA.sql</code> has
              been executed in your Supabase SQL Editor.
            </p>
          </div>
        ) : visibleRooms.length === 0 ? (
          <div className="relative z-10 py-20 px-6 text-center space-y-3 rounded-2xl border border-border bg-surface/60">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-gold">
              No Suites Found
            </p>
            <p className="text-sm text-muted">
              Verify that the suite seed data in{" "}
              <code className="font-mono">DB_SCHEMA.sql</code> is populated.
            </p>
          </div>
        ) : (
          <div className="relative z-10 space-y-14">
            {visibleWings.map((wing) => {
              const floorRooms = rooms.filter((r) => r.floor === wing.floor);
              if (floorRooms.length === 0) return null;

              const availCount = floorRooms.filter(
                (r) => r.display_status === "available"
              ).length;
              const minRate = Math.min(
                ...floorRooms.map((r) => Number(r.effective_nightly_rate))
              );
              const wingAllOpen = floorRooms.every((r) =>
                openDoors.has(r.room_id)
              );

              return (
                <div
                  key={wing.floor}
                  id={`wing-${wing.floor}`}
                  className="scroll-mt-24 space-y-5"
                >
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 px-1">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs uppercase tracking-[0.26em] text-gold font-semibold">
                          Floor {wing.numeral}
                        </span>
                        <span className="text-muted">·</span>
                        <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
                          {availCount} of {floorRooms.length} Available
                        </span>
                      </div>
                      <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-ink">
                        {wing.title}
                      </h2>
                      <p className="text-sm text-muted max-w-2xl">
                        {wing.subtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <div className="text-left md:text-right">
                        <span className="block font-mono text-xs uppercase tracking-[0.18em] text-muted">
                          From
                        </span>
                        <span className="font-mono text-base font-semibold text-gold">
                          {formatBDT(minRate)} / night
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleWingDoors(floorRooms)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border hover:border-gold/60 bg-surface text-xs font-mono uppercase tracking-[0.16em] text-ink transition-colors cursor-pointer"
                      >
                        {wingAllOpen ? (
                          <>
                            <DoorClosed className="w-3.5 h-3.5 text-gold" />
                            <span>Close Wing</span>
                          </>
                        ) : (
                          <>
                            <DoorOpen className="w-3.5 h-3.5 text-gold" />
                            <span>Open Wing</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Spacious 3-Across 3D Architectural Corridor Gallery */}
                  <div
                    className="relative rounded-2xl border border-border/80 px-6 sm:px-12 pt-10 pb-10 shadow-inner"
                    style={{ background: "var(--corridor-floor)" }}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-[62%] h-px"
                      style={{ backgroundColor: "var(--corridor-wainscot)" }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-4 rounded-b-2xl border-t border-border/70 opacity-75"
                      style={{ background: "var(--corridor-wall)" }}
                    />

                    <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 xl:gap-14 justify-items-center">
                      {floorRooms.map((room) => (
                        <LuxuryDoor
                          key={room.room_id}
                          room={room}
                          isOpen={openDoors.has(room.room_id)}
                          onToggle={() => handleToggleDoor(room.room_id)}
                          onReserve={(selected) => setBookingRoom(selected)}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* BAND 3: ALTERNATING ARCHITECTURAL SUITE LOOKBOOK WITH CAD BLUEPRINTS */}
      <SanctuaryLookbook
        rooms={rooms}
        onRevealAvailableInFloor={handleRevealAvailableInFloor}
      />

      {/* BAND 4: INTERACTIVE BDT & 15% VAT STAY ATELIER INSTRUMENT BAND */}
      <TariffEstimatorBand
        rooms={rooms}
        onReserveFloorWithNights={(floor, nights) =>
          void handleReserveFloorWithNights(floor, nights)
        }
      />

      {/* BAND 5: ASYMMETRIC HOSPITALITY BENTO & BRASS BELL ALTAR */}
      <HospitalityBento
        onRingConcierge={handleRingConcierge}
        onOpenKeyLookup={() => setKeyLookupOpen(true)}
      />

      {/* Twin-Screen Live Realtime Sync Telemetry Toast */}
      {realtimeNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-full border border-gold/55 bg-surface/95 backdrop-blur-xl shadow-2xl"
        >
          <Radio
            className="w-4 h-4 animate-pulse shrink-0"
            style={{ color: "var(--status-available)" }}
          />
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-ink">
            {realtimeNotice}
          </span>
        </div>
      )}

      <FloatingCatConcierge onClick={handleRingConcierge} />

      {bookingRoom && (
        <BookingModal
          room={bookingRoom}
          checkIn={checkIn}
          checkOut={checkOut}
          onClose={() => setBookingRoom(null)}
          onConfirmed={() => void refreshAvailability(checkIn, checkOut)}
        />
      )}

      <ConciergeDrawer
        open={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
        rooms={rooms}
        checkIn={checkIn}
        checkOut={checkOut}
        onRevealAvailableInFloor={handleRevealAvailableInFloor}
      />

      <KeyLookupModal
        open={keyLookupOpen}
        onClose={() => setKeyLookupOpen(false)}
      />
    </div>
  );
}
