# PROJECT_STATE.md

## Current Status
**5-Phase Production Master Plan — All 5 Phases Complete (Production Ready)**

## Completed Checklist
- [x] **Phase 1:** Nocturne default, dead-center **THE DAFFODIL** crest & spotlight hero, Living Building Elevation Deck, CAD Blueprint Lookbook, BDT/15% VAT Stay Estimator, Asymmetric Bento, Digital Key + SVG QR Lookup (`lookup_public_booking`), Realtime Telemetry Toast
- [x] **Phase 2:** Candlelit default corridor mood, `/login` with 1-click Demo Role Quick-Fill, 4-role Demo Staff SQL seed, RBAC `requireStaffRole` guards, unified Nocturne `DashboardShell`
- [x] **Phase 3:** Receptionist Front Desk (`/reception`), Manager Live Corridor & Yield Control (`/manager`), Printable 15% VAT Official Tax Invoice (`/invoice/[id]` + `get_booking_invoice` RPC)
- [x] **Phase 4:** Admin Command Center (`/admin` CRUD + CSV/JSON export) & Auditor Financial Intelligence (`/auditor` Recharts + immutable checkout audit log)
- [x] **Phase 5 & Night-Luxury Touches:**
  - Minimalist Live `Asia/Dhaka` Navbar Clock (`DhakaClock.tsx`: `DHAKA · HH:MM AM/PM` with pulsing colon, `tabular-nums`, zero hydration mismatch)
  - Brushed-brass Resident Hotel Cat Mascot (`DaffodilCat.tsx`) with animated Welcome Reveal (`WelcomeReveal.tsx`: blinks & waves beside *"Welcome to THE DAFFODIL"*) and floating bottom-right AI Concierge trigger (`FloatingCatConcierge.tsx` + interactive `ConciergeDrawer.tsx`)
  - GPU-friendly `whileInView` scroll reveals (with `prefers-reduced-motion` support), Nocturne error/loading boundaries, secret hygiene audit, and production build verification

## Deployment Checklist (Vercel + Supabase)
1. Ensure all RPCs & demo staff in `DB_SCHEMA.sql` (`get_corridor_availability`, `create_public_booking`, `lookup_public_booking`, `get_booking_invoice`, 4 demo staff) are executed in Supabase SQL Editor.
2. Push repository to GitHub (`.env.local` is ignored by `.gitignore`).
3. Import repo in Vercel and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Project Settings → Environment Variables.
4. Add your Vercel production URL to Supabase Dashboard → Authentication → URL Configuration (`Site URL` & `Redirect URLs`).
