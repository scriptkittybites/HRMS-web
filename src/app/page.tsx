import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { fetchCorridorAvailability } from "@/app/actions/booking";
import { CorridorScene } from "@/components/corridor/CorridorScene";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

function formatISODate(date: Date): string {
  return date.toISOString().split("T")[0];
}

async function CorridorLoader() {
  await connection();
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const checkIn = formatISODate(today);
  const checkOut = formatISODate(tomorrow);

  const { data: initialRooms, error } = await fetchCorridorAvailability(
    checkIn,
    checkOut
  );

  return (
    <CorridorScene
      initialRooms={initialRooms}
      initialCheckIn={checkIn}
      initialCheckOut={checkOut}
      initialError={error}
    />
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      {/* Minimalist Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-canvas/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="font-serif text-2xl font-semibold tracking-tight text-ink">
              The Aurelia
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-gold">
              Dhaka
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="px-4 py-2 rounded-lg border border-border bg-surface hover:bg-elevated text-xs font-medium text-ink transition-colors"
            >
              Staff Portal
            </Link>
          </div>
        </div>
      </header>

      {/* Editorial Hero + Interactive 3D Corridor */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10">
        <section className="text-center max-w-2xl mx-auto space-y-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-gold">
            Architectural Hospitality · Live Availability
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl font-medium tracking-tight text-ink leading-[1.08]">
            Step Inside Your Private Sanctuary
          </h1>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            Explore our three residential wings in real time. Select your
            dates, open any suite door along the corridor, and reserve directly
            in BDT with transparent 15% VAT.
          </p>
        </section>

        <Suspense
          fallback={
            <div className="h-[520px] rounded-3xl border border-border bg-elevated/40 animate-pulse flex items-center justify-center text-xs font-mono uppercase tracking-widest text-muted">
              Illuminating Hotel Corridor...
            </div>
          }
        >
          <CorridorLoader />
        </Suspense>
      </main>

      <footer className="border-t border-border py-6 px-4 sm:px-8 text-center text-xs text-muted">
        <span className="font-serif text-sm text-ink">The Aurelia Dhaka</span>{" "}
        · Luxury Hotel Management &amp; Reservation System · All rates in BDT
        (৳)
      </footer>
    </div>
  );
}
