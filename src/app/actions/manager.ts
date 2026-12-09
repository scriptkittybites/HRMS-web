"use server";

import { revalidatePath } from "next/cache";
import { requireStaffRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { RoomPhysicalStatus } from "@/types/database";

export async function updateRoomStatusAction(
  roomId: string,
  physicalStatus: RoomPhysicalStatus
): Promise<{ ok: boolean; error?: string }> {
  const profile = await requireStaffRole(["manager", "admin"]);
  const supabase = await createClient();

  const { data: room, error: updateErr } = await supabase
    .from("rooms")
    .update({
      physical_status: physicalStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", roomId)
    .select("id, room_number")
    .single();

  if (updateErr || !room) {
    return { ok: false, error: updateErr?.message || "Failed to update suite." };
  }

  await supabase.from("audit_logs").insert({
    actor_id: profile.id,
    action: "ROOM_STATUS_CHANGE",
    entity_type: "room",
    entity_id: roomId,
    metadata: {
      room_number: room.room_number,
      physical_status: physicalStatus,
    },
  });

  revalidatePath("/manager");
  revalidatePath("/admin");
  revalidatePath("/auditor");
  revalidatePath("/");

  return { ok: true };
}

export async function updateCategoryTariffAction(
  categoryId: string,
  basePrice: number
): Promise<{ ok: boolean; error?: string }> {
  const profile = await requireStaffRole(["manager", "admin"]);

  if (!Number.isFinite(basePrice) || basePrice <= 0) {
    return { ok: false, error: "Tariff must be greater than ৳0." };
  }

  const rounded = Number(basePrice.toFixed(2));
  const supabase = await createClient();

  const { data: cat, error } = await supabase
    .from("room_categories")
    .update({ base_price: rounded })
    .eq("id", categoryId)
    .select("id, name")
    .single();

  if (error || !cat) {
    return { ok: false, error: error?.message || "Failed to update tariff." };
  }

  await supabase.from("audit_logs").insert({
    actor_id: profile.id,
    action: "PRICE_UPDATE",
    entity_type: "room_category",
    entity_id: categoryId,
    metadata: {
      category_name: cat.name,
      new_base_price: rounded,
    },
  });

  revalidatePath("/manager");
  revalidatePath("/admin");
  revalidatePath("/");

  return { ok: true };
}

export async function createDiscountAction(input: {
  categoryId: string | null;
  name: string;
  discountPercent: number;
  startDate: string;
  endDate: string;
}): Promise<{ ok: boolean; error?: string }> {
  const profile = await requireStaffRole(["manager", "admin"]);
  const name = input.name.trim();

  if (name.length < 2) {
    return { ok: false, error: "Offer name must be at least 2 characters." };
  }
  if (
    !Number.isFinite(input.discountPercent) ||
    input.discountPercent <= 0 ||
    input.discountPercent > 90
  ) {
    return { ok: false, error: "Discount must be between 1% and 90%." };
  }
  if (!input.startDate || !input.endDate || input.endDate < input.startDate) {
    return { ok: false, error: "End date must be on or after start date." };
  }

  const supabase = await createClient();
  const { data: discount, error } = await supabase
    .from("seasonal_discounts")
    .insert({
      category_id: input.categoryId || null,
      name,
      discount_percent: Number(input.discountPercent.toFixed(2)),
      start_date: input.startDate,
      end_date: input.endDate,
      is_active: true,
    })
    .select("id")
    .single();

  if (error || !discount) {
    return { ok: false, error: error?.message || "Failed to create offer." };
  }

  await supabase.from("audit_logs").insert({
    actor_id: profile.id,
    action: "DISCOUNT_CREATED",
    entity_type: "seasonal_discount",
    entity_id: discount.id,
    metadata: {
      name,
      discount_percent: input.discountPercent,
      start_date: input.startDate,
      end_date: input.endDate,
    },
  });

  revalidatePath("/manager");
  revalidatePath("/auditor");
  revalidatePath("/");

  return { ok: true };
}

export async function toggleDiscountAction(
  discountId: string,
  isActive: boolean
): Promise<{ ok: boolean; error?: string }> {
  const profile = await requireStaffRole(["manager", "admin"]);
  const supabase = await createClient();

  const { data: discount, error } = await supabase
    .from("seasonal_discounts")
    .update({ is_active: isActive })
    .eq("id", discountId)
    .select("id, name")
    .single();

  if (error || !discount) {
    return { ok: false, error: error?.message || "Failed to toggle offer." };
  }

  await supabase.from("audit_logs").insert({
    actor_id: profile.id,
    action: "DISCOUNT_TOGGLED",
    entity_type: "seasonal_discount",
    entity_id: discountId,
    metadata: { name: discount.name, is_active: isActive },
  });

  revalidatePath("/manager");
  revalidatePath("/");

  return { ok: true };
}
