import { Suspense } from "react";
import { hasValidDemoClearance } from "@/app/actions/auth";
import { LoginClient } from "@/components/dashboard/LoginClient";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { getCurrentStaffProfile } from "@/lib/auth";

async function LoginLoader() {
  const [{ profile }, demoUnlocked] = await Promise.all([
    getCurrentStaffProfile(),
    hasValidDemoClearance(),
  ]);

  return (
    <LoginClient
      currentProfile={profile}
      initialDemoUnlocked={demoUnlocked}
    />
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 pt-6 flex items-center justify-end gap-2.5">
        <SoundToggle />
        <ThemeToggle />
      </div>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-10">
        <Suspense
          fallback={
            <div className="w-full max-w-6xl h-[560px] rounded-[2.25rem] border border-border bg-surface/60 animate-pulse flex items-center justify-center font-mono text-xs uppercase tracking-[0.24em] text-muted">
              Preparing Staff Clearance Portal...
            </div>
          }
        >
          <LoginLoader />
        </Suspense>
      </main>
    </div>
  );
}
