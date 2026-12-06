// POST /api/shop/release {sku, orderId} → buyer cancelled; free the item now.
import { releaseHold } from '../shop/core.mjs';
import { blobStore, json } from '../shop/adapters.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'POST only' });
  const { sku, orderId } = await req.json().catch(() => ({}));
  const r = await releaseHold({ sku, orderId, store: blobStore() });
  return json(r.status, r.body);
};
export const config = { path: '/api/shop/release' };
