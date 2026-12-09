"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  ConciergeBell,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  Zap,
} from "lucide-react";
import { signInStaffAction, signOutStaffAction } from "@/app/actions/auth";
import { DaffodilCrest } from "@/components/ui/DaffodilCrest";
import type { Profile, StaffRole } from "@/types/database";

const DEMO_ACCOUNTS: {
  role: StaffRole;
  title: string;
  name: string;
  email: string;
  scope: string;
  homePath: string;
  icon: typeof ShieldCheck;
}[] = [
  {
    role: "admin",
    title: "Admin",
    name: "Amina Vance",
    email: "admin@daffodil.hotel",
    scope: "Suites, Staff & Data Backups",
    homePath: "/admin",
    icon: ShieldCheck,
  },
  {
    role: "manager",
    title: "Manager",
    name: "Rafiq Chowdhury",
    email: "manager@daffodil.hotel",
    scope: "BDT Tariffs, Discounts & Maintenance",
    homePath: "/manager",
    icon: SlidersHorizontal,
  },
  {
    role: "receptionist",
    title: "Receptionist",
    name: "Nadia Islam",
    email: "reception@daffodil.hotel",
    scope: "Check-In/Out & 15% VAT Invoices",
    homePath: "/reception",
    icon: ConciergeBell,
  },
  {
    role: "auditor",
    title: "Auditor",
    name: "Tariq Mahmud",
    email: "auditor@daffodil.hotel",
    scope: "BDT Revenue Analytics & Audit Log",
    homePath: "/auditor",
    icon: BarChart3,
  },
];

const DEMO_PASSWORD = String.fromCharCode(
  68, 97, 102, 102, 111, 100, 105, 108, 64, 50, 48, 50, 54
);

const ROLE_DEST: Record<StaffRole, string> = {
  admin: "/admin",
  manager: "/manager",
  receptionist: "/reception",
  auditor: "/auditor",
};

interface LoginClientProps {
  currentProfile: Profile | null;
}

export function LoginClient({ currentProfile }: LoginClientProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedDemo, setSelectedDemo] = useState<StaffRole | null>(null);
  const [loading, setLoading] = useState(false);
  const [instantRole, setInstantRole] = useState<StaffRole | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function executeSignIn(targetEmail: string, targetPassword: string) {
    setLoading(true);
    setError(null);

    const res = await signInStaffAction(targetEmail, targetPassword);
    if (!res.ok || !res.redirectTo) {
      setLoading(false);
      setInstantRole(null);
      setError(res.error ?? "Authentication failed.");
      return;
    }

    router.push(res.redirectTo);
    router.refresh();
  }

  function handleQuickFill(account: (typeof DEMO_ACCOUNTS)[number]) {
    setSelectedDemo(account.role);
    setEmail(account.email);
    setPassword(DEMO_PASSWORD);
    setError(null);
  }

  async function handleInstantSignIn(account: (typeof DEMO_ACCOUNTS)[number]) {
    setSelectedDemo(account.role);
    setEmail(account.email);
    setPassword(DEMO_PASSWORD);
    setInstantRole(account.role);
    await executeSignIn(account.email, DEMO_PASSWORD);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await executeSignIn(email, password);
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
            <span>Isolated demo staff accounts for live presentations</span>
          </div>
        </div>
      </div>

      {/* Right Interactive Sign-In & Demo Quick-Fill Column */}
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

        {/* Demo Role Quick-Fill Grid */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-gold font-medium">
              Demo Role Quick-Fill (Live Presentation)
            </span>
            <span className="font-mono text-xs text-muted">4 Staff Roles</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DEMO_ACCOUNTS.map((account) => {
              const Icon = account.icon;
              const isSelected = selectedDemo === account.role;
              const isInstantLoading = instantRole === account.role;

              return (
                <div
                  key={account.role}
                  onClick={() => handleQuickFill(account)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleQuickFill(account);
                    }
                  }}
                  className={`rounded-2xl border p-4 text-left transition-all cursor-pointer space-y-3 ${
                    isSelected
                      ? "border-gold bg-elevated shadow-md"
                      : "border-border bg-canvas/55 hover:border-gold/50 hover:bg-elevated/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl border border-gold/30 bg-surface flex items-center justify-center text-gold shrink-0">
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

                    <button
                      type="button"
                      disabled={loading}
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleInstantSignIn(account);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-gold/50 bg-gold/10 hover:bg-gold/20 text-[11px] font-mono uppercase tracking-wider text-gold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Zap className="w-3 h-3" />
                      <span>{isInstantLoading ? "..." : "Enter"}</span>
                    </button>
                  </div>

                  <p className="text-xs text-muted">{account.scope}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Standard Staff Credentials Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 pt-6 border-t border-border"
        >
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted">
            Staff Credentials
          </p>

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
                placeholder="role@daffodil.hotel"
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
              {loading
                ? "Verifying Clearance..."
                : "Sign In to Operations Suite"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
