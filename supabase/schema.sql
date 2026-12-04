-- Prime Cargo Flow: shipments table (run in the Supabase SQL editor).
CREATE TABLE IF NOT EXISTS public.shipments (
  id TEXT PRIMARY KEY,
  service TEXT DEFAULT '',
  origin TEXT DEFAULT '',
  destination TEXT DEFAULT '',
  eta TEXT DEFAULT '',
  weight TEXT DEFAULT '',
  status TEXT DEFAULT 'PENDING',
  shipper_name TEXT DEFAULT '',
  shipper_phone TEXT DEFAULT '',
  shipper_email TEXT DEFAULT '',
  shipper_address TEXT DEFAULT '',
  receiver_name TEXT DEFAULT '',
  receiver_phone TEXT DEFAULT '',
  receiver_email TEXT DEFAULT '',
  receiver_address TEXT DEFAULT '',
  ship_date TEXT DEFAULT '',
  delivery_time TEXT DEFAULT '',
  piece_type TEXT DEFAULT '',
  description TEXT DEFAULT '',
  events JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read" ON public.shipments
  FOR SELECT USING (true);

CREATE POLICY "Allow authenticated full access" ON public.shipments
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow anon write" ON public.shipments
  FOR ALL USING (true) WITH CHECK (true);
