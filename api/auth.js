// POST /api/auth?action=login   { user, password }  -> sets the admin session cookie
// POST /api/auth?action=logout                       -> clears it
// GET  /api/auth                                     -> { admin: boolean }
import { checkCredentials, clearSessionCookie, createSessionCookie, isAdmin } from '../server/auth.js';
import { body, route } from '../server/http.js';

export default route(['GET', 'POST'], async (req, res) => {
  if (req.method === 'GET') return res.status(200).json({ admin: isAdmin(req) });

  const action = String(req.query?.action ?? '');
  if (action === 'logout') {
    res.setHeader('Set-Cookie', clearSessionCookie(req));
    return res.status(200).json({ ok: true });
  }
  if (action !== 'login') return res.status(400).json({ error: 'Unknown action' });

  const { user, password } = body(req);
  if (!checkCredentials(user, password)) {
    await new Promise((r) => setTimeout(r, 600)); // slow down password guessing
    return res.status(401).json({ error: 'Invalid username or password.' });
  }
  res.setHeader('Set-Cookie', createSessionCookie(req));
  return res.status(200).json({ ok: true });
});
