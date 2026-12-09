import { Suspense } from "react";
import {
  ManagerConsole,
  type ManagerCategoryRow,
  type ManagerDiscountRow,
  type ManagerRoomRow,
} from "@/components/dashboard/ManagerConsole";
import { requireStaffRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { RoomPhysicalStatus } from "@/types/database";

async function ManagerLoader() {
  const profile = await requireStaffRole(["manager", "admin"]);
  const supabase = await createClient();

  const [{ data: rawRooms }, { data: rawCats }, { data: rawDiscounts }] =
    await Promise.all([
      supabase
        .from("rooms")
        .select("id, room_number, floor, physical_status, room_categories!inner(name)")
        .order("floor", { ascending: true })
        .order("corridor_order", { ascending: true }),
      supabase
        .from("room_categories")
        .select("id, name, base_price, capacity")
        .order("base_price", { ascending: true }),
      supabase
        .from("seasonal_discounts")
        .select("id, category_id, name, discount_percent, start_date, end_date, is_active, room_categories(name)")
        .order("start_date", { ascending: false }),
    ]);

  const rooms: ManagerRoomRow[] = (rawRooms ?? []).map((r) => {
    const cat = Array.isArray(r.room_categories)
      ? r.room_categories[0]
      : r.room_categories;
    return {
      id: r.id,
      room_number: r.room_number,
      floor: r.floor,
      physical_status: r.physical_status as RoomPhysicalStatus,
      category_name: cat?.name ?? "Suite",
    };
  });

  const categories: ManagerCategoryRow[] = (rawCats ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    base_price: Number(c.base_price),
    capacity: c.capacity,
  }));

  const discounts: ManagerDiscountRow[] = (rawDiscounts ?? []).map((d) => {
    const cat = Array.isArray(d.room_categories)
      ? d.room_categories[0]
      : d.room_categories;
    return {
      id: d.id,
      category_id: d.category_id,
      category_name: cat?.name ?? null,
      name: d.name,
      discount_percent: Number(d.discount_percent),
      start_date: d.start_date,
      end_date: d.end_date,
      is_active: d.is_active,
    };
  });

  return (
    <ManagerConsole
      staffName={profile.full_name}
      rooms={rooms}
      categories={categories}
      discounts={discounts}
    />
  );
}

export default function ManagerPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-3xl border border-border bg-surface/50 animate-pulse" />
      }
    >
      <ManagerLoader />
    </Suspense>
  );
}
