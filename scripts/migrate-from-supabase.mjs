// One-time copy of every shipment from the old Supabase database into Neon.
//
//   npm run migrate:supabase              copy; shipments already in Neon are left as they are
//   npm run migrate:supabase -- --overwrite   copy and replace any that already exist in Neon
//
// Reads these from .env.local (or the environment):
//   DATABASE_URL                Neon connection string (from Vercel > Storage > Neon > .env.local tab)
//   SUPABASE_URL                old project URL (defaults to the one the site used)
//   SUPABASE_ANON_KEY           old public key (defaults to the one the site used)
//   and EITHER
//   SUPABASE_SERVICE_ROLE_KEY   Supabase > Project Settings > API keys > service_role
//   OR
//   SUPABASE_ADMIN_EMAIL + SUPABASE_ADMIN_PASSWORD   the admin login you used on the old site
//
// Supabase is only read, never changed. A full JSON backup is written to backups/ first.
import { mkdirSync, writeFileSync } from 'node:fs';
import { db, upsertShipment } from '../server/db.js';

const DEFAULT_URL = 'https://cntxycpcxmjzeoeahbwu.supabase.co';
const DEFAULT_ANON =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNudHh5Y3BjeG1qemVvZWFoYnd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYxOTIxMTAsImV4cCI6MjA5MTc2ODExMH0.prJ_D82YDMIff0iVv7pEqoEiAp6nssJqykBUIlnhVIo';

const env = process.env;
const base = (env.SUPABASE_URL || DEFAULT_URL).replace(/\/$/, '');
const anon = env.SUPABASE_ANON_KEY || DEFAULT_ANON;
const overwrite = process.argv.includes('--overwrite');

function fail(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}

async function supabaseToken() {
  if (env.SUPABASE_SERVICE_ROLE_KEY) return { apikey: env.SUPABASE_SERVICE_ROLE_KEY, token: env.SUPABASE_SERVICE_ROLE_KEY };
  if (!env.SUPABASE_ADMIN_EMAIL || !env.SUPABASE_ADMIN_PASSWORD) {
    fail('Set SUPABASE_SERVICE_ROLE_KEY, or SUPABASE_ADMIN_EMAIL and SUPABASE_ADMIN_PASSWORD, in .env.local.');
  }
  const res = await fetch(`${base}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: anon, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: env.SUPABASE_ADMIN_EMAIL, password: env.SUPABASE_ADMIN_PASSWORD }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) fail(`Supabase sign-in failed: ${data.error_description || data.msg || res.status}`);
  return { apikey: anon, token: data.access_token };
}

async function readAllShipments({ apikey, token }) {
  const all = [];
  const page = 500;
  for (let from = 0; ; from += page) {
    const res = await fetch(`${base}/rest/v1/shipments?select=*&order=created_at.asc`, {
      headers: { apikey, Authorization: `Bearer ${token}`, Range: `${from}-${from + page - 1}`, 'Range-Unit': 'items' },
    });
    if (!res.ok) fail(`Reading shipments from Supabase failed (${res.status}): ${await res.text()}`);
    const rows = await res.json();
    all.push(...rows);
    if (rows.length < page) break;
  }
  return all;
}

if (!env.DATABASE_URL && !env.POSTGRES_URL) fail('Set DATABASE_URL (your Neon connection string) in .env.local.');

console.log(`Reading shipments from Supabase (${base}) ...`);
const rows = await readAllShipments(await supabaseToken());
console.log(`Found ${rows.length} shipment(s).`);
if (rows.length === 0) {
  console.log('Nothing to copy. If you expected shipments, check that the login above is the admin account (app_metadata.role = "admin") or use the service_role key.');
  process.exit(0);
}

mkdirSync('backups', { recursive: true });
const file = `backups/supabase-shipments-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
writeFileSync(file, JSON.stringify(rows, null, 2));
console.log(`Backup saved to ${file}`);

const sql = await db();
let copied = 0;
let skipped = 0;
for (const row of rows) {
  const inserted = await upsertShipment(sql, row, { overwrite, createdAt: row.created_at || null });
  if (inserted) copied++;
  else skipped++;
}
const [{ count }] = await sql`SELECT count(*)::int AS count FROM shipments`;
console.log(`\n✔ Copied ${copied} shipment(s) to Neon${skipped ? `, kept ${skipped} that were already there (use --overwrite to replace them)` : ''}.`);
console.log(`Neon now holds ${count} shipment(s).`);
