// GET /api/shop/status → which items are sold or being checked out right now.
import { status } from '../shop/core.mjs';
import { blobStore, now, json } from '../shop/adapters.mjs';

export default async () => json(200, await status({ store: blobStore(), now }));
export const config = { path: '/api/shop/status' };
