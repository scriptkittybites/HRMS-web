"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { formatBDT } from "@/lib/pricing";
import type { CorridorRoom } from "@/types/database";

interface WingSpec {
  floor: 1 | 2 | 3;
  numeral: string;
  title: string;
  subtitle: string;
  area: string;
  aspect: string;
  materials: string[];
}

const SANCTUARY_SPECS: WingSpec[] = [
  {
    floor: 1,
    numeral: "01",
    title: "Atelier Single Wing",
    subtitle:
      "An intimate walnut-paneled study and sleeping sanctuary overlooking the quiet botanical courtyard.",
    area: "42 m²",
    aspect: "Botanical Courtyard · North Wing",
    materials: ["Smoked Walnut", "Honed Limestone", "Brushed Brass"],
  },
  {
    floor: 2,
    numeral: "02",
    title: "Premier Double Wing",
    subtitle:
      "Expansive corner proportions framed by evening skyline glass, deep soaking stone bath, and dual dressing gallery.",
    area: "68 m²",
    aspect: "Gulshan Skyline · Corner Aspect",
    materials: ["Warm Travertine", "Linen Drapery", "Aged Bronze"],
  },
  {
    floor: 3,
    numeral: "03",
    title: "The Daffodil Grand Suites",
    subtitle:
      "Penthouse-grade residences featuring a private reception salon, landscaped terrace, marble bath, and 24-hour butler pantry.",
    area: "118 m²",
    aspect: "Panoramic Terrace · Top Floor",
    materials: ["Calacatta Marble", "Fluted Oak", "Champagne Brass"],
  },
];

function SuiteBlueprintSvg({ floor }: { floor: 1 | 2 | 3 }) {
  return (
    <div
      className="relative rounded-2xl border border-border/90 p-6 sm:p-8 overflow-hidden"
      style={{
        backgroundColor: "var(--bg-surface)",
        backgroundImage:
          "linear-gradient(var(--blueprint-grid) 1px, transparent 1px), linear-gradient(90deg, var(--blueprint-grid) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.2em] text-gold mb-4">
        <span>CAD · Plan 0{floor}</span>
        <span>N 23.79° Dhaka</span>
      </div>

      <svg
        viewBox="0 0 360 210"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        aria-label={`Architectural floorplan blueprint for Floor 0${floor}`}
      >
        {/* Outer Architectural Perimeter */}
        <rect
          x="16"
          y="16"
          width="328"
          height="178"
          stroke="var(--blueprint-stroke)"
          strokeWidth="1.75"
        />

        {floor === 1 && (
          <>
            {/* Foyer & Bath Partition */}
            <line
              x1="128"
              y1="16"
              x2="128"
              y2="132"
              stroke="var(--blueprint-stroke)"
              strokeWidth="1.2"
            />
            <line
              x1="16"
              y1="112"
              x2="128"
              y2="112"
              stroke="var(--blueprint-stroke)"
              strokeWidth="1.2"
            />
            {/* Bed Sanctuary */}
            <rect
              x="176"
              y="56"
              width="116"
              height="92"
              stroke="var(--blueprint-stroke)"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
            <rect
              x="252"
              y="66"
              width="30"
              height="72"
              stroke="var(--blueprint-stroke)"
              strokeWidth="1"
            />
            {/* Rain Shower Circle */}
            <circle
              cx="72"
              cy="62"
              r="24"
              stroke="var(--blueprint-stroke)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <text
              x="44"
              y="160"
              fill="var(--accent-gold)"
              fontSize="10"
              fontFamily="monospace"
            >
              FOYER
            </text>
            <text
              x="40"
              y="66"
              fill="var(--accent-gold)"
              fontSize="9"
              fontFamily="monospace"
            >
              BATH
            </text>
            <text
              x="184"
              y="106"
              fill="var(--accent-gold)"
              fontSize="10"
              fontFamily="monospace"
            >
              ATELIER SUITE
            </text>
          </>
        )}

        {floor === 2 && (
          <>
            <line
              x1="145"
              y1="16"
              x2="145"
              y2="194"
              stroke="var(--blueprint-stroke)"
              strokeWidth="1.2"
            />
            <line
              x1="16"
              y1="104"
              x2="145"
              y2="104"
              stroke="var(--blueprint-stroke)"
              strokeWidth="1.2"
            />
            {/* Soaking Tub */}
            <rect
              x="36"
              y="36"
              width="86"
              height="44"
              rx="22"
              stroke="var(--blueprint-stroke)"
              strokeWidth="1.2"
            />
            {/* King Bed */}
            <rect
              x="186"
              y="44"
              width="124"
              height="112"
              stroke="var(--blueprint-stroke)"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
            {/* Corner Glazing Double Line */}
            <line
              x1="344"
              y1="26"
              x2="344"
              y2="184"
              stroke="var(--accent-gold)"
              strokeWidth="3.5"
            />
            <text
              x="48"
              y="62"
              fill="var(--accent-gold)"
              fontSize="9"
              fontFamily="monospace"
            >
              SOAKING TUB
            </text>
            <text
              x="38"
              y="156"
              fill="var(--accent-gold)"
              fontSize="10"
              fontFamily="monospace"
            >
              DRESSING
            </text>
            <text
              x="198"
              y="104"
              fill="var(--accent-gold)"
              fontSize="10"
              fontFamily="monospace"
            >
              CORNER RESIDENCE
            </text>
          </>
        )}

        {floor === 3 && (
          <>
            {/* Private Terrace Band */}
            <rect
              x="16"
              y="16"
              width="328"
              height="42"
              stroke="var(--blueprint-stroke)"
              strokeWidth="1.2"
              strokeDasharray="6 3"
            />
            {/* Salon vs Master Bedroom */}
            <line
              x1="184"
              y1="58"
              x2="184"
              y2="194"
              stroke="var(--blueprint-stroke)"
              strokeWidth="1.4"
            />
            {/* Salon Table */}
            <circle
              cx="98"
              cy="126"
              r="28"
              stroke="var(--blueprint-stroke)"
              strokeWidth="1.2"
            />
            {/* Master Bed */}
            <rect
              x="218"
              y="84"
              width="98"
              height="86"
              stroke="var(--blueprint-stroke)"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
            <text
              x="114"
              y="41"
              fill="var(--accent-gold)"
              fontSize="10"
              fontFamily="monospace"
            >
              PRIVATE PANORAMIC TERRACE
            </text>
            <text
              x="54"
              y="178"
              fill="var(--accent-gold)"
              fontSize="10"
              fontFamily="monospace"
            >
              PRIVATE SALON
            </text>
            <text
              x="222"
              y="130"
              fill="var(--accent-gold)"
              fontSize="10"
              fontFamily="monospace"
            >
              MASTER SUITE
            </text>
          </>
        )}
      </svg>
    </div>
  );
}

interface SanctuaryLookbookProps {
  rooms: CorridorRoom[];
  onRevealAvailableInFloor: (floor: 1 | 2 | 3) => void;
}

export function SanctuaryLookbook({
  rooms,
  onRevealAvailableInFloor,
}: SanctuaryLookbookProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.section
      id="sanctuaries"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-12"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-gold font-medium">
            Architectural Lookbook
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-ink">
            The Three Sanctuaries
          </h2>
        </div>
        <p className="text-sm sm:text-base text-muted max-w-md">
          Each residential floor carries its own spatial geometry, acoustic
          calm, and tactile material palette.
        </p>
      </div>

      <div className="divide-y divide-border">
        {SANCTUARY_SPECS.map((spec, idx) => {
          const wingRooms = rooms.filter((r) => r.floor === spec.floor);
          const sample = wingRooms[0];
          const availCount = wingRooms.filter(
            (r) => r.display_status === "available"
          ).length;
          const discount = sample ? Number(sample.active_discount_percent) : 0;
          const effectiveRate = sample
            ? Number(sample.effective_nightly_rate)
            : 0;
          const amenities =
            sample && Array.isArray(sample.amenities) ? sample.amenities : [];
          const flip = idx % 2 === 1;

          return (
            <article
              key={spec.floor}
              className="py-12 first:pt-2 last:pb-2 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              <div
                className={`lg:col-span-6 ${flip ? "lg:order-2" : "lg:order-1"}`}
              >
                <SuiteBlueprintSvg floor={spec.floor} />
              </div>

              <div
                className={`lg:col-span-6 space-y-6 ${
                  flip ? "lg:order-1" : "lg:order-2"
                }`}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-serif text-5xl font-semibold text-gold/90 leading-none">
                    {spec.numeral}
                  </span>
                  <div className="h-8 w-px bg-border" />
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.22em] text-gold">
                      {spec.area} · {spec.aspect}
                    </p>
                    <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-ink">
                      {spec.title}
                    </h3>
                  </div>
                </div>

                <p className="text-base text-muted leading-relaxed">
                  {sample?.description || spec.subtitle}
                </p>

                {/* Material Swatches */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono uppercase tracking-[0.16em] text-muted">
                  {spec.materials.map((mat) => (
                    <span key={mat} className="inline-flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-gold/80" />
                      {mat}
                    </span>
                  ))}
                </div>

                {amenities.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {amenities.map((item) => (
                      <span
                        key={item}
                        className="px-3.5 py-1.5 rounded-full border border-border bg-surface text-xs text-ink"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                )}

                <div className="pt-4 border-t border-border/80 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div>
                      <span className="block font-mono text-xs uppercase tracking-[0.16em] text-muted">
                        Nightly Tariff
                      </span>
                      <span className="font-mono text-xl font-semibold text-ink">
                        {effectiveRate > 0 ? formatBDT(effectiveRate) : "—"}
                      </span>
                    </div>
                    {discount > 0 && (
                      <span
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-mono font-medium"
                        style={{
                          backgroundColor: "var(--accent-gold-soft)",
                          color: "var(--accent-gold)",
                        }}
                      >
                        <Sparkles className="w-3.5 h-3.5" />-{discount}% Season
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={availCount === 0}
                    onClick={() => onRevealAvailableInFloor(spec.floor)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-mono font-semibold uppercase tracking-[0.18em] transition-all hover:brightness-110 disabled:opacity-40 cursor-pointer shadow-md"
                    style={{
                      background: "var(--brass-metallic)",
                      color: "var(--accent-ink)",
                    }}
                  >
                    <span>
                      {availCount > 0
                        ? `Swing Open Suite (${availCount} Free)`
                        : "Fully Reserved"}
                    </span>
                    {availCount > 0 && <ArrowUpRight className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </motion.section>
  );
}
