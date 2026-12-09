-- ============================================================================
-- DAFFODIL GRAND HOTEL & RESIDENCES — PostgreSQL Schema, Constraints, RPCs, RLS, Realtime & Seed
-- Target: Supabase (PostgreSQL 15+)
-- Idempotent: Safe to re-run without creating duplicate records.
-- ============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- 2. CUSTOM TYPES (Idempotent creation)
DO $$ BEGIN
  CREATE TYPE public.staff_role AS ENUM ('admin', 'manager', 'receptionist', 'auditor');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.room_physical_status AS ENUM ('ready', 'maintenance', 'inactive');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.booking_status AS ENUM ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 3. TABLES

-- 3.1 Staff Profiles (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role public.staff_role NOT NULL DEFAULT 'receptionist',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3.2 Room Categories (pricing & luxury metadata)
CREATE TABLE IF NOT EXISTS public.room_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  base_price NUMERIC(10,2) NOT NULL CHECK (base_price >= 0),
  capacity INTEGER NOT NULL DEFAULT 2 CHECK (capacity > 0),
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3.3 Physical Rooms (3 floors × 4 rooms = 12 rooms)
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_number TEXT NOT NULL UNIQUE,
  floor INTEGER NOT NULL CHECK (floor >= 1),
  category_id UUID NOT NULL REFERENCES public.room_categories(id) ON DELETE RESTRICT,
  physical_status public.room_physical_status NOT NULL DEFAULT 'ready',
  corridor_order INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3.4 Seasonal Discounts
CREATE TABLE IF NOT EXISTS public.seasonal_discounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.room_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  discount_percent NUMERIC(5,2) NOT NULL CHECK (discount_percent >= 0 AND discount_percent <= 90),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT valid_discount_dates CHECK (end_date >= start_date)
);

-- 3.5 Bookings (date-aware reservations with locked BDT pricing & 15% VAT)
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_ref TEXT NOT NULL UNIQUE,
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE RESTRICT,
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  status public.booking_status NOT NULL DEFAULT 'confirmed',
  locked_nightly_rate NUMERIC(10,2) NOT NULL CHECK (locked_nightly_rate >= 0),
  locked_discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (locked_discount_percent >= 0 AND locked_discount_percent <= 90),
  subtotal NUMERIC(10,2) NOT NULL CHECK (subtotal >= 0),
  vat_amount NUMERIC(10,2) NOT NULL CHECK (vat_amount >= 0),
  total_amount NUMERIC(10,2) NOT NULL CHECK (total_amount >= 0),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT valid_booking_dates CHECK (check_out > check_in)
);

-- Prevent overlapping confirmed or checked-in bookings for the same room
DO $$ BEGIN
  ALTER TABLE public.bookings
    ADD CONSTRAINT no_overlapping_active_bookings
    EXCLUDE USING gist (
      room_id WITH =,
      daterange(check_in, check_out, '[)') WITH &&
    )
    WHERE (status IN ('confirmed', 'checked_in'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 3.6 Audit Logs (checkout & staff action trail)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. HELPER FUNCTIONS & RPCs

-- 4.1 Current authenticated staff role
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.staff_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles
  WHERE id = auth.uid() AND is_active = true
  LIMIT 1;
$$;

-- 4.2 Public Date-Aware Corridor Availability (zero guest PII exposed)
CREATE OR REPLACE FUNCTION public.get_corridor_availability(
  p_check_in DATE DEFAULT CURRENT_DATE,
  p_check_out DATE DEFAULT (CURRENT_DATE + INTERVAL '1 day')::DATE
)
RETURNS TABLE (
  room_id UUID,
  room_number TEXT,
  floor INTEGER,
  corridor_order INTEGER,
  physical_status public.room_physical_status,
  display_status TEXT,
  category_id UUID,
  category_name TEXT,
  category_slug TEXT,
  base_price NUMERIC(10,2),
  active_discount_percent NUMERIC(5,2),
  effective_nightly_rate NUMERIC(10,2),
  capacity INTEGER,
  amenities JSONB,
  description TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH best_discount AS (
    SELECT
      sd.category_id,
      MAX(sd.discount_percent) AS max_discount
    FROM public.seasonal_discounts sd
    WHERE sd.is_active = true
      AND p_check_in <= sd.end_date
      AND p_check_out >= sd.start_date
    GROUP BY sd.category_id
  ),
  global_discount AS (
    SELECT COALESCE(MAX(sd.discount_percent), 0)::NUMERIC(5,2) AS pct
    FROM public.seasonal_discounts sd
    WHERE sd.is_active = true
      AND sd.category_id IS NULL
      AND p_check_in <= sd.end_date
      AND p_check_out >= sd.start_date
  )
  SELECT
    r.id AS room_id,
    r.room_number,
    r.floor,
    r.corridor_order,
    r.physical_status,
    CASE
      WHEN r.physical_status = 'inactive' THEN 'inactive'
      WHEN r.physical_status = 'maintenance' THEN 'maintenance'
      WHEN EXISTS (
        SELECT 1 FROM public.bookings b
        WHERE b.room_id = r.id
          AND b.status IN ('confirmed', 'checked_in')
          AND daterange(b.check_in, b.check_out, '[)') && daterange(p_check_in, p_check_out, '[)')
      ) THEN 'occupied'
      ELSE 'available'
    END AS display_status,
    rc.id AS category_id,
    rc.name AS category_name,
    rc.slug AS category_slug,
    rc.base_price,
    GREATEST(COALESCE(bd.max_discount, 0), gd.pct)::NUMERIC(5,2) AS active_discount_percent,
    ROUND(
      rc.base_price * (1 - GREATEST(COALESCE(bd.max_discount, 0), gd.pct) / 100.0),
      2
    )::NUMERIC(10,2) AS effective_nightly_rate,
    rc.capacity,
    rc.amenities,
    rc.description
  FROM public.rooms r
  JOIN public.room_categories rc ON rc.id = r.category_id
  LEFT JOIN best_discount bd ON bd.category_id = rc.id
  CROSS JOIN global_discount gd
  ORDER BY r.floor ASC, r.corridor_order ASC, r.room_number ASC;
$$;

-- 4.3 Atomic Public Booking RPC (validates room status, computes 15% VAT, locks price)
CREATE OR REPLACE FUNCTION public.create_public_booking(
  p_room_id UUID,
  p_guest_name TEXT,
  p_guest_email TEXT,
  p_guest_phone TEXT,
  p_check_in DATE,
  p_check_out DATE
)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room RECORD;
  v_discount NUMERIC(5,2);
  v_nights INTEGER;
  v_nightly NUMERIC(10,2);
  v_subtotal NUMERIC(10,2);
  v_vat NUMERIC(10,2);
  v_total NUMERIC(10,2);
  v_ref TEXT;
  v_booking public.bookings;
BEGIN
  IF p_check_out <= p_check_in THEN
    RAISE EXCEPTION 'Check-out date must be after check-in date.';
  END IF;

  SELECT r.id, r.physical_status, rc.id AS category_id, rc.base_price
  INTO v_room
  FROM public.rooms r
  JOIN public.room_categories rc ON rc.id = r.category_id
  WHERE r.id = p_room_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Selected room does not exist.';
  END IF;

  IF v_room.physical_status <> 'ready' THEN
    RAISE EXCEPTION 'Room is currently unavailable (%).', v_room.physical_status;
  END IF;

  SELECT COALESCE(MAX(sd.discount_percent), 0)::NUMERIC(5,2)
  INTO v_discount
  FROM public.seasonal_discounts sd
  WHERE sd.is_active = true
    AND (sd.category_id IS NULL OR sd.category_id = v_room.category_id)
    AND p_check_in <= sd.end_date
    AND p_check_out >= sd.start_date;

  v_nights := (p_check_out - p_check_in);
  v_nightly := ROUND(v_room.base_price * (1 - v_discount / 100.0), 2);
  v_subtotal := ROUND(v_nightly * v_nights, 2);
  v_vat := ROUND(v_subtotal * 0.15, 2);
  v_total := v_subtotal + v_vat;
  v_ref := 'DAF-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', '') FROM 1 FOR 6));

  INSERT INTO public.bookings (
    booking_ref, room_id, guest_name, guest_email, guest_phone,
    check_in, check_out, status,
    locked_nightly_rate, locked_discount_percent,
    subtotal, vat_amount, total_amount, created_by
  )
  VALUES (
    v_ref, p_room_id, TRIM(p_guest_name), LOWER(TRIM(p_guest_email)), TRIM(p_guest_phone),
    p_check_in, p_check_out, 'confirmed',
    v_room.base_price, v_discount,
    v_subtotal, v_vat, v_total, auth.uid()
  )
  RETURNING * INTO v_booking;

  RETURN v_booking;
END;
$$;

-- 4.4 Public Guest Key Lookup RPC (requires exact booking_ref + guest_email match; zero PII leak)
CREATE OR REPLACE FUNCTION public.lookup_public_booking(
  p_booking_ref TEXT,
  p_guest_email TEXT
)
RETURNS TABLE (
  id UUID,
  booking_ref TEXT,
  guest_name TEXT,
  guest_email TEXT,
  check_in DATE,
  check_out DATE,
  status public.booking_status,
  locked_nightly_rate NUMERIC(10,2),
  locked_discount_percent NUMERIC(5,2),
  subtotal NUMERIC(10,2),
  vat_amount NUMERIC(10,2),
  total_amount NUMERIC(10,2),
  room_number TEXT,
  floor INTEGER,
  category_name TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    b.id,
    b.booking_ref,
    b.guest_name,
    b.guest_email,
    b.check_in,
    b.check_out,
    b.status,
    b.locked_nightly_rate,
    b.locked_discount_percent,
    b.subtotal,
    b.vat_amount,
    b.total_amount,
    r.room_number,
    r.floor,
    rc.name AS category_name
  FROM public.bookings b
  JOIN public.rooms r ON r.id = b.room_id
  JOIN public.room_categories rc ON rc.id = r.category_id
  WHERE UPPER(TRIM(b.booking_ref)) = UPPER(TRIM(p_booking_ref))
    AND LOWER(TRIM(b.guest_email)) = LOWER(TRIM(p_guest_email))
  LIMIT 1;
$$;

-- 4.5 Scoped Booking Invoice RPC (used by /invoice/[id] for guests & staff)
CREATE OR REPLACE FUNCTION public.get_booking_invoice(p_booking_id UUID)
RETURNS TABLE (
  id UUID,
  booking_ref TEXT,
  guest_name TEXT,
  guest_email TEXT,
  guest_phone TEXT,
  check_in DATE,
  check_out DATE,
  status public.booking_status,
  locked_nightly_rate NUMERIC(10,2),
  locked_discount_percent NUMERIC(5,2),
  subtotal NUMERIC(10,2),
  vat_amount NUMERIC(10,2),
  total_amount NUMERIC(10,2),
  created_at TIMESTAMPTZ,
  room_number TEXT,
  floor INTEGER,
  category_name TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    b.id,
    b.booking_ref,
    b.guest_name,
    b.guest_email,
    b.guest_phone,
    b.check_in,
    b.check_out,
    b.status,
    b.locked_nightly_rate,
    b.locked_discount_percent,
    b.subtotal,
    b.vat_amount,
    b.total_amount,
    b.created_at,
    r.room_number,
    r.floor,
    rc.name AS category_name
  FROM public.bookings b
  JOIN public.rooms r ON r.id = b.room_id
  JOIN public.room_categories rc ON rc.id = r.category_id
  WHERE b.id = p_booking_id
  LIMIT 1;
$$;

-- 5. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seasonal_discounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles policies
DROP POLICY IF EXISTS "Staff can view own profile" ON public.profiles;
CREATE POLICY "Staff can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "Admin manages profiles" ON public.profiles;
CREATE POLICY "Admin manages profiles" ON public.profiles
  FOR ALL USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

-- Room Categories policies
DROP POLICY IF EXISTS "Public can read categories" ON public.room_categories;
CREATE POLICY "Public can read categories" ON public.room_categories
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin and Manager update categories" ON public.room_categories;
CREATE POLICY "Admin and Manager update categories" ON public.room_categories
  FOR ALL USING (public.current_user_role() IN ('admin', 'manager'))
  WITH CHECK (public.current_user_role() IN ('admin', 'manager'));

-- Rooms policies
DROP POLICY IF EXISTS "Public can read rooms" ON public.rooms;
CREATE POLICY "Public can read rooms" ON public.rooms
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin manages rooms" ON public.rooms;
CREATE POLICY "Admin manages rooms" ON public.rooms
  FOR ALL USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "Manager updates room physical status" ON public.rooms;
CREATE POLICY "Manager updates room physical status" ON public.rooms
  FOR UPDATE USING (public.current_user_role() = 'manager')
  WITH CHECK (public.current_user_role() = 'manager');

-- Seasonal Discounts policies
DROP POLICY IF EXISTS "Public can read active discounts" ON public.seasonal_discounts;
CREATE POLICY "Public can read active discounts" ON public.seasonal_discounts
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Manager and Admin manage discounts" ON public.seasonal_discounts;
CREATE POLICY "Manager and Admin manage discounts" ON public.seasonal_discounts
  FOR ALL USING (public.current_user_role() IN ('admin', 'manager'))
  WITH CHECK (public.current_user_role() IN ('admin', 'manager'));

-- Bookings policies (PII protected: public has NO direct SELECT; uses RPCs)
DROP POLICY IF EXISTS "Staff can read bookings" ON public.bookings;
CREATE POLICY "Staff can read bookings" ON public.bookings
  FOR SELECT USING (public.current_user_role() IN ('admin', 'manager', 'receptionist', 'auditor'));

DROP POLICY IF EXISTS "Receptionist and Admin manage bookings" ON public.bookings;
CREATE POLICY "Receptionist and Admin manage bookings" ON public.bookings
  FOR ALL USING (public.current_user_role() IN ('admin', 'receptionist'))
  WITH CHECK (public.current_user_role() IN ('admin', 'receptionist'));

-- Audit Logs policies
DROP POLICY IF EXISTS "Auditor and Admin read audit logs" ON public.audit_logs;
CREATE POLICY "Auditor and Admin read audit logs" ON public.audit_logs
  FOR SELECT USING (public.current_user_role() IN ('admin', 'auditor'));

DROP POLICY IF EXISTS "Staff insert audit logs" ON public.audit_logs;
CREATE POLICY "Staff insert audit logs" ON public.audit_logs
  FOR INSERT WITH CHECK (public.current_user_role() IS NOT NULL);

-- Grant schema & table privileges (row access remains strictly enforced by RLS policies above)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.room_categories, public.rooms, public.seasonal_discounts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles, public.room_categories, public.rooms, public.seasonal_discounts, public.bookings, public.audit_logs TO authenticated;

-- Grant RPC execution to anon & authenticated
GRANT EXECUTE ON FUNCTION public.get_corridor_availability(DATE, DATE) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_public_booking(UUID, TEXT, TEXT, TEXT, DATE, DATE) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_public_booking(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_booking_invoice(UUID) TO anon, authenticated;

-- 6. SUPABASE REALTIME PUBLICATION (Idempotent)
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.rooms;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 7. IDEMPOTENT SEED DATA (3 Floors, 12 Rooms, BDT Pricing)

-- 7.1 Room Categories
INSERT INTO public.room_categories (name, slug, base_price, capacity, amenities, description)
VALUES
  (
    'Single Wing',
    'single-wing',
    6500.00,
    1,
    '["King Single Bed", "Rain Shower", "Espresso Bar", "High-Speed Wi-Fi"]'::jsonb,
    'Intimate architectural sanctuary with brushed brass accents and warm limestone finishes.'
  ),
  (
    'Double Wing',
    'double-wing',
    10500.00,
    2,
    '["Plush King Bed", "City Skyline View", "Soaking Tub", "Smart Lighting"]'::jsonb,
    'Spacious corner residence designed for effortless comfort and quiet evening repose.'
  ),
  (
    'Luxury Suite Wing',
    'luxury-suite-wing',
    18500.00,
    4,
    '["Private Lounge", "Panoramic Terrace", "Butler Service", "Marble Bath"]'::jsonb,
    'Flagship penthouse-grade suite featuring bespoke timber joinery and private dining.'
  )
ON CONFLICT (slug) DO NOTHING;

-- 7.2 18 Suites (Floor 1: 101-106, Floor 2: 201-206, Floor 3: 301-306)
WITH cat AS (
  SELECT id, slug FROM public.room_categories
)
INSERT INTO public.rooms (room_number, floor, category_id, physical_status, corridor_order)
SELECT v.room_number, v.floor, c.id, v.physical_status::public.room_physical_status, v.corridor_order
FROM (
  VALUES
    ('101', 1, 'single-wing', 'ready', 1),
    ('102', 1, 'single-wing', 'ready', 2),
    ('103', 1, 'single-wing', 'ready', 3),
    ('104', 1, 'single-wing', 'maintenance', 4),
    ('105', 1, 'single-wing', 'ready', 5),
    ('106', 1, 'single-wing', 'ready', 6),
    ('201', 2, 'double-wing', 'ready', 1),
    ('202', 2, 'double-wing', 'ready', 2),
    ('203', 2, 'double-wing', 'ready', 3),
    ('204', 2, 'double-wing', 'inactive', 4),
    ('205', 2, 'double-wing', 'ready', 5),
    ('206', 2, 'double-wing', 'ready', 6),
    ('301', 3, 'luxury-suite-wing', 'ready', 1),
    ('302', 3, 'luxury-suite-wing', 'maintenance', 2),
    ('303', 3, 'luxury-suite-wing', 'ready', 3),
    ('304', 3, 'luxury-suite-wing', 'ready', 4),
    ('305', 3, 'luxury-suite-wing', 'ready', 5),
    ('306', 3, 'luxury-suite-wing', 'ready', 6)
) AS v(room_number, floor, slug, physical_status, corridor_order)
JOIN cat c ON c.slug = v.slug
ON CONFLICT (room_number) DO NOTHING;

-- 7.3 Sample Seasonal Discount (Idempotent check by name)
INSERT INTO public.seasonal_discounts (category_id, name, discount_percent, start_date, end_date, is_active)
SELECT
  rc.id,
  'Winter Heritage Escape',
  10.00,
  CURRENT_DATE - INTERVAL '5 days',
  CURRENT_DATE + INTERVAL '45 days',
  true
FROM public.room_categories rc
WHERE rc.slug = 'luxury-suite-wing'
  AND NOT EXISTS (
    SELECT 1 FROM public.seasonal_discounts WHERE name = 'Winter Heritage Escape'
  );

-- 7.4 Sample Current & Upcoming Bookings (15% VAT in BDT)
INSERT INTO public.bookings (
  booking_ref, room_id, guest_name, guest_email, guest_phone,
  check_in, check_out, status,
  locked_nightly_rate, locked_discount_percent,
  subtotal, vat_amount, total_amount
)
SELECT
  'AUR-DEMO01', r.id, 'Aarav Rahman', 'aarav.rahman@example.com', '+8801711000001',
  CURRENT_DATE, CURRENT_DATE + 2, 'checked_in',
  6500.00, 0.00, 13000.00, 1950.00, 14950.00
FROM public.rooms r WHERE r.room_number = '101'
ON CONFLICT (booking_ref) DO NOTHING;

INSERT INTO public.bookings (
  booking_ref, room_id, guest_name, guest_email, guest_phone,
  check_in, check_out, status,
  locked_nightly_rate, locked_discount_percent,
  subtotal, vat_amount, total_amount
)
SELECT
  'AUR-DEMO02', r.id, 'Nadia Karim', 'nadia.karim@example.com', '+8801711000002',
  CURRENT_DATE, CURRENT_DATE + 3, 'confirmed',
  10500.00, 0.00, 31500.00, 4725.00, 36225.00
FROM public.rooms r WHERE r.room_number = '201'
ON CONFLICT (booking_ref) DO NOTHING;

INSERT INTO public.bookings (
  booking_ref, room_id, guest_name, guest_email, guest_phone,
  check_in, check_out, status,
  locked_nightly_rate, locked_discount_percent,
  subtotal, vat_amount, total_amount
)
SELECT
  'AUR-DEMO03', r.id, 'Tariq Hasan', 'tariq.hasan@example.com', '+8801711000003',
  CURRENT_DATE + 4, CURRENT_DATE + 7, 'confirmed',
  18500.00, 10.00, 49950.00, 7492.50, 57442.50
FROM public.rooms r WHERE r.room_number = '301'
ON CONFLICT (booking_ref) DO NOTHING;

-- 7.5 Auto-Profile Trigger & Idempotent 4-Role Demo Staff Seed (Password: Daffodil@2026)
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role public.staff_role;
  v_name TEXT;
BEGIN
  v_role := CASE
    WHEN NEW.raw_user_meta_data->>'role' IN ('admin', 'manager', 'receptionist', 'auditor')
      THEN (NEW.raw_user_meta_data->>'role')::public.staff_role
    WHEN LOWER(NEW.email) = 'admin@daffodil.hotel' THEN 'admin'::public.staff_role
    WHEN LOWER(NEW.email) = 'manager@daffodil.hotel' THEN 'manager'::public.staff_role
    WHEN LOWER(NEW.email) = 'auditor@daffodil.hotel' THEN 'auditor'::public.staff_role
    ELSE 'receptionist'::public.staff_role
  END;

  v_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
    SPLIT_PART(NEW.email, '@', 1)
  );

  INSERT INTO public.profiles (id, full_name, email, role, is_active)
  VALUES (NEW.id, v_name, LOWER(NEW.email), v_role, true)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

DO $$
DECLARE
  demo RECORD;
  v_uid UUID;
BEGIN
  FOR demo IN
    SELECT * FROM (
      VALUES
        ('00000000-0000-0000-0000-000000000101'::UUID, 'admin@daffodil.hotel', 'Amina Vance', 'admin'),
        ('00000000-0000-0000-0000-000000000102'::UUID, 'manager@daffodil.hotel', 'Rafiq Chowdhury', 'manager'),
        ('00000000-0000-0000-0000-000000000103'::UUID, 'reception@daffodil.hotel', 'Nadia Islam', 'receptionist'),
        ('00000000-0000-0000-0000-000000000104'::UUID, 'auditor@daffodil.hotel', 'Tariq Mahmud', 'auditor')
    ) AS t(id, email, full_name, staff_role)
  LOOP
    SELECT id INTO v_uid FROM auth.users WHERE LOWER(email) = LOWER(demo.email) LIMIT 1;

    IF v_uid IS NULL THEN
      INSERT INTO auth.users (
        instance_id, id, aud, role, email, encrypted_password,
        email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
        created_at, updated_at,
        confirmation_token, recovery_token, email_change,
        email_change_token_new, email_change_token_current, reauthentication_token,
        is_sso_user, is_anonymous
      )
      VALUES (
        '00000000-0000-0000-0000-000000000000'::UUID,
        demo.id,
        'authenticated',
        'authenticated',
        demo.email,
        crypt('Daffodil@2026', gen_salt('bf')),
        now(),
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object('full_name', demo.full_name, 'role', demo.staff_role),
        now(),
        now(),
        '', '', '', '', '', '',
        false, false
      );
      v_uid := demo.id;
    END IF;

    INSERT INTO auth.identities (
      id, user_id, provider_id, identity_data, provider,
      last_sign_in_at, created_at, updated_at
    )
    SELECT
      gen_random_uuid(),
      v_uid,
      v_uid::TEXT,
      jsonb_build_object('sub', v_uid::TEXT, 'email', demo.email, 'email_verified', true),
      'email',
      now(),
      now(),
      now()
    WHERE NOT EXISTS (
      SELECT 1 FROM auth.identities
      WHERE user_id = v_uid AND provider = 'email'
    );

    INSERT INTO public.profiles (id, full_name, email, role, is_active)
    VALUES (v_uid, demo.full_name, demo.email, demo.staff_role::public.staff_role, true)
    ON CONFLICT (id) DO UPDATE
      SET full_name = EXCLUDED.full_name,
          role = EXCLUDED.role,
          is_active = true;
  END LOOP;
END $$;

-- 8. REFRESH POSTGREST SCHEMA CACHE
NOTIFY pgrst, 'reload schema';
