-- Run this once in the Supabase SQL editor (Dashboard > SQL Editor > New query > Run).
-- Fixes: invoice on the Track page showing "Not provided" for the customer and receiver.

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
