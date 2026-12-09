"use client";

import Link from "next/link";
import { DaffodilCrest } from "@/components/ui/DaffodilCrest";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-canvas text-ink flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full rounded-3xl border border-border bg-surface p-8 text-center space-y-5 shadow-2xl">
        <DaffodilCrest className="w-10 h-10 text-gold mx-auto" />
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-gold">
            THE DAFFODIL
          </p>
          <h1 className="font-serif text-3xl font-semibold text-ink">
            Temporary Interruption
          </h1>
          <p className="text-sm text-muted">
            {error.message || "We encountered an unexpected concierge error."}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="px-5 py-2.5 rounded-full text-xs font-mono font-semibold uppercase tracking-[0.18em] cursor-pointer"
            style={{
              background: "var(--brass-metallic)",
              color: "var(--accent-ink)",
            }}
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-full border border-border hover:border-gold/50 text-xs font-mono uppercase tracking-[0.18em] text-ink"
          >
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
