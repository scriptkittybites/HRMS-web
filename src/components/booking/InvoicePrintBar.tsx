"use client";

import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";

export function InvoicePrintBar() {
  return (
    <div className="print:hidden max-w-4xl w-full mx-auto flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-surface hover:border-gold/60 text-xs font-mono uppercase tracking-[0.16em] text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-gold" />
          <span>Corridor</span>
        </Link>
        <button
          type="button"
          onClick={() => window.history.back()}
          className="px-4 py-2 rounded-full border border-border hover:border-gold/50 text-xs font-mono uppercase tracking-[0.16em] text-muted hover:text-ink transition-colors cursor-pointer"
        >
          Back
        </button>
      </div>

      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-mono font-semibold uppercase tracking-[0.18em] transition-all hover:brightness-110 cursor-pointer shadow-lg"
        style={{
          background: "var(--brass-metallic)",
          color: "var(--accent-ink)",
        }}
      >
        <Printer className="w-4 h-4" />
        <span>Print / Save PDF Invoice</span>
      </button>
    </div>
  );
}
