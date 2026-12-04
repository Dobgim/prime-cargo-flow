import { createClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './config';
import type { InvoicePayment, Movement, Shipment, TrackingEvent } from './types';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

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

export async function getAllShipments(): Promise<Shipment[]> {
  const { data, error } = await supabase
    .from('shipments')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as ShipmentRow[]).map(fromRow);
}

export async function getShipment(id: string): Promise<Shipment | null> {
  const clean = id.trim();
  if (!clean) return null;
  const { data, error } = await supabase.rpc('get_public_shipment', { shipment_id: clean });
  if (error) throw new Error(error.message);
  return data ? fromRow(data as ShipmentRow) : null;
}

export async function getAdminShipment(id: string): Promise<Shipment | null> {
  const clean = id.trim();
  if (!clean) return null;
  const { data, error } = await supabase.from('shipments').select('*').ilike('id', clean).maybeSingle();
  if (error) throw new Error(error.message);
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
}

export async function deleteShipment(id: string): Promise<void> {
  const { error } = await supabase.from('shipments').delete().ilike('id', id);
  if (error) throw new Error(error.message);
}

export function generateTrackingId(): string {
  const year = new Date().getFullYear();
  const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let suffix = '';
  while (suffix.length < 7) {
    const random = crypto.getRandomValues(new Uint8Array(16));
    for (const byte of random) {
      if (byte < 252) suffix += alphabet[byte % alphabet.length];
      if (suffix.length === 7) break;
    }
  }
  return `PC-${year}-${suffix}`;
}

export async function loginAdmin(user: string, pass: string): Promise<boolean> {
  const email = user.includes('@') ? user : `${user}@primecargoflow.com`;
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass });
  if (error) return false;
  if (data.user.app_metadata?.role === 'admin') return true;
  await supabase.auth.signOut();
  return false;
}

export async function logoutAdmin() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function hasAdminSession(): Promise<boolean> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new Error(error.message);
  return data.session?.user.app_metadata?.role === 'admin';
}
