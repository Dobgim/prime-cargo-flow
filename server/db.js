// Neon Postgres connection and the shipments table.
// Vercel's Neon integration sets DATABASE_URL (and POSTGRES_URL); either works.
import { neon } from '@neondatabase/serverless';

export const SHIPMENT_COLUMNS = [
  'id',
  'service',
  'origin',
  'destination',
  'eta',
  'weight',
  'status',
  'shipper_name',
  'shipper_phone',
  'shipper_email',
  'shipper_address',
  'receiver_name',
  'receiver_phone',
  'receiver_email',
  'receiver_address',
  'ship_date',
  'delivery_time',
  'piece_type',
  'description',
];

export const SCHEMA_SQL = `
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
)`;

export function databaseUrl() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
}

let sql;
let ready;

/** Returns the query function, creating the table on first use. */
export async function db() {
  const url = databaseUrl();
  if (!url) {
    const err = new Error('Database is not configured. Set DATABASE_URL (connect Neon to the Vercel project).');
    err.status = 503;
    throw err;
  }
  sql ??= neon(url);
  ready ??= sql.query(SCHEMA_SQL).catch((e) => {
    ready = undefined;
    throw e;
  });
  await ready;
  return sql;
}

const MAX_TEXT = 5000;
const MAX_EVENTS_BYTES = 200_000;

/** Validates a shipment row sent by the admin page and returns a clean copy. */
export function cleanRow(input) {
  if (!input || typeof input !== 'object') throw badRequest('Missing shipment data.');
  const id = typeof input.id === 'string' ? input.id.trim() : '';
  if (!/^[A-Za-z0-9-]{1,64}$/.test(id)) throw badRequest('Invalid tracking ID.');
  const row = { id };
  for (const col of SHIPMENT_COLUMNS.slice(1)) {
    const v = input[col];
    row[col] = v == null ? '' : String(v).slice(0, MAX_TEXT);
  }
  if (!row.status) row.status = 'PENDING';
  const events = Array.isArray(input.events) ? input.events : [];
  const json = JSON.stringify(events);
  if (json.length > MAX_EVENTS_BYTES) throw badRequest('Tracking history is too large.');
  row.events = json;
  return row;
}

export function badRequest(message) {
  const err = new Error(message);
  err.status = 400;
  return err;
}

/** Insert or update one shipment. `overwrite: false` keeps an existing row unchanged. */
export async function upsertShipment(sql, row, { overwrite = true, createdAt } = {}) {
  const r = cleanRow(row);
  const created = createdAt ?? null;
  if (overwrite) {
    await sql`
      INSERT INTO shipments (id, service, origin, destination, eta, weight, status,
        shipper_name, shipper_phone, shipper_email, shipper_address,
        receiver_name, receiver_phone, receiver_email, receiver_address,
        ship_date, delivery_time, piece_type, description, events, created_at, updated_at)
      VALUES (${r.id}, ${r.service}, ${r.origin}, ${r.destination}, ${r.eta}, ${r.weight}, ${r.status},
        ${r.shipper_name}, ${r.shipper_phone}, ${r.shipper_email}, ${r.shipper_address},
        ${r.receiver_name}, ${r.receiver_phone}, ${r.receiver_email}, ${r.receiver_address},
        ${r.ship_date}, ${r.delivery_time}, ${r.piece_type}, ${r.description}, ${r.events}::jsonb,
        COALESCE(${created}::timestamptz, now()), now())
      ON CONFLICT (id) DO UPDATE SET
        service = EXCLUDED.service, origin = EXCLUDED.origin, destination = EXCLUDED.destination,
        eta = EXCLUDED.eta, weight = EXCLUDED.weight, status = EXCLUDED.status,
        shipper_name = EXCLUDED.shipper_name, shipper_phone = EXCLUDED.shipper_phone,
        shipper_email = EXCLUDED.shipper_email, shipper_address = EXCLUDED.shipper_address,
        receiver_name = EXCLUDED.receiver_name, receiver_phone = EXCLUDED.receiver_phone,
        receiver_email = EXCLUDED.receiver_email, receiver_address = EXCLUDED.receiver_address,
        ship_date = EXCLUDED.ship_date, delivery_time = EXCLUDED.delivery_time,
        piece_type = EXCLUDED.piece_type, description = EXCLUDED.description,
        events = EXCLUDED.events, updated_at = now()`;
    return true;
  }
  const rows = await sql`
    INSERT INTO shipments (id, service, origin, destination, eta, weight, status,
      shipper_name, shipper_phone, shipper_email, shipper_address,
      receiver_name, receiver_phone, receiver_email, receiver_address,
      ship_date, delivery_time, piece_type, description, events, created_at, updated_at)
    VALUES (${r.id}, ${r.service}, ${r.origin}, ${r.destination}, ${r.eta}, ${r.weight}, ${r.status},
      ${r.shipper_name}, ${r.shipper_phone}, ${r.shipper_email}, ${r.shipper_address},
      ${r.receiver_name}, ${r.receiver_phone}, ${r.receiver_email}, ${r.receiver_address},
      ${r.ship_date}, ${r.delivery_time}, ${r.piece_type}, ${r.description}, ${r.events}::jsonb,
      COALESCE(${created}::timestamptz, now()), now())
    ON CONFLICT (id) DO NOTHING
    RETURNING id`;
  return rows.length > 0;
}
