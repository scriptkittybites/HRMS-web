"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  ConciergeBell,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Unlock,
  Zap,
} from "lucide-react";
import {
  enterOperationsSuiteAction,
  lockDemoClearanceAction,
  signInDemoRoleAction,
  signOutStaffAction,
} from "@/app/actions/auth";
import { DaffodilCrest } from "@/components/ui/DaffodilCrest";
import type { Profile, StaffRole } from "@/types/database";

const DEMO_ROLES: {
  role: StaffRole;
  title: string;
  name: string;
  email: string;
  scope: string;
  icon: typeof ShieldCheck;
}[] = [
  {
    role: "admin",
    title: "Admin",
    name: "Amina Vance",
    email: "admin@daffodil.hotel",
    scope: "Suites, Staff & Data Backups",
    icon: ShieldCheck,
  },
  {
    role: "manager",
    title: "Manager",
    name: "Rafiq Chowdhury",
    email: "manager@daffodil.hotel",
    scope: "BDT Tariffs, Discounts & Maintenance",
    icon: SlidersHorizontal,
  },
  {
    role: "receptionist",
    title: "Receptionist",
    name: "Nadia Islam",
    email: "reception@daffodil.hotel",
    scope: "Check-In/Out & 15% VAT Invoices",
    icon: ConciergeBell,
  },
  {
    role: "auditor",
    title: "Auditor",
    name: "Tariq Mahmud",
    email: "auditor@daffodil.hotel",
    scope: "BDT Revenue Analytics & Audit Log",
    icon: BarChart3,
  },
];

const ROLE_DEST: Record<StaffRole, string> = {
  admin: "/admin",
  manager: "/manager",
  receptionist: "/reception",
  auditor: "/auditor",
};

interface LoginClientProps {
  currentProfile: Profile | null;
  initialDemoUnlocked: boolean;
}

export function LoginClient({
  currentProfile,
  initialDemoUnlocked,
}: LoginClientProps) {
  const router = useRouter();
  const passwordInputRef = useRef<HTMLInputElement | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [demoUnlocked, setDemoUnlocked] = useState(initialDemoUnlocked);
  const [loading, setLoading] = useState(false);
  const [activeDemoRole, setActiveDemoRole] = useState<StaffRole | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);

    const res = await enterOperationsSuiteAction(email, password);
    setLoading(false);

    if (!res.ok) {
      setError(res.error ?? "Authentication failed.");
      return;
    }

    if (res.mode === "demo_unlocked") {
      setDemoUnlocked(true);
      setPassword("");
      setNotice(
        "Master Staff Passcode verified. All 4 Demo Staff Roles are now unlocked below."
      );
      return;
    }

    if (res.redirectTo) {
      router.push(res.redirectTo);
      router.refresh();
    }
  }

  async function handleDemoEnter(role: StaffRole) {
    if (!demoUnlocked) {
      setError(
        "Demo roles are locked. Enter the Master Staff Passcode in Enter Operations Suite above to unlock."
      );
      passwordInputRef.current?.focus();
      return;
    }

    setLoading(true);
    setActiveDemoRole(role);
    setError(null);

    const res = await signInDemoRoleAction(role);
    if (!res.ok || !res.redirectTo) {
      setLoading(false);
      setActiveDemoRole(null);
      setError(res.error ?? "Unable to sign in to demo role.");
      return;
    }

    router.push(res.redirectTo);
    router.refresh();
  }

  async function handleLockDemo() {
    await lockDemoClearanceAction();
    setDemoUnlocked(false);
    setNotice(null);
    setError(null);
  }

  return (
    <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 rounded-[2.25rem] border border-border overflow-hidden shadow-2xl bg-surface">
      {/* Left Architectural Brand Column */}
      <div
        className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-between gap-10 border-b lg:border-b-0 lg:border-r border-border relative overflow-hidden"
        style={{ background: "var(--corridor-wall)" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-56"
          style={{ background: "var(--corridor-ceiling)" }}
        />

        <div className="relative z-10 space-y-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-muted hover:text-gold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to 3D Corridor</span>
          </Link>

          <div className="pt-4 space-y-4">
            <DaffodilCrest className="w-11 h-11 text-gold" />
            <div>
              <p className="font-serif text-4xl font-bold tracking-[0.2em] uppercase text-ink">
                THE DAFFODIL
              </p>
              <p className="mt-1.5 font-mono text-xs uppercase tracking-[0.26em] text-gold">
                Staff Operations &amp; Clearance
              </p>
            </div>
            <p className="text-sm text-muted leading-relaxed">
              Role-isolated operations portal backed by Supabase Auth,
              PostgreSQL Row Level Security, and immutable BDT financial audit
              logging.
            </p>
          </div>
        </div>

        <div className="relative z-10 space-y-3 pt-6 border-t border-border/80">
          <div className="flex items-center gap-3 text-xs text-muted">
            <Lock className="w-4 h-4 text-gold shrink-0" />
            <span>Strict server-side role guards on all 4 workspaces</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted">
            <Building2 className="w-4 h-4 text-gold shrink-0" />
            <span>Live Realtime sync with public 3D hotel corridor</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted">
            <KeyRound className="w-4 h-4 text-gold shrink-0" />
            <span>HttpOnly server-signed clearance for demo presentations</span>
          </div>
        </div>
      </div>

      {/* Right Unified Sign-In & Passcode-Gated Demo Showcase Column */}
      <div className="lg:col-span-7 p-8 sm:p-12 space-y-8 bg-surface">
        {currentProfile && (
          <div className="rounded-2xl border border-gold/45 bg-elevated/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                Active Session · {currentProfile.role}
              </p>
              <p className="text-sm font-medium text-ink mt-0.5">
                Signed in as {currentProfile.full_name} ({currentProfile.email})
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                href={ROLE_DEST[currentProfile.role]}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-mono font-semibold uppercase tracking-[0.16em]"
                style={{
                  background: "var(--brass-metallic)",
                  color: "var(--accent-ink)",
                }}
              >
                <span>Enter</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <form action={signOutStaffAction}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-border hover:border-gold/50 text-xs font-mono uppercase tracking-[0.16em] text-muted hover:text-ink cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Unified "Enter Operations Suite" Form (Standard Login OR Master Passcode Unlock) */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-gold">
              Staff Sign-In &amp; Clearance Gate
            </p>
            <h1 className="font-serif text-3xl font-semibold text-ink">
              Enter Operations Suite
            </h1>
            <p className="text-xs text-muted">
              Sign in with staff email &amp; password, or enter the Master Staff
              Passcode alone to unlock the 4 presentation roles below.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="staff-email"
                className="block font-mono text-xs uppercase tracking-[0.18em] text-muted mb-1.5"
              >
                Staff Email{" "}
                <span className="text-muted/70 normal-case">(optional for unlock)</span>
              </label>
              <input
                id="staff-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@daffodil.hotel"
                className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="staff-password"
                className="block font-mono text-xs uppercase tracking-[0.18em] text-muted mb-1.5"
              >
                Password / Master Passcode
              </label>
              <input
                ref={passwordInputRef}
                id="staff-password"
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter password or master passcode"
                className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold transition-colors"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl border border-border bg-elevated text-xs font-medium leading-relaxed"
              style={{ color: "var(--status-occupied)" }}
            >
              {error}
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="p-3.5 rounded-xl border border-emerald-500/35 bg-elevated/60 text-xs font-medium flex items-center gap-2.5 text-ink"
            >
              <CheckCircle2
                className="w-4 h-4 shrink-0"
                style={{ color: "var(--status-available)" }}
              />
              <span>{notice}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 rounded-full text-xs font-mono font-semibold uppercase tracking-[0.22em] flex items-center justify-center gap-2 transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer shadow-lg"
            style={{
              background: "var(--brass-metallic)",
              color: "var(--accent-ink)",
            }}
          >
            <span>
              {loading && !activeDemoRole
                ? "Verifying Clearance..."
                : email.trim()
                ? "Enter Operations Suite"
                : "Verify Master Passcode & Unlock Roles"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* 4 Demo Staff Role Cards (Locked by Default, Unlocked by Server-Signed Clearance) */}
        <div className="pt-6 border-t border-border space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-gold font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Demo Staff Profiles (4 Roles)</span>
            </span>

            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[10px] uppercase tracking-[0.18em] ${
                  demoUnlocked
                    ? "border-emerald-500/45 bg-emerald-500/10 text-emerald-400"
                    : "border-gold/35 bg-elevated text-gold"
                }`}
              >
                {demoUnlocked ? (
                  <>
                    <Unlock className="w-3 h-3" />
                    <span>Clearance Active</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3" />
                    <span>Locked</span>
                  </>
                )}
              </span>

              {demoUnlocked && (
                <button
                  type="button"
                  onClick={() => void handleLockDemo()}
                  className="px-2.5 py-1 rounded-full border border-border hover:border-gold/50 font-mono text-[10px] uppercase tracking-wider text-muted hover:text-ink cursor-pointer"
                >
                  Lock
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DEMO_ROLES.map((account) => {
              const Icon = account.icon;
              const isBusy = activeDemoRole === account.role;

              return (
                <button
                  key={account.role}
                  type="button"
                  disabled={loading}
                  onClick={() => void handleDemoEnter(account.role)}
                  className={`rounded-2xl border p-4 text-left transition-all space-y-2.5 group ${
                    demoUnlocked
                      ? "border-gold/45 bg-canvas/75 hover:border-gold hover:bg-elevated/80 cursor-pointer shadow-sm"
                      : "border-border/70 bg-canvas/35 opacity-60 hover:opacity-80 cursor-not-allowed"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                          demoUnlocked
                            ? "border-gold/40 bg-surface text-gold"
                            : "border-border bg-surface/60 text-muted"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-serif text-xl font-semibold text-ink leading-none">
                          {account.title}
                        </p>
                        <p className="font-mono text-xs text-muted mt-1">
                          {account.name}
                        </p>
                      </div>
                    </div>

                    {demoUnlocked ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-gold/55 bg-gold/15 text-[11px] font-mono uppercase tracking-wider text-gold group-hover:bg-gold/25">
                        <Zap className="w-3 h-3" />
                        <span>{isBusy ? "..." : "Enter"}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-border bg-elevated/60 text-[10px] font-mono uppercase tracking-wider text-muted">
                        <Lock className="w-3 h-3" />
                        <span>Locked</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-0.5">
                    <p className="font-mono text-[11px] text-gold/85">
                      {account.email}
                    </p>
                    <p className="text-xs text-muted">{account.scope}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
