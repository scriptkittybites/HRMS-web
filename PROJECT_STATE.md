# PROJECT_STATE.md

## Current Milestone
**Milestone 1 — Foundation & Database (Complete — Awaiting Review)**

## Completed Checklist
- [x] Initialized Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- [x] Installed core packages (`motion`, `lucide-react`, `recharts`, `@supabase/supabase-js`, `@supabase/ssr`, `zod`)
- [x] Created `AGENTS.md` with BDT (৳) + 15% VAT rules, theme tokens, signature enhancements plan, and 3-member ownership
- [x] Created `DB_SCHEMA.sql` with 6 normalized tables, `numeric(10,2)`, `btree_gist` exclusion constraint, `get_corridor_availability` & `create_public_booking` RPCs, RLS policies, Realtime publication, and idempotent 12-room seed
- [x] Configured semantic CSS theme variables (Light + Dark) in `src/app/globals.css` and luxury fonts in `src/app/layout.tsx`
- [x] Added Supabase client/server/proxy foundation (`src/lib/supabase/*`, `src/proxy.ts`) and shared TypeScript types (`src/types/database.ts`)
- [x] Created `.env.example` and clean role-separated folder structure

## Pending Milestones
- [ ] **Milestone 2:** Signature 3D Hotel Corridor, Live Realtime Sync, Date Search, & Public Booking Flow
- [ ] **Milestone 3:** Reception (`/reception`), Manager (`/manager`), & 15% VAT Printable Invoice (`/invoice/[id]`)
- [ ] **Milestone 4:** Admin (`/admin`) & Auditor (`/auditor`) Dashboards + Staff Login (`/login`) with Demo Role Quick-Fill
- [ ] **Milestone 5:** Digital Room Key + QR, Reception Bell, Web Audio Feedback, Reduced-Motion & Mobile QA, Vercel Deploy

## Exact Next Step
User runs `DB_SCHEMA.sql` in Supabase SQL Editor, creates `.env.local` from `.env.example`, and approves starting **Milestone 2**.
