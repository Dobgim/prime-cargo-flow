// Shipment data and admin login, served by the Node.js API in /api (Neon Postgres).
import type { InvoicePayment, Movement, Shipment, TrackingEvent } from './types';

async function api<T>(path: string, init: RequestInit = {}, timeoutMs = 15000): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(path, {
      ...init,
      credentials: 'same-origin',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
    });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Database request timed out. Check your connection and try again.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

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
  const { shipments } = await api<{ shipments: ShipmentRow[] }>('/api/shipments');
  return shipments.map(fromRow);
}

/** Public lookup used by the Track page. */
export async function getShipment(id: string): Promise<Shipment | null> {
  const clean = id.trim();
  if (!clean) return null;
  const { shipment } = await api<{ shipment: ShipmentRow | null }>(`/api/track?id=${encodeURIComponent(clean)}`);
  return shipment ? fromRow(shipment) : null;
}

export async function getAdminShipment(id: string): Promise<Shipment | null> {
  const clean = id.trim();
  if (!clean) return null;
  const { shipment } = await api<{ shipment: ShipmentRow | null }>(`/api/shipments?id=${encodeURIComponent(clean)}`);
  return shipment ? fromRow(shipment) : null;
}

export async function saveShipment(shipment: Shipment): Promise<void> {
  await api('/api/shipments', { method: 'PUT', body: JSON.stringify(toRow(shipment)) });
}

export async function deleteShipment(id: string): Promise<void> {
  await api(`/api/shipments?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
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
  try {
    await api('/api/auth?action=login', { method: 'POST', body: JSON.stringify({ user, password: pass }) });
    return true;
  } catch (err) {
    if (err instanceof Error && /invalid username or password/i.test(err.message)) return false;
    throw err;
  }
}

export async function logoutAdmin() {
  await api('/api/auth?action=logout', { method: 'POST' });
}

export async function hasAdminSession(): Promise<boolean> {
  const { admin } = await api<{ admin: boolean }>('/api/auth');
  return admin;
}
