// GET /api/shop/health (Bearer SHOP_SYNC_SECRET) → are the PayPal keys valid, and which mode?
// Only fetches an access token; never creates or captures an order.
import { json, syncSecretOk, paypalCheck } from '../shop/adapters.mjs';

export default async (req) => {
  if (!syncSecretOk(req)) return json(401, { error: 'unauthorized' });
  try { return json(200, await paypalCheck()); }
  catch (e) { return json(502, { auth: 'failed', error: e.message }); }
};
export const config = { path: '/api/shop/health' };
