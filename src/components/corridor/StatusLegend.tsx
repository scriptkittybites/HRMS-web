"use client";

import type { DisplayStatus } from "@/types/database";

const STATUS_ITEMS: {
  key: DisplayStatus;
  label: string;
  colorVar: string;
}[] = [
  { key: "available", label: "Available", colorVar: "var(--status-available)" },
  { key: "occupied", label: "Occupied", colorVar: "var(--status-occupied)" },
  {
    key: "maintenance",
    label: "Maintenance",
    colorVar: "var(--status-maintenance)",
  },
  { key: "inactive", label: "Inactive", colorVar: "var(--status-inactive)" },
];

export function StatusLegend({ isLive }: { isLive: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted">
      {STATUS_ITEMS.map((item) => (
        <div key={item.key} className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0"
            style={{
              backgroundColor: item.colorVar,
              boxShadow: `0 0 10px ${item.colorVar}`,
            }}
          />
          <span className="font-mono text-xs uppercase tracking-[0.16em]">
            {item.label}
          </span>
        </div>
      ))}
      <div className="flex items-center gap-2 pl-3 border-l border-border">
        <span
          className="h-2 w-2 rounded-full animate-pulse"
          style={{
            backgroundColor: isLive
              ? "var(--status-available)"
              : "var(--status-inactive)",
          }}
        />
        <span className="font-mono text-xs uppercase tracking-[0.18em] text-ink">
          {isLive ? "Live Sync" : "Connecting"}
        </span>
      </div>
    </div>
  );
}
