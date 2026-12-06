// POST /api/shop/order {sku} → PayPal order id, priced from the published catalog.
import { createOrder } from '../shop/core.mjs';
import { blobStore, paypal, catalog, now, json } from '../shop/adapters.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'POST only' });
  const { sku } = await req.json().catch(() => ({}));
  const r = await createOrder({ sku, catalog, store: blobStore(), paypal, now });
  return json(r.status, r.body);
};
export const config = { path: '/api/shop/order' };
