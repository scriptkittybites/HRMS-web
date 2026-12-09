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
  signInDemoRoleAction,
  signInStaffAction,
  signOutStaffAction,
  verifyDemoPasscodeAction,
} from "@/app/actions/auth";
import { DaffodilCrest } from "@/components/ui/DaffodilCrest";
import type { Profile, StaffRole } from "@/types/database";

const DEMO_ROLES: {
  role: StaffRole;
  title: string;
  name: string;
  scope: string;
  icon: typeof ShieldCheck;
}[] = [
  {
    role: "admin",
    title: "Admin",
    name: "Amina Vance",
    scope: "Suites, Staff & Data Backups",
    icon: ShieldCheck,
  },
  {
    role: "manager",
    title: "Manager",
    name: "Rafiq Chowdhury",
    scope: "BDT Tariffs, Discounts & Maintenance",
    icon: SlidersHorizontal,
  },
  {
    role: "receptionist",
    title: "Receptionist",
    name: "Nadia Islam",
    scope: "Check-In/Out & 15% VAT Invoices",
    icon: ConciergeBell,
  },
  {
    role: "auditor",
    title: "Auditor",
    name: "Tariq Mahmud",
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

const DEMO_ACCESS_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_DEMO_ACCESS === "true";

interface LoginClientProps {
  currentProfile: Profile | null;
}

export function LoginClient({ currentProfile }: LoginClientProps) {
  const router = useRouter();
  const passcodeInputRef = useRef<HTMLInputElement | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Passcode-gated Demo Showcase state
  const [passcode, setPasscode] = useState("");
  const [demoUnlocked, setDemoUnlocked] = useState(false);
  const [verifyingPasscode, setVerifyingPasscode] = useState(false);
  const [demoError, setDemoError] = useState<string | null>(null);
  const [activeDemoRole, setActiveDemoRole] = useState<StaffRole | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await signInStaffAction(email, password);
    if (!res.ok || !res.redirectTo) {
      setLoading(false);
      setError(res.error ?? "Authentication failed.");
      return;
    }

    router.push(res.redirectTo);
    router.refresh();
  }

  async function handleUnlockDemo(e: React.FormEvent) {
    e.preventDefault();
    setVerifyingPasscode(true);
    setDemoError(null);

    const res = await verifyDemoPasscodeAction(passcode);
    setVerifyingPasscode(false);

    if (!res.ok) {
      setDemoUnlocked(false);
      setDemoError(res.error ?? "Invalid Staff Access Passcode.");
      return;
    }

    setDemoUnlocked(true);
  }

  function handleLockDemo() {
    setDemoUnlocked(false);
    setPasscode("");
    setDemoError(null);
  }

  async function handleDemoEnter(role: StaffRole) {
    if (!demoUnlocked) {
      passcodeInputRef.current?.focus();
      setDemoError("Enter the Staff Access Passcode above to unlock demo roles.");
      return;
    }

    setLoading(true);
    setActiveDemoRole(role);
    setDemoError(null);

    const res = await signInDemoRoleAction(role, passcode);
    if (!res.ok || !res.redirectTo) {
      setLoading(false);
      setActiveDemoRole(null);
      setDemoError(res.error ?? "Demo sign-in failed.");
      return;
    }

    router.push(res.redirectTo);
    router.refresh();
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
            <span>Server-validated passcode protection for live demos</span>
          </div>
        </div>
      </div>

      {/* Right Sign-In & Passcode-Gated Demo Showcase Column */}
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

        {/* Standard Staff Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-gold">
              Staff Sign-In
            </p>
            <h1 className="font-serif text-3xl font-semibold text-ink">
              Enter Operations Suite
            </h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="staff-email"
                className="block font-mono text-xs uppercase tracking-[0.18em] text-muted mb-1.5"
              >
                Staff Email
              </label>
              <input
                id="staff-email"
                type="email"
                required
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
                Password
              </label>
              <input
                id="staff-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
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
                : "Sign In with Credentials"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Passcode-Gated Presentation Showcase Panel */}
        {DEMO_ACCESS_ENABLED && (
          <div className="pt-6 border-t border-border space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-gold font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Presentation Showcase · Demo Clearance</span>
              </span>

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
                    <span>Unlocked</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3" />
                    <span>Passcode Locked</span>
                  </>
                )}
              </span>
            </div>

            {/* Staff Access Passcode Gate Bar */}
            {demoUnlocked ? (
              <div className="rounded-2xl border border-emerald-500/35 bg-elevated/55 px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-ink">
                  <CheckCircle2
                    className="w-4 h-4 shrink-0"
                    style={{ color: "var(--status-available)" }}
                  />
                  <span>
                    Clearance verified — select any role below to enter
                    instantly.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLockDemo}
                  className="px-3 py-1 rounded-full border border-border hover:border-gold/50 font-mono text-[11px] uppercase tracking-wider text-muted hover:text-ink cursor-pointer shrink-0"
                >
                  Lock
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleUnlockDemo}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
              >
                <div className="relative flex-1">
                  <KeyRound className="w-4 h-4 text-gold absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    ref={passcodeInputRef}
                    type="password"
                    required
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value);
                      if (demoError) setDemoError(null);
                    }}
                    placeholder="Enter Staff Access Passcode..."
                    aria-label="Staff Access Passcode"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-gold transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  disabled={verifyingPasscode}
                  className="px-5 py-2.5 rounded-xl text-xs font-mono font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer shrink-0 shadow-md"
                  style={{
                    background: "var(--brass-metallic)",
                    color: "var(--accent-ink)",
                  }}
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>{verifyingPasscode ? "Checking..." : "Unlock Roles"}</span>
                </button>
              </form>
            )}

            {demoError && (
              <p
                role="alert"
                className="text-xs font-medium px-3.5 py-2.5 rounded-xl border border-border bg-elevated"
                style={{ color: "var(--status-occupied)" }}
              >
                {demoError}
              </p>
            )}

            {/* 4 Visible Demo Role Cards (Executive Locked vs. Illuminated Unlocked State) */}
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
                        ? "border-gold/40 bg-canvas/70 hover:border-gold hover:bg-elevated/80 cursor-pointer shadow-sm"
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

                    <p className="text-xs text-muted">{account.scope}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
