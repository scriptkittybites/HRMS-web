"use server";

import { timingSafeEqual } from "crypto";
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

const DEMO_ROLE_EMAILS: Record<StaffRole, string> = {
  admin: "admin@daffodil.hotel",
  manager: "manager@daffodil.hotel",
  receptionist: "reception@daffodil.hotel",
  auditor: "auditor@daffodil.hotel",
};

function isDemoAccessEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_DEMO_ACCESS === "true";
}

function isPasscodeValid(submitted: string): boolean {
  const expected = process.env.DEMO_STAFF_PASSWORD;
  if (!expected || !submitted) return false;

  const a = Buffer.from(submitted, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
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
        ? "Demo account login failed. Confirm the Demo Staff SQL seed has been executed in Supabase."
        : error?.message || "Invalid email or password.",
    };
  }

  const { data: profile, error: profileErr } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileErr) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error:
        profileErr.code === "42501"
          ? "Supabase table permissions missing on public.profiles (42501). Run the GRANT SQL snippet in Supabase SQL Editor."
          : `Unable to load staff profile: ${profileErr.message}`,
    };
  }

  if (!profile) {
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

export async function verifyDemoPasscodeAction(
  passcode: string
): Promise<{ ok: boolean; error?: string }> {
  if (!isDemoAccessEnabled()) {
    return {
      ok: false,
      error: "Presentation Demo Access is disabled in this environment.",
    };
  }

  if (!process.env.DEMO_STAFF_PASSWORD) {
    return {
      ok: false,
      error: "DEMO_STAFF_PASSWORD is not configured on the server.",
    };
  }

  if (!isPasscodeValid(passcode.trim())) {
    return { ok: false, error: "Invalid Staff Access Passcode." };
  }

  return { ok: true };
}

export async function signInDemoRoleAction(
  role: StaffRole,
  passcode: string
): Promise<SignInResult> {
  if (!isDemoAccessEnabled()) {
    return {
      ok: false,
      error: "Presentation Demo Access is disabled in this environment.",
    };
  }

  const expectedPassword = process.env.DEMO_STAFF_PASSWORD;
  if (!expectedPassword || !isPasscodeValid(passcode.trim())) {
    return {
      ok: false,
      error: "Unauthorized: valid Staff Access Passcode required.",
    };
  }

  const email = DEMO_ROLE_EMAILS[role];
  if (!email) {
    return { ok: false, error: "Unknown staff role." };
  }

  return signInStaffAction(email, expectedPassword);
}

export async function signOutStaffAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
