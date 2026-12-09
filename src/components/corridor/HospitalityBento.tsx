"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  Bell,
  Car,
  KeyRound,
  ShieldCheck,
  UtensilsCrossed,
  Waves,
} from "lucide-react";

interface HospitalityBentoProps {
  onRingConcierge: () => void;
  onOpenKeyLookup: () => void;
}

export function HospitalityBento({
  onRingConcierge,
  onOpenKeyLookup,
}: HospitalityBentoProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.section
      id="daffodil-world"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-8"
    >
      <div className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-gold font-medium">
          The Daffodil World
        </p>
        <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-ink">
          Rituals Beyond the Corridor
        </h2>
      </div>

      {/* Asymmetric 12-Column Editorial Bento Mosaic */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Tile A (7 cols): The Glass Conservatory */}
        <article className="lg:col-span-7 relative rounded-3xl border border-border bg-surface p-8 sm:p-10 overflow-hidden flex flex-col justify-between min-h-[300px] shadow-xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-16 w-64 h-64 rounded-full border border-gold/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -bottom-8 w-44 h-44 rounded-full border border-gold/20"
          />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-gold">
              <UtensilsCrossed className="w-4 h-4" />
              Rooftop Dining · Level 04
            </span>
            <span className="font-mono text-xs text-muted">
              18:30 – 23:30 BST
            </span>
          </div>

          <div className="relative z-10 mt-10 space-y-3 max-w-xl">
            <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-ink">
              The Glass Conservatory
            </h3>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              Candlelit Bengal-modern tasting menus, single-estate Sylhet
              botanical teas, and private winter terrace tables overlooking the
              Diplomatic Enclave.
            </p>
          </div>
        </article>

        {/* Tile B (5 cols): Interactive Brass Reception Bell Altar */}
        <article
          className="lg:col-span-5 relative rounded-3xl border border-gold/45 p-8 sm:p-10 overflow-hidden flex flex-col justify-between gap-8 shadow-2xl"
          style={{ background: "var(--corridor-wall)" }}
        >
          <div className="space-y-4">
            <div className="relative inline-flex items-center justify-center">
              <span className="absolute w-20 h-20 rounded-full border border-gold/25 animate-ping opacity-20" />
              <div
                className="relative w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg"
                style={{
                  background: "var(--brass-metallic)",
                  color: "var(--accent-ink)",
                }}
              >
                <Bell className="w-7 h-7" />
              </div>
            </div>

            <p className="font-mono text-xs uppercase tracking-[0.24em] text-gold">
              24-Hour Private Desk
            </p>
            <h3 className="font-serif text-3xl font-semibold text-ink leading-tight">
              Concierge &amp; Digital Key Desk
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Ring the brass bell for live wing guidance, or retrieve an already
              issued 3D Digital Suite Key and 15% VAT invoice QR code.
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={onRingConcierge}
              className="w-full py-3.5 px-6 rounded-full text-xs font-mono font-semibold uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all hover:brightness-110 cursor-pointer shadow-lg"
              style={{
                background: "var(--brass-metallic)",
                color: "var(--accent-ink)",
              }}
            >
              <Bell className="w-4 h-4" />
              <span>Ring Reception Bell</span>
            </button>

            <button
              type="button"
              onClick={onOpenKeyLookup}
              className="w-full py-3 px-6 rounded-full border border-border hover:border-gold/60 bg-surface/75 text-xs font-mono uppercase tracking-[0.18em] text-ink flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <KeyRound className="w-4 h-4 text-gold" />
              <span>Retrieve Digital Key</span>
            </button>
          </div>
        </article>

        {/* Tile C (5 cols): Travertine Thermal Bath */}
        <article className="lg:col-span-5 rounded-3xl border border-border bg-elevated/55 p-8 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between">
            <Waves className="w-6 h-6 text-gold" />
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
              40°C Mineral Plunge
            </span>
          </div>
          <div className="space-y-2">
            <h3 className="font-serif text-3xl font-semibold text-ink">
              Travertine Thermal Bath
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Subterranean heated stone pools, aromatic cedar hammam suites, and
              private nocturnal hydrotherapy reserved exclusively for residents.
            </p>
          </div>
        </article>

        {/* Tile D (7 cols): Chauffeur, Butler & Locked BDT Integrity */}
        <article className="lg:col-span-7 rounded-3xl border border-border bg-surface p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-3 sm:pr-4 sm:border-r border-border">
            <Car className="w-6 h-6 text-gold" />
            <h3 className="font-serif text-2xl font-semibold text-ink">
              Chauffeur &amp; Residence Butler
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Discreet airport tarmac transfers from Hazrat Shahjalal
              International Airport and dedicated 24-hour floor hosts.
            </p>
          </div>

          <div className="space-y-3">
            <ShieldCheck className="w-6 h-6 text-gold" />
            <h3 className="font-serif text-2xl font-semibold text-ink">
              Cryptographic BDT Rate Lock
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Nightly rates, seasonal privileges, and 15% VAT are permanently
              snapshotted at confirmation—immune to later tariff changes.
            </p>
          </div>
        </article>
      </div>
    </motion.section>
  );
}
