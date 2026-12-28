import { authenticated, passwordMatches, sameSite, sessionCookie } from '../server/order-auth.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method === 'GET') return res.json({ authenticated: await authenticated(req) });
  if (!sameSite(req)) return res.status(403).end();
  if (!['POST', 'DELETE'].includes(req.method)) return res.status(405).end();
  const login = req.method === 'POST';
  if (login && !passwordMatches(req.body?.password)) return res.status(401).end();
  res.setHeader('Set-Cookie', await sessionCookie(login));
  return res.status(204).end();
}
