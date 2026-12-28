import { createHash, timingSafeEqual } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';

const cookieName = '__Host-truck-admin';
const secret = () => new TextEncoder().encode(process.env.TRUCK_ADMIN_PASSWORD || '');

export function passwordMatches(input) {
  const expected = process.env.TRUCK_ADMIN_PASSWORD;
  if (!expected || typeof input !== 'string' || input.length > 256) return false;
  const digest = text => createHash('sha256').update(text).digest();
  return timingSafeEqual(digest(input), digest(expected));
}

export async function authenticated(req) {
  const token = (req.headers.cookie || '').split('; ').find(c => c.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  if (!token || !process.env.TRUCK_ADMIN_PASSWORD) return false;
  try {
    await jwtVerify(token, secret(), { algorithms: ['HS256'], audience: 'truck-admin', issuer: 'truck-depot' });
    return true;
  } catch { return false; }
}

export async function sessionCookie(login) {
  const token = login ? await new SignJWT({}).setProtectedHeader({ alg: 'HS256' })
    .setAudience('truck-admin').setIssuer('truck-depot').setIssuedAt().setExpirationTime('8h').sign(secret()) : '';
  return cookieName + '=' + token + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + (login ? 28800 : 0);
}

export function sameSite(req) {
  return req.headers.origin === 'https://' + req.headers.host;
}
