import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getCurrentStaffProfile } from "@/lib/auth";

async function AuthenticatedShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId, profile } = await getCurrentStaffProfile();

  if (!userId || !profile || !profile.is_active) {
    redirect("/login");
  }

  return <DashboardShell profile={profile}>{children}</DashboardShell>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-canvas flex items-center justify-center font-mono text-xs uppercase tracking-[0.26em] text-muted">
          Verifying Staff Clearance...
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
