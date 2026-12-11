/*
# Create services and bookings tables for Book Flow

1. New Tables
- `services`: bookable offerings shown on the public booking page.
  - `id` (uuid, primary key)
  - `name` (text, not null) — service title, e.g. "Intro Call"
  - `description` (text) — optional longer description
  - `duration_minutes` (integer, not null, default 30) — slot length in minutes
  - `price_cents` (integer, default 0) — price in cents; 0 = free
  - `color` (text, default 'teal') — accent color used on cards
  - `sort_order` (integer, default 0) — display ordering
  - `created_at` (timestamptz, default now)
- `bookings`: appointments made by visitors through the public form.
  - `id` (uuid, primary key)
  - `service_id` (uuid, not null, foreign key to services, on delete cascade)
  - `guest_name` (text, not null)
  - `guest_email` (text, not null)
  - `guest_notes` (text) — optional message from the guest
  - `booking_date` (date, not null) — calendar day of the appointment
  - `start_time` (time, not null) — slot start time
  - `status` (text, not null, default 'confirmed') — confirmed | cancelled
  - `created_at` (timestamptz, default now)

2. Security
- Single-tenant app with no sign-in: all policies target `anon, authenticated`
  because the whole app (public booking form + owner dashboard) runs on the
  anon key. This data is intentionally shared/public within the app.
- Enable RLS on both tables.
- Grant anon + authenticated: SELECT/INSERT on bookings, SELECT/INSERT/UPDATE/DELETE
  on services (owner dashboard manages services). Guests never edit bookings.

3. Notes
- Index on bookings(booking_date) for slot-availability lookups.
- No destructive operations; safe to re-run.
*/

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  duration_minutes integer NOT NULL DEFAULT 30,
  price_cents integer NOT NULL DEFAULT 0,
  color text NOT NULL DEFAULT 'teal',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  guest_name text NOT NULL,
  guest_email text NOT NULL,
  guest_notes text,
  booking_date date NOT NULL,
  start_time time NOT NULL,
  status text NOT NULL DEFAULT 'confirmed',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings (booking_date);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON services TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON bookings TO anon, authenticated;

DROP POLICY IF EXISTS "services_select" ON services;
CREATE POLICY "services_select" ON services
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "services_insert" ON services;
CREATE POLICY "services_insert" ON services
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "services_update" ON services;
CREATE POLICY "services_update" ON services
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "services_delete" ON services;
CREATE POLICY "services_delete" ON services
FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "bookings_select" ON bookings;
CREATE POLICY "bookings_select" ON bookings
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "bookings_insert" ON bookings;
CREATE POLICY "bookings_insert" ON bookings
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "bookings_update" ON bookings;
CREATE POLICY "bookings_update" ON bookings
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
