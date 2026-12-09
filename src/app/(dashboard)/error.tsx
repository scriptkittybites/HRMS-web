"use client";

import Link from "next/link";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-3xl border border-border bg-surface p-8 text-center space-y-4 max-w-lg mx-auto my-12">
      <p className="font-mono text-xs uppercase tracking-[0.22em] text-gold">
        Operations Console Notice
      </p>
      <h2 className="font-serif text-3xl font-semibold text-ink">
        Unable to Load Workspace
      </h2>
      <p className="text-sm text-muted">
        {error.message || "Verify your Supabase connection and staff role."}
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={reset}
          className="px-5 py-2.5 rounded-full text-xs font-mono font-semibold uppercase tracking-[0.18em] cursor-pointer"
          style={{
            background: "var(--brass-metallic)",
            color: "var(--accent-ink)",
          }}
        >
          Retry
        </button>
        <Link
          href="/login"
          className="px-5 py-2.5 rounded-full border border-border hover:border-gold/50 text-xs font-mono uppercase tracking-[0.18em] text-ink"
        >
          Staff Login
        </Link>
      </div>
    </div>
  );
}
