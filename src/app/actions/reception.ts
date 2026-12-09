"use server";

import { revalidatePath } from "next/cache";
import { requireStaffRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { publicBookingSchema } from "@/lib/validators";
import type { BookingStatus } from "@/types/database";

export async function transitionBookingStatusAction(
  bookingId: string,
  nextStatus: "checked_in" | "checked_out" | "cancelled"
): Promise<{ ok: boolean; error?: string }> {
  const profile = await requireStaffRole(["receptionist", "admin"]);
  const supabase = await createClient();

  const { data: existing, error: fetchErr } = await supabase
    .from("bookings")
    .select(
      "id, booking_ref, guest_name, status, total_amount, vat_amount, rooms(room_number)"
    )
    .eq("id", bookingId)
    .maybeSingle();

  if (fetchErr || !existing) {
    return { ok: false, error: fetchErr?.message || "Booking not found." };
  }

  const currentStatus = existing.status as BookingStatus;
  const validTransition =
    (currentStatus === "confirmed" &&
      (nextStatus === "checked_in" || nextStatus === "cancelled")) ||
    (currentStatus === "checked_in" && nextStatus === "checked_out");

  if (!validTransition) {
    return {
      ok: false,
      error: `Cannot change status from ${currentStatus} to ${nextStatus}.`,
    };
  }

  const { error: updateErr } = await supabase
    .from("bookings")
    .update({ status: nextStatus })
    .eq("id", bookingId);

  if (updateErr) {
    return { ok: false, error: updateErr.message };
  }

  const roomObj = Array.isArray(existing.rooms)
    ? existing.rooms[0]
    : existing.rooms;

  const actionName =
    nextStatus === "checked_out"
      ? "CHECK_OUT"
      : nextStatus === "checked_in"
      ? "CHECK_IN"
      : "BOOKING_CANCELLED";

  await supabase.from("audit_logs").insert({
    actor_id: profile.id,
    action: actionName,
    entity_type: "booking",
    entity_id: bookingId,
    metadata: {
      booking_ref: existing.booking_ref,
      guest_name: existing.guest_name,
      room_number: roomObj?.room_number ?? null,
      previous_status: currentStatus,
      next_status: nextStatus,
      total_amount: Number(existing.total_amount),
      vat_amount: Number(existing.vat_amount),
    },
  });

  revalidatePath("/reception");
  revalidatePath("/manager");
  revalidatePath("/auditor");
  revalidatePath("/");

  return { ok: true };
}

export async function createWalkInBookingAction(
  input: unknown
): Promise<{ ok: boolean; bookingId?: string; bookingRef?: string; error?: string }> {
  const profile = await requireStaffRole(["receptionist", "admin"]);
  const parsed = publicBookingSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid reservation fields.",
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
    if (error.code === "23P01") {
      return {
        ok: false,
        error: "Date overlap: this suite already has an active reservation.",
      };
    }
    return { ok: false, error: error.message };
  }

  const booking = data as { id: string; booking_ref: string; total_amount: number };

  await supabase.from("audit_logs").insert({
    actor_id: profile.id,
    action: "STAFF_BOOKING_CREATED",
    entity_type: "booking",
    entity_id: booking.id,
    metadata: {
      booking_ref: booking.booking_ref,
      guest_name: guestName,
      total_amount: Number(booking.total_amount),
    },
  });

  revalidatePath("/reception");
  revalidatePath("/manager");
  revalidatePath("/auditor");
  revalidatePath("/");

  return {
    ok: true,
    bookingId: booking.id,
    bookingRef: booking.booking_ref,
  };
}
