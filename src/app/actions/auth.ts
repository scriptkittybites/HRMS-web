"use server";

import { redirect } from "next/navigation";
import { ROLE_HOME_PATH } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { StaffRole } from "@/types/database";

export interface SignInResult {
  ok: boolean;
  redirectTo?: string;
  role?: StaffRole;
  error?: string;
}

export async function signInStaffAction(
  email: string,
  password: string
): Promise<SignInResult> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { ok: false, error: "Please enter both email and password." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error || !data.user) {
    const isDemo = cleanEmail.endsWith("@daffodil.hotel");
    return {
      ok: false,
      error: isDemo
        ? "Demo staff account not found or invalid credentials. Run the Phase 2 Demo Staff SQL snippet in Supabase SQL Editor first."
        : error?.message || "Invalid email or password.",
    };
  }

  const { data: profile, error: profileErr } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileErr || !profile) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error:
        "Your staff profile is not registered in public.profiles. Contact an Administrator.",
    };
  }

  if (!profile.is_active) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: "This staff account is currently deactivated.",
    };
  }

  const role = profile.role as StaffRole;
  return {
    ok: true,
    role,
    redirectTo: ROLE_HOME_PATH[role],
  };
}

export async function signOutStaffAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
