// Admin-only shipment management.
// GET    /api/shipments          -> { shipments: Row[] } newest first
// GET    /api/shipments?id=X     -> { shipment: Row | null }
// PUT    /api/shipments          body: Row -> create or update
// DELETE /api/shipments?id=X
import { requireAdmin } from '../server/auth.js';
import { db, upsertShipment } from '../server/db.js';
import { body, queryId, route } from '../server/http.js';

export default route(['GET', 'PUT', 'DELETE'], async (req, res) => {
  requireAdmin(req);
  const sql = await db();
  const id = queryId(req);

  if (req.method === 'GET') {
    if (id) {
      const rows = await sql`SELECT * FROM shipments WHERE upper(id) = upper(${id}) LIMIT 1`;
      return res.status(200).json({ shipment: rows[0] ?? null });
    }
    const rows = await sql`SELECT * FROM shipments ORDER BY created_at DESC`;
    return res.status(200).json({ shipments: rows });
  }

  if (req.method === 'PUT') {
    await upsertShipment(sql, body(req));
    return res.status(200).json({ ok: true });
  }

  if (!id) return res.status(400).json({ error: 'Missing tracking ID.' });
  await sql`DELETE FROM shipments WHERE upper(id) = upper(${id})`;
  return res.status(200).json({ ok: true });
});
