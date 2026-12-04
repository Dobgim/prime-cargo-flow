import { createClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './config';
import type { InvoicePayment, Movement, Shipment, TrackingEvent } from './types';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Local cache, used only if Supabase cannot be reached.
const CACHE_KEY = 'prime_cargo_flow_shipments';

interface ShipmentRow {
  id: string;
  service: string | null;
  origin: string | null;
  destination: string | null;
  eta: string | null;
  weight: string | null;
  status: string | null;
  shipper_name: string | null;
  shipper_phone: string | null;
  shipper_email: string | null;
  shipper_address: string | null;
  receiver_name: string | null;
  receiver_phone: string | null;
  receiver_email: string | null;
  receiver_address: string | null;
  ship_date: string | null;
  delivery_time: string | null;
  piece_type: string | null;
  description: string | null;
  events: unknown[] | null;
}

// The package position is kept as one hidden entry in the `events` JSON array,
// so no database change is needed. It never reaches the timeline or the editor.
const MOVEMENT_KEY = '__movement';
const INVOICE_KEY = '__invoice';

function splitEvents(raw: unknown[] | null): { events: TrackingEvent[]; movement?: Movement; invoiceTotal: number; payments: InvoicePayment[] } {
  const events: TrackingEvent[] = [];
  let movement: Movement | undefined;
  let invoiceTotal = 0;
  let payments: InvoicePayment[] = [];
  for (const e of Array.isArray(raw) ? raw : []) {
    if (e && typeof e === 'object' && MOVEMENT_KEY in e) {
      movement = (e as Record<string, Movement>)[MOVEMENT_KEY];
    } else if (e && typeof e === 'object' && INVOICE_KEY in e) {
      const invoice = (e as Record<string, { total?: number; payments?: InvoicePayment[] }>)[INVOICE_KEY];
      invoiceTotal = Number.isFinite(invoice?.total) ? Math.max(0, invoice.total ?? 0) : 0;
      payments = Array.isArray(invoice?.payments) ? invoice.payments : [];
    } else {
      events.push(e as TrackingEvent);
    }
  }
  return { events, movement, invoiceTotal, payments };
}

function toRow(s: Shipment): ShipmentRow {
  return {
    id: s.id,
    service: s.service || '',
    origin: s.origin || '',
    destination: s.destination || '',
    eta: s.eta || '',
    weight: s.weight || '',
    status: s.status || 'PENDING',
    shipper_name: s.shipperName || '',
    shipper_phone: s.shipperPhone || '',
    shipper_email: s.shipperEmail || '',
    shipper_address: s.shipperAddress || '',
    receiver_name: s.receiverName || '',
    receiver_phone: s.receiverPhone || '',
    receiver_email: s.receiverEmail || '',
    receiver_address: s.receiverAddress || '',
    ship_date: s.shipDate || '',
    delivery_time: s.deliveryTime || '',
    piece_type: s.pieceType || '',
    description: s.description || '',
    events: [
      ...(s.events || []),
      ...(s.movement ? [{ [MOVEMENT_KEY]: s.movement }] : []),
      { [INVOICE_KEY]: { total: s.invoiceTotal ?? 0, payments: s.payments ?? [] } },
    ],
  };
}

function fromRow(r: ShipmentRow): Shipment {
  const { events, movement, invoiceTotal, payments } = splitEvents(r.events);
  return {
    id: r.id,
    service: r.service ?? '',
    origin: r.origin ?? '',
    destination: r.destination ?? '',
    eta: r.eta ?? '',
    weight: r.weight ?? '',
    status: r.status ?? 'PENDING',
    shipperName: r.shipper_name ?? '',
    shipperPhone: r.shipper_phone ?? '',
    shipperEmail: r.shipper_email ?? '',
    shipperAddress: r.shipper_address ?? '',
    receiverName: r.receiver_name ?? '',
    receiverPhone: r.receiver_phone ?? '',
    receiverEmail: r.receiver_email ?? '',
    receiverAddress: r.receiver_address ?? '',
    shipDate: r.ship_date ?? '',
    deliveryTime: r.delivery_time ?? '',
    pieceType: r.piece_type ?? '',
    description: r.description ?? '',
    invoiceTotal,
    payments,
    events,
    movement,
  };
}

function readCache(): Shipment[] {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || '[]') as Shipment[];
    return Array.isArray(cached)
      ? cached.map((shipment) => ({
          ...shipment,
          invoiceTotal: Number.isFinite(shipment.invoiceTotal) ? shipment.invoiceTotal : 0,
          payments: Array.isArray(shipment.payments) ? shipment.payments : [],
          events: Array.isArray(shipment.events) ? shipment.events : [],
        }))
      : [];
  } catch {
    return [];
  }
}

function writeCache(list: Shipment[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(list));
  } catch {
    /* storage full or unavailable */
  }
}

export async function getAllShipments(): Promise<Shipment[]> {
  const { data, error } = await supabase
    .from('shipments')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    console.warn('Supabase fetch failed, using local cache:', error.message);
    return readCache();
  }
  const list = (data as ShipmentRow[]).map(fromRow);
  writeCache(list);
  return list;
}

export async function getShipment(id: string): Promise<Shipment | null> {
  const clean = id.trim();
  if (!clean) return null;
  const { data, error } = await supabase
    .from('shipments')
    .select('*')
    .ilike('id', clean)
    .maybeSingle();
  if (error) {
    console.warn('Supabase lookup failed, using local cache:', error.message);
    return readCache().find((s) => s.id.toUpperCase() === clean.toUpperCase()) ?? null;
  }
  return data ? fromRow(data as ShipmentRow) : null;
}

function withTimeout<T>(p: PromiseLike<T>, ms: number, msg: string): Promise<T> {
  return Promise.race([Promise.resolve(p), new Promise<never>((_, reject) => setTimeout(() => reject(new Error(msg)), ms))]);
}

export async function saveShipment(shipment: Shipment): Promise<void> {
  const { error } = await withTimeout(
    supabase.from('shipments').upsert(toRow(shipment), { onConflict: 'id' }),
    8000,
    'Database request timed out. Check your connection and try again.',
  );
  if (error) throw new Error(error.message);
  // Keep the local cache in step so the dashboard updates even if a reload is slow.
  const cache = readCache().filter((s) => s.id.toUpperCase() !== shipment.id.toUpperCase());
  writeCache([shipment, ...cache]);
}

export async function deleteShipment(id: string): Promise<void> {
  const { error } = await supabase.from('shipments').delete().ilike('id', id);
  if (error) throw new Error(error.message);
}

export function generateTrackingId(): string {
  const year = new Date().getFullYear();
  const a = Math.random().toString(36).substring(2, 6).toUpperCase();
  const b = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `PC-${year}-${a}${b}`;
}

// ---------- Admin auth (same behaviour as the previous site) ----------
const SESSION_KEY = 'admin_authenticated';

export async function loginAdmin(user: string, pass: string): Promise<boolean> {
  let ok = false;
  // Legacy built-in login kept so existing access keeps working.
  if (user === 'admin' && pass === 'admin123') ok = true;
  if (!ok) {
    const email = user.includes('@') ? user : `${user}@primecargoflow.com`;
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    ok = !error;
  }
  if (ok) sessionStorage.setItem(SESSION_KEY, 'true');
  return ok;
}

export async function logoutAdmin() {
  await supabase.auth.signOut().catch(() => undefined);
  sessionStorage.removeItem(SESSION_KEY);
}

export async function hasAdminSession(): Promise<boolean> {
  if (sessionStorage.getItem(SESSION_KEY) === 'true') return true;
  const { data } = await supabase.auth.getSession();
  if (data.session) {
    sessionStorage.setItem(SESSION_KEY, 'true');
    return true;
  }
  return false;
}
