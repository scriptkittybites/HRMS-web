import { Suspense } from "react";
import {
  AuditorConsole,
  type AuditLogRow,
  type StatusMixPoint,
  type WingRevenuePoint,
} from "@/components/dashboard/AuditorConsole";
import { requireStaffRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

async function AuditorLoader() {
  const profile = await requireStaffRole(["auditor", "admin"]);
  const supabase = await createClient();

  const [{ data: rawBookings }, { count: totalRooms }, { data: rawLogs }] =
    await Promise.all([
      supabase
        .from("bookings")
        .select(
          "id, status, subtotal, vat_amount, total_amount, rooms!inner(room_categories!inner(name))"
        ),
      supabase.from("rooms").select("*", { count: "exact", head: true }),
      supabase
        .from("audit_logs")
        .select(
          "id, action, entity_type, entity_id, metadata, created_at, profiles(full_name, role)"
        )
        .order("created_at", { ascending: false })
        .limit(150),
    ]);

  const bookings = rawBookings ?? [];
  const activeBookings = bookings.filter((b) => b.status !== "cancelled");

  const grossRevenue = activeBookings.reduce(
    (sum, b) => sum + Number(b.total_amount),
    0
  );
  const vatCollected = activeBookings.reduce(
    (sum, b) => sum + Number(b.vat_amount),
    0
  );
  const checkoutRevenue = bookings
    .filter((b) => b.status === "checked_out")
    .reduce((sum, b) => sum + Number(b.total_amount), 0);

  const occupiedNow = bookings.filter(
    (b) => b.status === "checked_in" || b.status === "confirmed"
  ).length;
  const occupancyRate = totalRooms
    ? Math.min(100, Math.round((occupiedNow / totalRooms) * 100))
    : 0;

  const wingMap = new Map<string, WingRevenuePoint>();
  activeBookings.forEach((b) => {
    const roomObj = Array.isArray(b.rooms) ? b.rooms[0] : b.rooms;
    const rawCat = roomObj?.room_categories;
    const catObj = Array.isArray(rawCat) ? rawCat[0] : rawCat;
    const wingName = catObj?.name ?? "Other";
    const cur = wingMap.get(wingName) ?? {
      wing: wingName,
      subtotal: 0,
      vat: 0,
      bookingsCount: 0,
    };
    cur.subtotal = Number((cur.subtotal + Number(b.subtotal)).toFixed(2));
    cur.vat = Number((cur.vat + Number(b.vat_amount)).toFixed(2));
    cur.bookingsCount += 1;
    wingMap.set(wingName, cur);
  });

  const statusMix: StatusMixPoint[] = [
    {
      name: "Confirmed",
      value: bookings.filter((b) => b.status === "confirmed").length,
      color: "#d6b578",
    },
    {
      name: "Checked-In",
      value: bookings.filter((b) => b.status === "checked_in").length,
      color: "#34d399",
    },
    {
      name: "Checked-Out",
      value: bookings.filter((b) => b.status === "checked_out").length,
      color: "#94a3b8",
    },
    {
      name: "Cancelled",
      value: bookings.filter((b) => b.status === "cancelled").length,
      color: "#f87171",
    },
  ].filter((item) => item.value > 0);

  const auditLogs: AuditLogRow[] = (rawLogs ?? []).map((l) => {
    const actor = Array.isArray(l.profiles) ? l.profiles[0] : l.profiles;
    return {
      id: l.id,
      action: l.action,
      entity_type: l.entity_type,
      entity_id: l.entity_id,
      metadata: (l.metadata ?? {}) as Record<string, unknown>,
      created_at: l.created_at,
      actor_name: actor?.full_name ?? "System",
      actor_role: actor?.role ?? "staff",
    };
  });

  return (
    <AuditorConsole
      staffName={profile.full_name}
      grossRevenue={grossRevenue}
      vatCollected={vatCollected}
      checkoutRevenue={checkoutRevenue}
      occupancyRate={occupancyRate}
      wingData={Array.from(wingMap.values())}
      statusMix={statusMix}
      auditLogs={auditLogs}
    />
  );
}

export default function AuditorPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-3xl border border-border bg-surface/50 animate-pulse" />
      }
    >
      <AuditorLoader />
    </Suspense>
  );
}
