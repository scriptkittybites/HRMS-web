<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

# Luxury HRMS — Architecture & Team Conventions

## 1. Project Identity & Stack
- **Project:** Luxury Hotel Management & Reservation System (HRMS) — *The Aurelia Dhaka* (placeholder luxury brand).
- **Stack:** Next.js 16 (App Router, `src/proxy.ts` instead of `middleware.ts`), TypeScript, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons, Recharts, Supabase (PostgreSQL + Auth + Realtime), Zod.
- **Currency & Tax:** Always display **BDT (৳)** (`en-BD` / `৳12,500.00`). Always apply **15% VAT** (`0.15`).
- **Monetary Precision:** All DB money columns use `numeric(10,2)` (never floats). Snapshots (`locked_nightly_rate`, `locked_discount_percent`, `subtotal`, `vat_amount`, `total_amount`) are computed server-side at booking time and never mutated by later price changes.

## 2. Semantic Theming & Motion Rules
- **No Hardcoded Colors:** Every UI color must reference semantic CSS variables in `src/app/globals.css` (`--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--text-primary`, `--text-muted`, `--accent-gold`, `--border-subtle`, `--status-available`, `--status-occupied`, `--status-maintenance`, `--status-inactive`, `--interior-warm-glow`).
- **3D Door Interior Lighting:** When a door opens (`rotateY: 0 -> -72deg`), the recessed interior glow must reflect live room status (Emerald = Available, Crimson = Occupied, Amber = Maintenance, Slate = Inactive).
- **Performance & A11y:** Animate GPU-composited properties only (`transform`, `opacity`). Respect `prefers-reduced-motion` via `useReducedMotion()` and CSS media queries.

## 3. Data Integrity & Security Rules
- **Physical vs. Date Status:** `rooms.physical_status` (`ready | maintenance | inactive`) is strictly separate from date-range availability in `bookings`.
- **Overlap Prevention:** Enforced at DB level via `btree_gist` exclusion constraint on `bookings` for `confirmed` and `checked_in` statuses.
- **Public Bookings:** Auto-confirm (`confirmed`) **only** after server-side validation (`create_public_booking` RPC / Server Action) backed by the DB exclusion constraint. Never expose guest PII to unauthenticated queries; public views use `get_corridor_availability(p_check_in, p_check_out)`.
- **Secret Hygiene:** `SUPABASE_SERVICE_ROLE_KEY` must **NEVER** be imported in client components, `NEXT_PUBLIC_*` vars, or committed to Git. Use it only in server-only scripts or admin-only server actions if strictly needed.
- **Demo Credentials (`/login`):** Pre-seeded 4 demo staff accounts (`admin`, `manager`, `receptionist`, `auditor`) are for live presentation Quick-Fill buttons only—isolated from real user accounts.

## 4. Signature Enhancements Plan (M2–M5)
1. **Live Realtime Corridor Sync (M2/M3):** Subscribe to Supabase Realtime (`rooms` & `bookings` tables) so staff updates immediately flip 3D corridor door lights without refresh.
2. **Live Price & VAT Preview (M2):** Real-time animated BDT breakdown (`Base × Nights − Discount + 15% VAT`) in the booking drawer/modal before confirmation.
3. **3D Tilt Digital Room Key + QR Invoice Link (M5):** Post-booking interactive keycard with booking ref and direct link/QR to `/invoice/[id]`.
4. **Synthesized Web Audio Feedback (M5):** Subtle door latch & brass reception bell sounds via Web Audio API with a header Mute/Unmute toggle (zero external audio files).

## 5. 3-Member Parallel Ownership (Avoid Merge Conflicts)
- **Member 1 (Public & 3D Corridor):** `src/components/corridor/*`, `src/components/booking/*`, `src/app/(public)/*`, `src/app/globals.css`.
- **Member 2 (Operations & Billing):** `src/app/(dashboard)/reception/*`, `src/app/(dashboard)/manager/*`, `src/app/invoice/[id]/*`, `src/lib/pricing.ts`.
- **Member 3 (Platform, Admin & Audit):** `DB_SCHEMA.sql`, `src/lib/supabase/*`, `src/app/(auth)/login/*`, `src/app/(dashboard)/admin/*`, `src/app/(dashboard)/auditor/*`.
