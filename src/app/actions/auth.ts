"use server";

import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ROLE_HOME_PATH } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { StaffRole } from "@/types/database";

export interface OperationsEntryResult {
  ok: boolean;
  mode?: "signed_in" | "demo_unlocked";
  redirectTo?: string;
  role?: StaffRole;
  error?: string;
}

const DEMO_CLEARANCE_COOKIE = "daffodil_demo_clearance";
const DEMO_CLEARANCE_PAYLOAD = "daffodil-demo-clearance-v1";

const DEMO_ROLE_EMAILS: Record<StaffRole, string> = {
  admin: "admin@daffodil.hotel",
  manager: "manager@daffodil.hotel",
  receptionist: "reception@daffodil.hotel",
  auditor: "auditor@daffodil.hotel",
};

function safeEqual(aStr: string, bStr: string): boolean {
  if (!aStr || !bStr) return false;
  const a = Buffer.from(aStr, "utf8");
  const b = Buffer.from(bStr, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function getExpectedDemoPassword(): string | null {
  const pwd = process.env.DEMO_STAFF_PASSWORD?.trim();
  return pwd && pwd.length > 0 ? pwd : null;
}

function signDemoToken(secret: string): string {
  return createHmac("sha256", secret)
    .update(DEMO_CLEARANCE_PAYLOAD)
    .digest("hex");
}

async function setDemoClearanceCookie(secret: string) {
  const cookieStore = await cookies();
  cookieStore.set(DEMO_CLEARANCE_COOKIE, signDemoToken(secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 2, // 2 hours for live presentation session
  });
}

export async function hasValidDemoClearance(): Promise<boolean> {
  const secret = getExpectedDemoPassword();
  if (!secret) return false;
  const cookieStore = await cookies();
  const token = cookieStore.get(DEMO_CLEARANCE_COOKIE)?.value;
  if (!token) return false;
  return safeEqual(token, signDemoToken(secret));
}

export async function signInStaffAction(
  email: string,
  password: string
): Promise<OperationsEntryResult> {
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
    mode: "signed_in",
    role,
    redirectTo: ROLE_HOME_PATH[role],
  };
}

/**
 * Unified "Enter Operations Suite" action:
 * - If email is blank: validates the master staff passcode against DEMO_STAFF_PASSWORD
 *   and sets an HttpOnly signed clearance cookie to unlock the 4 demo roles.
 * - If email is provided: performs standard Supabase staff email/password login
 *   (and also unlocks demo switcher if the master passcode was used).
 */
export async function enterOperationsSuiteAction(
  email: string,
  password: string
): Promise<OperationsEntryResult> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanPassword = password.trim();

  if (!cleanPassword) {
    return {
      ok: false,
      error: "Enter your staff password or the Master Staff Passcode.",
    };
  }

  const expectedDemo = getExpectedDemoPassword();

  // Case 1: Master Staff Passcode unlock (no email provided)
  if (!cleanEmail) {
    if (!expectedDemo) {
      return {
        ok: false,
        error:
          "DEMO_STAFF_PASSWORD is not configured on the server. Add it in .env.local / Vercel.",
      };
    }

    if (!safeEqual(cleanPassword, expectedDemo)) {
      return {
        ok: false,
        error:
          "Invalid Master Staff Passcode. Provide a valid staff email & password or the master passcode.",
      };
    }

    await setDemoClearanceCookie(expectedDemo);
    return { ok: true, mode: "demo_unlocked" };
  }

  // Case 2: Standard Email + Password sign-in
  const res = await signInStaffAction(cleanEmail, cleanPassword);
  if (res.ok && expectedDemo && safeEqual(cleanPassword, expectedDemo)) {
    await setDemoClearanceCookie(expectedDemo);
  }
  return res;
}

export async function signInDemoRoleAction(
  role: StaffRole
): Promise<OperationsEntryResult> {
  const expectedDemo = getExpectedDemoPassword();
  const cleared = await hasValidDemoClearance();

  if (!expectedDemo || !cleared) {
    return {
      ok: false,
      error:
        "Demo roles are locked. Enter the Master Staff Passcode in Enter Operations Suite first.",
    };
  }

  const email = DEMO_ROLE_EMAILS[role];
  if (!email) {
    return { ok: false, error: "Unknown staff role." };
  }

  return signInStaffAction(email, expectedDemo);
}

export async function lockDemoClearanceAction(): Promise<{ ok: boolean }> {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_CLEARANCE_COOKIE);
  return { ok: true };
}

export async function signOutStaffAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
