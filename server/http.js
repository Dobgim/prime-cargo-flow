// Small helpers shared by the API functions in /api.

/** Wraps a handler: JSON errors, no caching, and method checks. */
export function route(methods, handler) {
  return async function (req, res) {
    res.setHeader('Cache-Control', 'no-store');
    if (!methods.includes(req.method)) {
      res.setHeader('Allow', methods.join(', '));
      return res.status(405).json({ error: 'Method not allowed' });
    }
    try {
      await handler(req, res);
    } catch (err) {
      const status = err.status || 500;
      if (status >= 500) console.error(err);
      res.status(status).json({ error: status >= 500 && !err.status ? 'Server error. Please try again.' : err.message });
    }
  };
}

export function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body) {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return {};
}

export const queryId = (req) => String(req.query?.id ?? '').trim();
