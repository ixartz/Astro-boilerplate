// GET /api/shop/config → the PayPal Client ID the page needs to load checkout.
// The Client ID is public by design (it's in every PayPal checkout page); the
// Secret never leaves the server.
import { json } from '../shop/adapters.mjs';

const env = (k) => (globalThis.Netlify?.env?.get(k) ?? process.env[k] ?? '');
export default async () => json(200, { paypalClientId: env('PAYPAL_CLIENT_ID') || env('PUBLIC_PAYPAL_CLIENT_ID') });
export const config = { path: '/api/shop/config' };
