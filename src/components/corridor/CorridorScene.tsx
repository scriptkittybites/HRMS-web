"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchCorridorAvailability } from "@/app/actions/booking";
import { BookingModal } from "@/components/booking/BookingModal";
import { DateSearchBar } from "@/components/booking/DateSearchBar";
import { FloorSwitcher } from "@/components/corridor/FloorSwitcher";
import { LuxuryDoor } from "@/components/corridor/LuxuryDoor";
import { StatusLegend } from "@/components/corridor/StatusLegend";
import { createClient } from "@/lib/supabase/client";
import type { CorridorRoom } from "@/types/database";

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
  const [selectedFloor, setSelectedFloor] = useState(1);
  const [openDoors, setOpenDoors] = useState<Set<string>>(new Set());
  const [bookingRoom, setBookingRoom] = useState<CorridorRoom | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | undefined>(
    initialError
  );
  const [isLive, setIsLive] = useState(false);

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

  // Supabase Realtime sync on rooms & bookings
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("corridor-live-sync")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "rooms" },
        () => {
          void refreshAvailability(checkIn, checkOut);
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings" },
        () => {
          void refreshAvailability(checkIn, checkOut);
        }
      )
      .subscribe((status) => {
        setIsLive(status === "SUBSCRIBED");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [checkIn, checkOut, refreshAvailability]);

  const floorRooms = useMemo(
    () => rooms.filter((r) => r.floor === selectedFloor),
    [rooms, selectedFloor]
  );

  const allFloorDoorsOpen =
    floorRooms.length > 0 &&
    floorRooms.every((r) => openDoors.has(r.room_id));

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
    setOpenDoors((prev) => {
      const next = new Set(prev);
      if (allFloorDoorsOpen) {
        floorRooms.forEach((r) => next.delete(r.room_id));
      } else {
        floorRooms.forEach((r) => next.add(r.room_id));
      }
      return next;
    });
  }

  return (
    <section className="space-y-8">
      <DateSearchBar
        checkIn={checkIn}
        checkOut={checkOut}
        onChangeCheckIn={setCheckIn}
        onChangeCheckOut={setCheckOut}
        onSearch={() => void refreshAvailability(checkIn, checkOut)}
        isLoading={isLoading}
        error={searchError}
      />

      <div
        className="rounded-3xl border border-border p-5 sm:p-8 shadow-xl space-y-6"
        style={{ backgroundColor: "var(--corridor-wall)" }}
      >
        <FloorSwitcher
          selectedFloor={selectedFloor}
          onSelectFloor={setSelectedFloor}
          allOpen={allFloorDoorsOpen}
          onToggleAllDoors={handleToggleAllDoors}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-muted">
            Select any suite door to illuminate its interior and inspect live
            availability for{" "}
            <span className="font-mono text-ink">{checkIn}</span> to{" "}
            <span className="font-mono text-ink">{checkOut}</span>.
          </p>
          <StatusLegend isLive={isLive} />
        </div>

        {/* 3D Corridor Gallery */}
        <div
          className="relative rounded-2xl border border-border/70 px-4 pt-8 pb-6 sm:px-10 shadow-inner overflow-hidden"
          style={{ backgroundColor: "var(--corridor-floor)" }}
        >
          {/* Subtle Architectural Baseboard Trim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-3 border-t border-border/60 opacity-60"
            style={{ backgroundColor: "var(--corridor-wall)" }}
          />
          {searchError ? (
            <div className="py-12 px-4 text-center space-y-2">
              <p
                className="font-mono text-xs uppercase tracking-widest font-semibold"
                style={{ color: "var(--status-occupied)" }}
              >
                Corridor Data Unavailable
              </p>
              <p className="text-sm text-ink max-w-xl mx-auto">
                {searchError}
              </p>
              <p className="text-xs text-muted max-w-lg mx-auto">
                Ensure <code className="font-mono">DB_SCHEMA.sql</code> has been
                executed in your Supabase SQL Editor and reload the schema cache.
              </p>
            </div>
          ) : floorRooms.length === 0 ? (
            <div className="py-12 px-4 text-center space-y-2">
              <p className="font-mono text-xs uppercase tracking-widest text-gold">
                No Suites Found on Floor 0{selectedFloor}
              </p>
              <p className="text-xs text-muted">
                Verify that the 12-room seed data in{" "}
                <code className="font-mono">DB_SCHEMA.sql</code> is populated.
              </p>
            </div>
          ) : (
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 justify-items-center">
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
          )}
        </div>
      </div>

      {bookingRoom && (
        <BookingModal
          room={bookingRoom}
          checkIn={checkIn}
          checkOut={checkOut}
          onClose={() => setBookingRoom(null)}
          onConfirmed={() => void refreshAvailability(checkIn, checkOut)}
        />
      )}
    </section>
  );
}
