// Admin sign-in for the operations portal.
// The administrator's email and password live in environment variables
// (ADMIN_EMAIL, ADMIN_PASSWORD); AUTH_SECRET signs the session cookie.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE = 'pcf_admin';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/**
 * Key that signs admin sessions. AUTH_SECRET is preferred; without it, a key is
 * derived from server-only secrets (admin password and database URL), so login
 * still works. Changing any of them signs everyone out.
 */
function secret() {
  const s = process.env.AUTH_SECRET || '';
  if (s.length >= 32) return s;
  const pass = process.env.ADMIN_PASSWORD || '';
  const dbUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
  if (!pass) {
    const err = new Error('Server login is not configured. Set ADMIN_PASSWORD.');
    err.status = 503;
    throw err;
  }
  return createHash('sha256').update(`pcf-session|${process.env.ADMIN_EMAIL}|${pass}|${dbUrl}|${s}`).digest('hex');
}

const b64 = (buf) => Buffer.from(buf).toString('base64url');
const sign = (data) => createHmac('sha256', secret()).update(data).digest('base64url');

function sameText(a, b) {
  // Hash both so the comparison is constant-time whatever the lengths.
  const ha = createHash('sha256').update(String(a)).digest();
  const hb = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(ha, hb);
}

/** True when the username (full email or the part before @) and password match the configured admin. */
export function checkCredentials(user, password) {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const pass = process.env.ADMIN_PASSWORD || '';
  if (!email || !pass) {
    const err = new Error('Server login is not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD.');
    err.status = 503;
    throw err;
  }
  const u = String(user || '').trim().toLowerCase();
  const userOk = sameText(u, email) || sameText(u, email.split('@')[0]);
  const passOk = sameText(password || '', pass);
  return userOk && passOk;
}

export function createSessionCookie(req) {
  const payload = b64(JSON.stringify({ sub: process.env.ADMIN_EMAIL, exp: Math.floor(Date.now() / 1000) + MAX_AGE }));
  const token = `${payload}.${sign(payload)}`;
  return cookie(req, token, MAX_AGE);
}

export function clearSessionCookie(req) {
  return cookie(req, '', 0);
}

function cookie(req, value, maxAge) {
  const host = String(req.headers.host || '');
  const local = host.startsWith('localhost') || host.startsWith('127.0.0.1');
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${local ? '' : '; Secure'}`;
}

function readCookie(req, name) {
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}

/** True when the request carries a valid, unexpired admin session. */
export function isAdmin(req) {
  const token = readCookie(req, COOKIE);
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expected = sign(payload);
  if (expected.length !== sig.length || !timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return false;
  try {
    const { sub, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return exp > Date.now() / 1000 && sub === process.env.ADMIN_EMAIL;
  } catch {
    return false;
  }
}

export function requireAdmin(req) {
  if (!isAdmin(req)) {
    const err = new Error('Please sign in again.');
    err.status = 401;
    throw err;
  }
}
