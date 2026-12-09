import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Profile, StaffRole } from "@/types/database";

export const ROLE_HOME_PATH: Record<StaffRole, string> = {
  admin: "/admin",
  manager: "/manager",
  receptionist: "/reception",
  auditor: "/auditor",
};

export const ROLE_LABELS: Record<StaffRole, string> = {
  admin: "Administrator",
  manager: "Suite Manager",
  receptionist: "Front Desk Reception",
  auditor: "Revenue Auditor",
};

export async function getCurrentStaffProfile(): Promise<{
  userId: string | null;
  profile: Profile | null;
}> {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { userId: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, is_active, created_at")
    .eq("id", user.id)
    .maybeSingle();

  return {
    userId: user.id,
    profile: (profile as Profile | null) ?? null,
  };
}

export async function requireStaffRole(
  allowedRoles: StaffRole[]
): Promise<Profile> {
  const { userId, profile } = await getCurrentStaffProfile();

  if (!userId || !profile || !profile.is_active) {
    redirect("/login");
  }

  if (!allowedRoles.includes(profile.role)) {
    redirect(ROLE_HOME_PATH[profile.role]);
  }

  return profile;
}
