"use client";

import { useSyncExternalStore } from "react";

let currentTick = 0;
const listeners = new Set<() => void>();
let timerId: ReturnType<typeof setInterval> | null = null;

function subscribeClock(callback: () => void) {
  listeners.add(callback);
  if (!timerId && typeof window !== "undefined") {
    currentTick = Date.now();
    timerId = setInterval(() => {
      currentTick = Date.now();
      listeners.forEach((fn) => fn());
    }, 1000);
  }
  return () => {
    listeners.delete(callback);
    if (listeners.size === 0 && timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  };
}

function getClientSnapshot(): number {
  if (currentTick === 0) {
    currentTick = Date.now();
  }
  return currentTick;
}

function getServerSnapshot(): number | null {
  return null;
}

function formatDhakaParts(timestamp: number) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const parts = formatter.formatToParts(new Date(timestamp));
  const hour = parts.find((p) => p.type === "hour")?.value ?? "12";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  const dayPeriod = parts.find((p) => p.type === "dayPeriod")?.value ?? "PM";

  return { hour, minute, dayPeriod };
}

export function DhakaClock() {
  const timestamp = useSyncExternalStore(
    subscribeClock,
    getClientSnapshot,
    getServerSnapshot
  );

  const timeParts = timestamp ? formatDhakaParts(timestamp) : null;

  return (
    <div className="justify-self-start flex items-center min-w-0">
      {/* Mobile compact monogram */}
      <div className="sm:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border/80 bg-surface/70">
        <span
          className="h-1.5 w-1.5 rounded-full bg-gold shrink-0"
          style={{ boxShadow: "0 0 8px var(--accent-gold)" }}
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
          DAC
        </span>
      </div>

      {/* Desktop & Tablet Horological Brass Pill */}
      <div className="hidden sm:inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-border/85 bg-surface/70 backdrop-blur-md shadow-sm">
        <span
          className="h-1.5 w-1.5 rounded-full bg-gold shrink-0"
          style={{ boxShadow: "0 0 10px var(--accent-gold)" }}
        />
        <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em] text-muted tabular-nums whitespace-nowrap">
          <span className="text-gold/90 font-medium">DHAKA</span>
          <span className="text-border">·</span>
          {timeParts ? (
            <span className="text-ink font-medium">
              {timeParts.hour}
              <span className="animate-pulse text-gold mx-[1px]">:</span>
              {timeParts.minute}{" "}
              <span className="text-[11px] text-muted">
                {timeParts.dayPeriod}
              </span>
            </span>
          ) : (
            <span className="text-muted/70">--:-- --</span>
          )}
        </span>
      </div>
    </div>
  );
}
