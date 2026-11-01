/*
# Create orders table for KantinFast pre-order system

1. Overview
- This is a single-tenant, no-auth app. Students place pre-orders at campus cafeteria stalls
  without needing to sign in. There is no sign-in screen and no user accounts.
- Policies therefore target `anon, authenticated` so the anon-key frontend can read/write.

2. New Tables
- `orders`
  - `id` (uuid, primary key)
  - `queue_code` (text, unique) — human-readable queue number e.g. "KF-042"
  - `stall_id` (text, not null) — identifier of the chosen stall
  - `stall_name` (text, not null) — denormalized stall display name
  - `items` (jsonb, not null) — array of ordered items {menu_id, name, price, qty, image}
  - `pickup_option` (text, not null) — "now" or "later"
  - `notes` (text, nullable) — optional order notes from student
  - `customer_name` (text, not null) — full name or nickname
  - `customer_nim` (text, not null) — student ID number (NIM)
  - `customer_wa` (text, nullable) — optional WhatsApp number
  - `payment_method` (text, not null) — "cash" or "qris"
  - `total_amount` (integer, not null) — total price in IDR
  - `status` (text, not null, default 'received') — received | cooking | ready
  - `created_at` (timestamptz, default now())

3. Security
- Enable RLS on `orders`.
- Grant CRUD to `anon, authenticated` (no-auth app, anon-key client must operate).
- Allow anon + authenticated CRUD — data is intentionally shared/public for demo.
- `queue_code` uniqueness prevents duplicate queue numbers.
*/
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_code text UNIQUE NOT NULL,
  stall_id text NOT NULL,
  stall_name text NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  pickup_option text NOT NULL DEFAULT 'now',
  notes text,
  customer_name text NOT NULL,
  customer_nim text NOT NULL,
  customer_wa text,
  payment_method text NOT NULL DEFAULT 'cash',
  total_amount integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'received',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON orders TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_orders" ON orders;
CREATE POLICY "anon_select_orders" ON orders FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_orders" ON orders;
CREATE POLICY "anon_insert_orders" ON orders FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_orders" ON orders;
CREATE POLICY "anon_update_orders" ON orders FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_orders" ON orders;
CREATE POLICY "anon_delete_orders" ON orders FOR DELETE
  TO anon, authenticated USING (true);
