// Public tracking lookup: GET /api/track?id=PC-2026-XXXXXXX -> { shipment: Row | null }
// Only an exact tracking ID returns a shipment; nothing can be listed.
// Internal payment notes are removed; everything shown on the invoice is returned.
import { db } from '../server/db.js';
import { queryId, route } from '../server/http.js';

function hidePaymentNotes(events) {
  return (Array.isArray(events) ? events : []).map((e) => {
    if (!e || typeof e !== 'object' || !('__invoice' in e)) return e;
    const inv = e.__invoice || {};
    const payments = Array.isArray(inv.payments) ? inv.payments.map((p) => ({ ...p, note: '' })) : [];
    return { __invoice: { ...inv, payments } };
  });
}

export default route(['GET'], async (req, res) => {
  const id = queryId(req);
  if (!/^[A-Za-z0-9-]{1,64}$/.test(id)) return res.status(200).json({ shipment: null });
  const sql = await db();
  const rows = await sql`SELECT * FROM shipments WHERE upper(id) = upper(${id}) LIMIT 1`;
  const row = rows[0];
  if (!row) return res.status(200).json({ shipment: null });
  const { created_at, updated_at, ...rest } = row;
  return res.status(200).json({ shipment: { ...rest, events: hidePaymentNotes(row.events) } });
});
