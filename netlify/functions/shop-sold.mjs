// GET /api/shop/sold (Bearer SHOP_SYNC_SECRET) → sales, so Firesale can mark items sold.
import { soldFeed } from '../shop/core.mjs';
import { blobStore, json, syncSecretOk } from '../shop/adapters.mjs';

export default async (req) => {
  if (!syncSecretOk(req)) return json(401, { error: 'unauthorized' });
  return json(200, await soldFeed({ store: blobStore() }));
};
export const config = { path: '/api/shop/sold' };
