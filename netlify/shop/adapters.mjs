/**
 * Real-world adapters for the Firesale shop: Netlify Blobs, PayPal REST, Telegram.
 * Secrets come only from Netlify environment variables:
 *   PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, PAYPAL_ENV (sandbox | live)
 *   SHOP_TELEGRAM_BOT_TOKEN, SHOP_TELEGRAM_CHAT_ID
 *   SHOP_SYNC_SECRET (shared with Firesale for the sold feed)
 */
import { getStore } from '@netlify/blobs';
import catalog from '../../src/data/firesale-shop.json' with { type: 'json' };

export { catalog };
export const now = () => Date.now();
const env = (k) => (globalThis.Netlify?.env?.get(k) ?? process.env[k] ?? '');
const isLive = () => env('PAYPAL_ENV').trim().toLowerCase() === 'live';

export function blobStore() {
  // Sandbox and live keep separate records, so test purchases never mark real items sold.
  const mode = isLive() ? 'live' : 'sandbox';
  const s = getStore({ name: `firesale-shop-${mode}`, consistency: 'strong' });
  return {
    get: (key) => s.get(key, { type: 'json' }),
    set: (key, value) => s.setJSON(key, value),
    setIfNew: async (key, value) => (await s.setJSON(key, value, { onlyIfNew: true })).modified,
    delete: (key) => s.delete(key),
    keys: async (prefix) => (await s.list({ prefix })).blobs.map(b => b.key),
    entries: async (prefix) => {
      const { blobs } = await s.list({ prefix });
      return Promise.all(blobs.map(async b => [b.key, await s.get(b.key, { type: 'json' })]));
    },
  };
}

const PAYPAL_API = () => (isLive() ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com');

async function paypalToken() {
  const id = env('PAYPAL_CLIENT_ID'), secret = env('PAYPAL_CLIENT_SECRET');
  if (!id || !secret) throw new Error('PayPal keys are not set in Netlify');
  const r = await fetch(`${PAYPAL_API()}/v1/oauth2/token`, {
    method: 'POST',
    headers: { authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`, 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  if (!r.ok) throw new Error(`PayPal auth failed (${r.status})`);
  return (await r.json()).access_token;
}

async function pp(method, path, body, { requestId } = {}) {
  const token = await paypalToken();
  const r = await fetch(`${PAYPAL_API()}${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', prefer: 'return=representation',
               ...(requestId ? { 'paypal-request-id': requestId } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, json: j };
}

/** Logs in to PayPal and nothing else: proves the keys work without creating an order. */
export async function paypalCheck() {
  await paypalToken();
  return { paypalEnv: isLive() ? 'live' : 'sandbox', auth: 'ok' };
}

export const paypal = {
  async createOrder(body) {
    const r = await pp('POST', '/v2/checkout/orders', body);
    if (!r.ok) throw new Error(`PayPal create failed (${r.status})`);
    return r.json;
  },
  async getOrder(id) {
    const r = await pp('GET', `/v2/checkout/orders/${encodeURIComponent(id)}`);
    if (!r.ok) throw new Error(`PayPal lookup failed (${r.status})`);
    return r.json;
  },
  // Idempotent: a retry after a dropped connection returns the finished order
  // instead of failing, so a paid order is never left unrecorded.
  async capture(id) {
    const r = await pp('POST', `/v2/checkout/orders/${encodeURIComponent(id)}/capture`, {}, { requestId: `capture-${id}` });
    if (r.ok) return r.json;
    if (r.json?.details?.some(d => d.issue === 'ORDER_ALREADY_CAPTURED')) return this.getOrder(id);
    throw new Error(`PayPal capture failed (${r.status})`);
  },
};

export async function telegram(text) {
  const token = env('SHOP_TELEGRAM_BOT_TOKEN'), chat = env('SHOP_TELEGRAM_CHAT_ID');
  if (!token || !chat) return;
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
  });
}

export function syncSecretOk(req) {
  const want = env('SHOP_SYNC_SECRET').trim();          // tolerate a pasted space/newline
  const got = (req.headers.get('authorization') || '').replace(/^Bearer /, '').trim();
  if (!want || got.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ got.charCodeAt(i);
  return diff === 0;
}

export const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
});
