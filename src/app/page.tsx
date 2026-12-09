import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { fetchCorridorAvailability } from "@/app/actions/booking";
import { CorridorScene } from "@/components/corridor/CorridorScene";
import { DaffodilCrest } from "@/components/ui/DaffodilCrest";
import { DhakaClock } from "@/components/ui/DhakaClock";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { WelcomeReveal } from "@/components/ui/WelcomeReveal";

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
    <div className="min-h-screen flex flex-col bg-canvas text-ink selection:bg-gold/25">
      <WelcomeReveal />

      {/* Strictly Symmetric 3-Column Glass Masthead (1fr auto 1fr) */}
      <header
        className="sticky top-0 z-40 border-b border-border backdrop-blur-xl"
        style={{ backgroundColor: "var(--bg-glass)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-10 h-22 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {/* Left Cell: Live Asia/Dhaka Clock */}
          <DhakaClock />

          {/* Center Cell: Dead-Center Commanding THE DAFFODIL Emblem */}
          <Link
            href="/"
            className="justify-self-center flex flex-col items-center text-center leading-none group"
          >
            <span className="font-serif text-2xl sm:text-4xl font-bold tracking-[0.22em] pl-[0.22em] uppercase text-ink group-hover:text-gold transition-colors">
              THE DAFFODIL
            </span>
            <span className="mt-1.5 font-mono text-[10px] sm:text-xs uppercase tracking-[0.28em] pl-[0.28em] text-gold font-medium">
              Grand Hotel &amp; Residences
            </span>
          </Link>

          {/* Right Cell */}
          <div className="justify-self-end flex items-center gap-2">
            <SoundToggle />
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden sm:inline-flex px-4 py-2 rounded-full border border-border hover:border-gold/60 bg-surface/85 text-xs font-mono uppercase tracking-[0.16em] text-ink transition-colors"
            >
              Staff Portal
            </Link>
          </div>
        </div>
      </header>

      {/* Commanding Nocturne Spotlight Hero + Grand Multi-Wing Corridor */}
      <main className="relative flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 pt-12 pb-20 sm:pt-16 sm:pb-28 space-y-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[440px]"
          style={{ background: "var(--hero-spotlight)" }}
        />

        <section className="relative z-10 text-center max-w-4xl mx-auto space-y-6">
          {/* Sculpted Brass Crest Divider */}
          <div className="flex items-center justify-center gap-4">
            <span className="h-px w-14 sm:w-24 bg-gold/45" />
            <DaffodilCrest className="w-9 h-9 text-gold shrink-0" />
            <span className="h-px w-14 sm:w-24 bg-gold/45" />
          </div>

          <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.32em] pl-[0.32em] text-gold font-semibold">
            THE DAFFODIL · Diplomatic Enclave, Dhaka
          </p>

          <h1 className="font-serif text-5xl sm:text-7xl lg:text-[5.25rem] font-semibold tracking-tight text-ink leading-[1.03]">
            Where Quiet Architecture Meets{" "}
            <span className="italic font-medium text-gold">Living Light</span>
          </h1>

          <p className="text-base sm:text-lg text-muted leading-relaxed max-w-2xl mx-auto">
            Explore three nocturnal residential wings in real time. Swing open
            any solid-walnut suite door, inspect its illuminated interior, and
            lock your stay in BDT with transparent 15% VAT.
          </p>
        </section>

        <Suspense
          fallback={
            <div className="h-[640px] rounded-[2.25rem] border border-border bg-surface/50 animate-pulse flex items-center justify-center font-mono text-xs uppercase tracking-[0.26em] text-muted">
              Illuminating THE DAFFODIL Grand Atrium...
            </div>
          }
        >
          <CorridorLoader />
        </Suspense>
      </main>

      {/* Monumental Brass-Crest Colophon Footer */}
      <footer className="border-t border-border bg-surface/65">
        <div className="max-w-7xl mx-auto px-5 sm:px-10 pt-14 pb-10 space-y-12">
          {/* Centered Emblem Crest Divider */}
          <div className="flex flex-col items-center text-center gap-3">
            <div className="flex items-center justify-center gap-4 w-full max-w-md">
              <span className="h-px flex-1 bg-gold/35" />
              <DaffodilCrest className="w-8 h-8 text-gold shrink-0" />
              <span className="h-px flex-1 bg-gold/35" />
            </div>
            <p className="font-serif text-3xl sm:text-4xl font-bold tracking-[0.22em] pl-[0.22em] uppercase text-ink">
              THE DAFFODIL
            </p>
            <p className="font-mono text-xs uppercase tracking-[0.26em] pl-[0.26em] text-gold">
              Grand Hotel &amp; Residences · Dhaka
            </p>
          </div>

          {/* 4-Column Architectural Directory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pt-8 border-t border-border">
            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-gold">
                Location &amp; Coordinates
              </p>
              <p className="text-sm text-muted leading-relaxed">
                Plot 42, Gulshan Avenue, Diplomatic Enclave, Dhaka 1212,
                Bangladesh.
              </p>
              <p className="font-mono text-xs text-ink">
                23.7925° N · 90.4078° E
              </p>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-gold">
                Residential Wings
              </p>
              <ul className="space-y-2 text-sm text-muted">
                <li>
                  <a href="#wing-1" className="hover:text-ink transition-colors">
                    Floor 01 — Atelier Single Wing
                  </a>
                </li>
                <li>
                  <a href="#wing-2" className="hover:text-ink transition-colors">
                    Floor 02 — Premier Double Wing
                  </a>
                </li>
                <li>
                  <a href="#wing-3" className="hover:text-ink transition-colors">
                    Floor 03 — The Daffodil Grand Suites
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-gold">
                The Experience
              </p>
              <ul className="space-y-2 text-sm text-muted">
                <li>
                  <a
                    href="#sanctuaries"
                    className="hover:text-ink transition-colors"
                  >
                    Architectural Lookbook
                  </a>
                </li>
                <li>
                  <a
                    href="#tariff-atelier"
                    className="hover:text-ink transition-colors"
                  >
                    BDT &amp; 15% VAT Estimator
                  </a>
                </li>
                <li>
                  <a
                    href="#daffodil-world"
                    className="hover:text-ink transition-colors"
                  >
                    Conservatory &amp; Thermal Bath
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-gold">
                Tariff &amp; Staff Operations
              </p>
              <p className="text-sm text-muted leading-relaxed">
                All stays are quoted and locked in Bangladeshi Taka (BDT ৳) with
                15% Government VAT.
              </p>
              <div className="pt-1">
                <Link
                  href="/login"
                  className="inline-flex items-center font-mono text-xs uppercase tracking-[0.18em] text-gold hover:underline underline-offset-4"
                >
                  Staff Operations Portal →
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border py-5 px-5 sm:px-10 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted">
            © 2026 THE DAFFODIL Grand Hotel &amp; Residences · Dhaka
          </p>
        </div>
      </footer>
    </div>
  );
}
