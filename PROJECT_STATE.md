# PROJECT_STATE.md

## Current Milestone
**Milestone 1 & Milestone 2 — Completed (Ready for Milestone 3)**

## Completed Checklist
- [x] **M1:** Next.js 16 + TypeScript + Tailwind v4 foundation, `DB_SCHEMA.sql` (6 tables, `numeric(10,2)`, `btree_gist` overlap exclusion, RLS, Realtime, 12-room seed), `AGENTS.md`, Supabase clients/proxy, `.env.example`
- [x] **M2:** Supabase connected & schema executed (`get_corridor_availability` + `create_public_booking` RPCs verified)
- [x] **M2:** Interactive 3D Hotel Corridor (`LuxuryDoor.tsx`, `CorridorScene.tsx`, `FloorSwitcher.tsx`, `StatusLegend.tsx`) with 3 floors, 12 doors, Open/Close All toggle, strict 3D layer separation (`backface-visibility: hidden`), and full recessed interior status glow (Emerald/Crimson/Amber/Slate)
- [x] **M2:** Supabase Realtime sync on `rooms` & `bookings` for automatic live corridor updates
- [x] **M2:** Date search (`DateSearchBar.tsx`) & atomic BDT (`৳`) / 15% VAT public booking (`BookingModal.tsx`, `src/app/actions/booking.ts`, `src/lib/validators.ts`)
- [x] **M2:** Luxury editorial homepage (`src/app/page.tsx`) + Light/Dark `ThemeToggle.tsx`

## Key Files (M2)
- `DB_SCHEMA.sql` (added `NOTIFY pgrst, 'reload schema';`)
- `src/app/page.tsx`, `src/app/actions/booking.ts`, `src/lib/validators.ts`
- `src/components/corridor/CorridorScene.tsx`, `LuxuryDoor.tsx`, `FloorSwitcher.tsx`, `StatusLegend.tsx`
- `src/components/booking/DateSearchBar.tsx`, `BookingModal.tsx`
- `src/components/ui/ThemeToggle.tsx`

## Pending Milestones
- [ ] **Milestone 3:** Reception (`/reception`), Manager (`/manager`), & 15% VAT Printable Invoice (`/invoice/[id]`)
- [ ] **Milestone 4:** Admin (`/admin`) & Auditor (`/auditor`) Dashboards + Staff Login (`/login`) with Demo Role Quick-Fill
- [ ] **Milestone 5:** Digital Room Key + QR, Reception Bell, Web Audio Feedback, Reduced-Motion & Mobile QA, Vercel Deploy

## Exact Next Step
Ready to start **Milestone 3** (Reception & Manager Dashboards + 15% VAT Printable Invoice).
