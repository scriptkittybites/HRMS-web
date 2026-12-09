"use server";

import { createClient } from "@/lib/supabase/server";
import { dateRangeSchema, publicBookingSchema } from "@/lib/validators";
import type { BookingRecord, CorridorRoom } from "@/types/database";

export async function fetchCorridorAvailability(
  checkIn: string,
  checkOut: string
): Promise<{ data: CorridorRoom[]; error?: string }> {
  const parsed = dateRangeSchema.safeParse({ checkIn, checkOut });
  if (!parsed.success) {
    return {
      data: [],
      error: parsed.error.issues[0]?.message ?? "Invalid date range.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_corridor_availability", {
    p_check_in: parsed.data.checkIn,
    p_check_out: parsed.data.checkOut,
  });

  if (error) {
    return { data: [], error: error.message };
  }

  return { data: (data ?? []) as CorridorRoom[] };
}

export interface BookingActionResult {
  ok: boolean;
  booking?: BookingRecord;
  error?: string;
}

export async function submitPublicBooking(
  input: unknown
): Promise<BookingActionResult> {
  const parsed = publicBookingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid booking details.",
    };
  }

  const { roomId, guestName, guestEmail, guestPhone, checkIn, checkOut } =
    parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_public_booking", {
    p_room_id: roomId,
    p_guest_name: guestName,
    p_guest_email: guestEmail,
    p_guest_phone: guestPhone,
    p_check_in: checkIn,
    p_check_out: checkOut,
  });

  if (error) {
    // 23P01 = PostgreSQL exclusion_violation from btree_gist overlap constraint
    if (error.code === "23P01") {
      return {
        ok: false,
        error:
          "This suite was just reserved for your selected dates. Please choose another date or room.",
      };
    }
    return {
      ok: false,
      error: error.message || "Unable to complete reservation.",
    };
  }

  return {
    ok: true,
    booking: data as BookingRecord,
  };
}
