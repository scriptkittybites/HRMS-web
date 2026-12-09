import { Suspense } from "react";
import { fetchCorridorAvailability } from "@/app/actions/booking";
import {
  ReceptionConsole,
  type ReceptionBookingRow,
} from "@/components/dashboard/ReceptionConsole";
import { requireStaffRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { BookingStatus } from "@/types/database";

async function ReceptionLoader() {
  const profile = await requireStaffRole(["receptionist", "admin"]);
  const supabase = await createClient();

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const checkIn = today.toISOString().split("T")[0];
  const checkOut = tomorrow.toISOString().split("T")[0];

  const [{ data: rawBookings }, availRes] = await Promise.all([
    supabase
      .from("bookings")
      .select(
        "id, booking_ref, guest_name, guest_email, guest_phone, check_in, check_out, status, locked_nightly_rate, locked_discount_percent, subtotal, vat_amount, total_amount, created_at, rooms!inner(room_number, floor, room_categories!inner(name))"
      )
      .order("created_at", { ascending: false }),
    fetchCorridorAvailability(checkIn, checkOut),
  ]);

  const bookings: ReceptionBookingRow[] = (rawBookings ?? []).map((row) => {
    const roomObj = Array.isArray(row.rooms) ? row.rooms[0] : row.rooms;
    const rawCat = roomObj?.room_categories;
    const catObj = Array.isArray(rawCat) ? rawCat[0] : rawCat;

    return {
      id: row.id,
      booking_ref: row.booking_ref,
      guest_name: row.guest_name,
      guest_email: row.guest_email,
      guest_phone: row.guest_phone,
      check_in: row.check_in,
      check_out: row.check_out,
      status: row.status as BookingStatus,
      locked_nightly_rate: Number(row.locked_nightly_rate),
      locked_discount_percent: Number(row.locked_discount_percent),
      subtotal: Number(row.subtotal),
      vat_amount: Number(row.vat_amount),
      total_amount: Number(row.total_amount),
      created_at: row.created_at,
      room_number: roomObj?.room_number ?? "—",
      floor: roomObj?.floor ?? 1,
      category_name: catObj?.name ?? "Suite",
    };
  });

  return (
    <ReceptionConsole
      staffName={profile.full_name}
      initialBookings={bookings}
      initialRooms={availRes.data}
      defaultCheckIn={checkIn}
      defaultCheckOut={checkOut}
    />
  );
}

export default function ReceptionPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-3xl border border-border bg-surface/50 animate-pulse" />
      }
    >
      <ReceptionLoader />
    </Suspense>
  );
}
