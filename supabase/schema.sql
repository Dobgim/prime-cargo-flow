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

DROP POLICY IF EXISTS "Allow public read" ON public.shipments;
DROP POLICY IF EXISTS "Allow authenticated full access" ON public.shipments;
DROP POLICY IF EXISTS "Allow anon write" ON public.shipments;
DROP POLICY IF EXISTS "Admins can read shipments" ON public.shipments;
DROP POLICY IF EXISTS "Admins can create shipments" ON public.shipments;
DROP POLICY IF EXISTS "Admins can update shipments" ON public.shipments;
DROP POLICY IF EXISTS "Admins can delete shipments" ON public.shipments;

REVOKE ALL ON TABLE public.shipments FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.shipments TO authenticated;

CREATE POLICY "Admins can read shipments" ON public.shipments
  FOR SELECT TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admins can create shipments" ON public.shipments
  FOR INSERT TO authenticated
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admins can update shipments" ON public.shipments
  FOR UPDATE TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admins can delete shipments" ON public.shipments
  FOR DELETE TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Public tracking uses a single-ID lookup (exact tracking ID, no listing).
-- It returns the sender and receiver details so the invoice on the Track page
-- shows what was entered in the admin dashboard.
CREATE OR REPLACE FUNCTION public.get_public_shipment(shipment_id text)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT jsonb_build_object(
    'id', s.id,
    'service', COALESCE(s.service, ''),
    'origin', COALESCE(s.origin, ''),
    'destination', COALESCE(s.destination, ''),
    'eta', COALESCE(s.eta, ''),
    'weight', COALESCE(s.weight, ''),
    'status', COALESCE(s.status, 'PENDING'),
    'shipper_name', COALESCE(s.shipper_name, ''),
    'shipper_phone', COALESCE(s.shipper_phone, ''),
    'shipper_email', COALESCE(s.shipper_email, ''),
    'shipper_address', COALESCE(s.shipper_address, ''),
    'receiver_name', COALESCE(s.receiver_name, ''),
    'receiver_phone', COALESCE(s.receiver_phone, ''),
    'receiver_email', COALESCE(s.receiver_email, ''),
    'receiver_address', COALESCE(s.receiver_address, ''),
    'ship_date', COALESCE(s.ship_date, ''),
    'delivery_time', COALESCE(s.delivery_time, ''),
    'piece_type', COALESCE(s.piece_type, ''),
    'description', COALESCE(s.description, ''),
    'events',
      COALESCE((
        SELECT jsonb_agg(e.event ORDER BY e.ordinality)
        FROM jsonb_array_elements(COALESCE(s.events, '[]'::jsonb))
          WITH ORDINALITY AS e(event, ordinality)
        WHERE NOT (e.event ? '__invoice')
      ), '[]'::jsonb)
      ||
      jsonb_build_array(jsonb_build_object(
        '__invoice', jsonb_build_object(
          'total', COALESCE((
            SELECT e.event -> '__invoice' -> 'total'
            FROM jsonb_array_elements(COALESCE(s.events, '[]'::jsonb)) AS e(event)
            WHERE e.event ? '__invoice'
            LIMIT 1
          ), '0'::jsonb),
          'payments', COALESCE((
            SELECT jsonb_agg(jsonb_build_object(
              'id', p.payment -> 'id',
              'date', p.payment -> 'date',
              'amount', COALESCE(p.payment -> 'amount', '0'::jsonb),
              'method', COALESCE(p.payment -> 'method', '""'::jsonb),
              'note', ''
            ))
            FROM jsonb_array_elements(COALESCE((
              SELECT e.event -> '__invoice' -> 'payments'
              FROM jsonb_array_elements(COALESCE(s.events, '[]'::jsonb)) AS e(event)
              WHERE e.event ? '__invoice'
              LIMIT 1
            ), '[]'::jsonb)) AS p(payment)
          ), '[]'::jsonb)
        )
      ))
  )
  FROM public.shipments AS s
  WHERE s.id = $1
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_public_shipment(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_shipment(text) TO anon, authenticated;

-- Set app_metadata.role to "admin" only for the intended operator in Supabase Auth.
