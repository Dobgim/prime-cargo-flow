-- Prime Cargo Flow: Neon Postgres schema.
-- The API creates this table automatically on first use; this file is for reference
-- or for running by hand in the Neon SQL Editor.
CREATE TABLE IF NOT EXISTS shipments (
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
