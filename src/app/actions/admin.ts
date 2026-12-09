"use server";

import { revalidatePath } from "next/cache";
import { requireStaffRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { RoomPhysicalStatus, StaffRole } from "@/types/database";

export async function upsertSuiteAction(input: {
  id?: string;
  roomNumber: string;
  floor: number;
  categoryId: string;
  physicalStatus: RoomPhysicalStatus;
  corridorOrder: number;
}): Promise<{ ok: boolean; error?: string }> {
  const profile = await requireStaffRole(["admin"]);
  const roomNumber = input.roomNumber.trim();

  if (!roomNumber) {
    return { ok: false, error: "Suite number is required." };
  }
  if (!Number.isInteger(input.floor) || input.floor < 1 || input.floor > 3) {
    return { ok: false, error: "Floor must be 1, 2, or 3." };
  }

  const supabase = await createClient();

  if (input.id) {
    const { error } = await supabase
      .from("rooms")
      .update({
        room_number: roomNumber,
        floor: input.floor,
        category_id: input.categoryId,
        physical_status: input.physicalStatus,
        corridor_order: input.corridorOrder,
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.id);

    if (error) {
      return { ok: false, error: error.message };
    }
  } else {
    const { error } = await supabase.from("rooms").insert({
      room_number: roomNumber,
      floor: input.floor,
      category_id: input.categoryId,
      physical_status: input.physicalStatus,
      corridor_order: input.corridorOrder,
    });

    if (error) {
      return { ok: false, error: error.message };
    }
  }

  await supabase.from("audit_logs").insert({
    actor_id: profile.id,
    action: "ADMIN_SUITE_UPSERT",
    entity_type: "room",
    metadata: {
      room_number: roomNumber,
      floor: input.floor,
      physical_status: input.physicalStatus,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/manager");
  revalidatePath("/");

  return { ok: true };
}

export async function updateStaffClearanceAction(input: {
  targetProfileId: string;
  role: StaffRole;
  isActive: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  const profile = await requireStaffRole(["admin"]);

  if (
    input.targetProfileId === profile.id &&
    (input.role !== "admin" || !input.isActive)
  ) {
    return {
      ok: false,
      error: "You cannot demote or deactivate your own active Admin account.",
    };
  }

  const supabase = await createClient();
  const { data: target, error } = await supabase
    .from("profiles")
    .update({
      role: input.role,
      is_active: input.isActive,
    })
    .eq("id", input.targetProfileId)
    .select("email")
    .single();

  if (error || !target) {
    return { ok: false, error: error?.message || "Failed to update staff." };
  }

  await supabase.from("audit_logs").insert({
    actor_id: profile.id,
    action: "STAFF_CLEARANCE_UPDATE",
    entity_type: "profile",
    entity_id: input.targetProfileId,
    metadata: {
      target_email: target.email,
      role: input.role,
      is_active: input.isActive,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/auditor");

  return { ok: true };
}
