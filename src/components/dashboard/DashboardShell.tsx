"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  BarChart3,
  ConciergeBell,
  Lock,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { signOutStaffAction } from "@/app/actions/auth";
import { DaffodilCrest } from "@/components/ui/DaffodilCrest";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { Profile, StaffRole } from "@/types/database";

const NAV_ITEMS: {
  href: string;
  label: string;
  subtitle: string;
  allowed: StaffRole[];
  icon: typeof ShieldCheck;
}[] = [
  {
    href: "/reception",
    label: "Front Desk",
    subtitle: "Check-In/Out & VAT",
    allowed: ["receptionist", "admin"],
    icon: ConciergeBell,
  },
  {
    href: "/manager",
    label: "Suite Control",
    subtitle: "Tariffs & Maintenance",
    allowed: ["manager", "admin"],
    icon: SlidersHorizontal,
  },
  {
    href: "/admin",
    label: "Command Center",
    subtitle: "Rooms, Staff & Export",
    allowed: ["admin"],
    icon: ShieldCheck,
  },
  {
    href: "/auditor",
    label: "Audit & Revenue",
    subtitle: "Analytics & Logs",
    allowed: ["auditor", "admin"],
    icon: BarChart3,
  },
];

interface DashboardShellProps {
  profile: Profile;
  children: React.ReactNode;
}

export function DashboardShell({ profile, children }: DashboardShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas text-ink">
      {/* Left Nocturne Architectural Sidebar */}
      <aside
        className="w-full lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-border flex flex-col justify-between p-5 sm:p-6 gap-6"
        style={{ background: "var(--corridor-wall)" }}
      >
        <div className="space-y-6">
          {/* Brand Crest */}
          <Link href="/" className="flex items-center gap-3 group">
            <DaffodilCrest className="w-8 h-8 text-gold shrink-0" />
            <div className="leading-none">
              <span className="block font-serif text-2xl font-bold tracking-[0.18em] uppercase text-ink group-hover:text-gold transition-colors">
                THE DAFFODIL
              </span>
              <span className="block mt-1 font-mono text-[10px] uppercase tracking-[0.24em] text-gold">
                Operations Suite
              </span>
            </div>
          </Link>

          {/* Verified Staff Identity Plaque */}
          <div className="rounded-2xl border border-gold/30 bg-surface/85 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-[0.2em]"
                style={{
                  background: "var(--brass-metallic)",
                  color: "var(--accent-ink)",
                }}
              >
                {profile.role}
              </span>
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: "var(--status-available)",
                  boxShadow: "0 0 8px var(--status-available)",
                }}
              />
            </div>
            <div>
              <p className="font-serif text-xl font-semibold text-ink leading-tight">
                {profile.full_name}
              </p>
              <p className="font-mono text-xs text-muted truncate mt-0.5">
                {profile.email}
              </p>
            </div>
          </div>

          {/* Role-Aware Navigation */}
          <nav aria-label="Staff Workspaces" className="space-y-1.5">
            <p className="px-2 pb-1 font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
              Workspaces
            </p>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const authorized = item.allowed.includes(profile.role);
              const active = pathname.startsWith(item.href);

              if (!authorized) {
                return (
                  <div
                    key={item.href}
                    title={`Requires ${item.allowed.join(" or ")} clearance`}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-transparent text-muted/50 select-none"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <div>
                        <span className="block text-sm font-medium leading-tight">
                          {item.label}
                        </span>
                        <span className="block font-mono text-[11px]">
                          Restricted
                        </span>
                      </div>
                    </div>
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border transition-colors ${
                    active
                      ? "border-gold/55 bg-surface text-ink shadow-sm"
                      : "border-transparent text-muted hover:text-ink hover:bg-surface/50"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? "text-gold" : "text-muted"
                    }`}
                  />
                  <div>
                    <span className="block text-sm font-medium leading-tight">
                      {item.label}
                    </span>
                    <span className="block font-mono text-[11px] text-muted">
                      {item.subtitle}
                    </span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="space-y-3 pt-4 border-t border-border">
          <Link
            href="/"
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-border hover:border-gold/55 bg-surface/70 text-xs font-mono uppercase tracking-[0.16em] text-ink transition-colors"
          >
            <span>Live 3D Corridor</span>
            <ArrowUpRight className="w-4 h-4 text-gold" />
          </Link>

          <Link
            href="/login"
            className="w-full flex items-center justify-center px-4 py-2 rounded-xl border border-border hover:border-gold/50 text-xs font-mono uppercase tracking-[0.16em] text-muted hover:text-ink transition-colors"
          >
            Switch Demo Role
          </Link>

          <form action={signOutStaffAction}>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border hover:border-gold/50 bg-canvas/50 text-xs font-mono uppercase tracking-[0.16em] text-muted hover:text-ink transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-gold" />
              <span>Sign Out</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Right Main Operations Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className="sticky top-0 z-30 h-16 px-5 sm:px-8 border-b border-border backdrop-blur-xl flex items-center justify-between gap-4"
          style={{ backgroundColor: "var(--bg-glass)" }}
        >
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-gold">
              THE DAFFODIL · Dhaka
            </span>
            <span className="text-muted hidden sm:inline">·</span>
            <span className="hidden sm:inline font-mono text-xs uppercase tracking-[0.18em] text-muted">
              All Figures in BDT (৳) · 15% VAT
            </span>
          </div>

          <div className="flex items-center gap-2">
            <SoundToggle />
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
