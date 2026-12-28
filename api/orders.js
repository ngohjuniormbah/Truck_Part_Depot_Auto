import { createHash, randomUUID } from 'node:crypto';
import { get, put, list, del, BlobPreconditionFailedError } from '@vercel/blob';
import { authenticated, sameSite } from '../server/order-auth.js';
import { parseOrder, validId } from '../server/order-input.js';

const folder = 'orders/';
const pathFor = id => folder + id + '.json';
const options = { access: 'private', contentType: 'application/json', addRandomSuffix: false };
async function read(path) {
  const result = await get(path, { access: 'private', useCache: false });
  return result && { record: await new Response(result.stream).json(), etag: result.blob.etag };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET' && !sameSite(req)) return res.status(403).end();
  try {
    if (req.method === 'POST') {
      if (!req.body || JSON.stringify(req.body).length > 48000) return res.status(413).end();
      let order;
      try { order = parseOrder(req.body); } catch { return res.status(400).end(); }
      const fingerprint = createHash('sha256').update(JSON.stringify(order)).digest('hex');
      order.createdAt = new Date().toISOString();
      order.trackingNumber = 'TDP-' + randomUUID().slice(0, 8).toUpperCase();
      const path = pathFor(order.id);
      try {
        await put(path, JSON.stringify({ fingerprint, order }), { ...options, allowOverwrite: false });
      } catch (error) {
        const saved = await read(path);
        if (!saved) throw error;
        if (saved.record.fingerprint !== fingerprint) return res.status(409).end();
        return res.json(saved.record.order);
      }
      return res.status(201).json(order);
    }

    if (!(await authenticated(req))) return res.status(401).end();
    if (req.method === 'GET') {
      let cursor;
      const entries = [];
      do {
        const page = await list({ prefix: folder, cursor, limit: 1000 });
        entries.push(...page.blobs);
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor);
      const revision = createHash('sha256').update(entries.map(b => b.pathname + b.etag).join('|')).digest('hex');
      if (req.headers['if-none-match'] === '"' + revision + '"') return res.status(304).end();
      const orders = [];
      for (let i = 0; i < entries.length; i += 12) {
        const rows = await Promise.all(entries.slice(i, i + 12).map(entry => read(entry.pathname)));
        orders.push(...rows.filter(Boolean).map(row => row.record.order));
      }
      res.setHeader('ETag', '"' + revision + '"');
      return res.json(orders.sort((a,b) => b.createdAt.localeCompare(a.createdAt)));
    }
    if (!['PATCH','DELETE'].includes(req.method)) return res.status(405).end();
    const id = req.body?.id;
    if (!validId(id)) return res.status(400).end();
    const path = pathFor(id);
    if (req.method === 'DELETE') {
      // Confirmation applies to this order ID, including any subsequent status change.
      await del(path);
      return res.status(204).end();
    }
    const saved = await read(path);
    if (!saved) return res.status(404).end();
    if (!['Pending','Processing','Shipped','Delivered','Cancelled'].includes(req.body.status)) return res.status(400).end();
    saved.record.order.orderStatus = req.body.status;
    await put(path, JSON.stringify(saved.record), { ...options, ifMatch: saved.etag, allowOverwrite: true });
    return res.status(204).end();
  } catch (error) {
    return res.status(error instanceof BlobPreconditionFailedError ? 409 : 503).end();
  }
}
