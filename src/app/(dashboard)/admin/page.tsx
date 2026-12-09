import { Suspense } from "react";
import {
  AdminConsole,
  type AdminSuiteRow,
} from "@/components/dashboard/AdminConsole";
import { requireStaffRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Profile, RoomCategory, RoomPhysicalStatus } from "@/types/database";

async function AdminLoader() {
  const profile = await requireStaffRole(["admin"]);
  const supabase = await createClient();

  const [
    { data: rawRooms },
    { data: rawCats },
    { data: rawProfiles },
    { data: rawBookings },
    { data: rawLogs },
  ] = await Promise.all([
    supabase
      .from("rooms")
      .select(
        "id, room_number, floor, category_id, physical_status, corridor_order, room_categories!inner(name)"
      )
      .order("floor", { ascending: true })
      .order("corridor_order", { ascending: true }),
    supabase
      .from("room_categories")
      .select("id, name, slug, base_price, capacity, amenities, description, image_url")
      .order("base_price", { ascending: true }),
    supabase
      .from("profiles")
      .select("id, full_name, email, role, is_active, created_at")
      .order("created_at", { ascending: true }),
    supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  const suites: AdminSuiteRow[] = (rawRooms ?? []).map((r) => {
    const cat = Array.isArray(r.room_categories)
      ? r.room_categories[0]
      : r.room_categories;
    return {
      id: r.id,
      room_number: r.room_number,
      floor: r.floor,
      category_id: r.category_id,
      category_name: cat?.name ?? "Suite",
      physical_status: r.physical_status as RoomPhysicalStatus,
      corridor_order: r.corridor_order,
    };
  });

  const categories: RoomCategory[] = (rawCats ?? []).map((c) => ({
    ...c,
    base_price: Number(c.base_price),
    amenities: Array.isArray(c.amenities) ? (c.amenities as string[]) : [],
  }));

  return (
    <AdminConsole
      currentAdminId={profile.id}
      staffName={profile.full_name}
      suites={suites}
      categories={categories}
      staffProfiles={(rawProfiles ?? []) as Profile[]}
      exportPayload={{
        bookings: (rawBookings ?? []) as Record<string, unknown>[],
        auditLogs: (rawLogs ?? []) as Record<string, unknown>[],
      }}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-3xl border border-border bg-surface/50 animate-pulse" />
      }
    >
      <AdminLoader />
    </Suspense>
  );
}
