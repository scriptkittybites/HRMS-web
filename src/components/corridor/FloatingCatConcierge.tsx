"use client";

import { useState } from "react";
import { DaffodilCat } from "@/components/ui/DaffodilCat";

interface FloatingCatConciergeProps {
  onClick: () => void;
}

export function FloatingCatConcierge({ onClick }: FloatingCatConciergeProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Open THE DAFFODIL AI Concierge"
      className="fixed bottom-6 right-6 z-40 group flex items-center gap-3 pl-2.5 pr-4 py-2 rounded-full border border-gold/55 bg-surface/92 backdrop-blur-xl shadow-2xl hover:border-gold transition-all cursor-pointer"
    >
      <span className="relative flex items-center justify-center w-11 h-11 rounded-full border border-gold/40 bg-canvas text-gold shadow-inner">
        <DaffodilCat
          variant="badge"
          hovered={hovered}
          className="w-9 h-9 text-gold"
        />
      </span>
      <span className="hidden sm:flex flex-col text-left leading-tight">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
          Miso · AI
        </span>
        <span className="font-serif text-base font-semibold text-ink">
          Concierge
        </span>
      </span>
    </button>
  );
}
