// POST /api/shop/capture {orderId} → take the payment, verify it, record the sale, alert David.
import { captureOrder } from '../shop/core.mjs';
import { blobStore, paypal, catalog, now, json, telegram } from '../shop/adapters.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'POST only' });
  const { orderId } = await req.json().catch(() => ({}));
  try {
    const r = await captureOrder({ orderId, catalog, store: blobStore(), paypal, notify: telegram, now });
    return json(r.status, r.body);
  } catch (e) {
    console.error('capture failed', e.message);
    return json(502, { error: 'Something went wrong talking to PayPal. If you were charged, you will hear from us.' });
  }
};
export const config = { path: '/api/shop/capture' };
