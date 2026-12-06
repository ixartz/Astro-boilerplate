// node --test netlify/shop/
import test from 'node:test';
import assert from 'node:assert/strict';
import { createOrder, captureOrder, status, soldFeed, findListing, releaseHold, HOLD_MS } from './core.mjs';

const catalog = {
  items: [{ sku: 'i_aaaaaaaaaaaa', title: 'Metroid Prime Remastered', platform: 'Nintendo Switch', condition: 'Complete in box', price: 28, shipping: 6 }],
  bundles: [{ sku: 'b_bbbbbbbbbbbb', title: '20 DVDs', price: 15, shipping: 16 }],
};

function memStore() {
  const m = new Map();
  return {
    m,
    get: async (k) => (m.has(k) ? structuredClone(m.get(k)) : null),
    set: async (k, v) => { m.set(k, structuredClone(v)); },
    setIfNew: async (k, v) => (m.has(k) ? false : (m.set(k, structuredClone(v)), true)),
    delete: async (k) => { m.delete(k); },
    keys: async (p) => [...m.keys()].filter(k => k.startsWith(p)),
    entries: async (p) => [...m.entries()].filter(([k]) => k.startsWith(p)),
  };
}

function fakePaypal({ captureStatus = 'COMPLETED', capturedValue } = {}) {
  const orders = new Map();
  let n = 0;
  return {
    orders,
    createOrder: async (body) => { const id = `ORDER${++n}AAAA`; orders.set(id, { id, status: 'APPROVED', purchase_units: body.purchase_units }); return { id }; },
    getOrder: async (id) => orders.get(id),
    capture: async (id) => {
      const o = orders.get(id);
      const value = capturedValue ?? o.purchase_units[0].amount.value;
      return { status: captureStatus, purchase_units: [{ shipping: { name: { full_name: 'Pat Buyer' }, address: { address_line_1: '1 Main St', admin_area_2: 'Nashville', admin_area_1: 'TN', postal_code: '37201', country_code: 'US' } },
        payments: { captures: [{ id: 'CAP1', status: captureStatus, amount: { value } }] } }] };
    },
  };
}

const clock = (t = 1_000_000) => { const c = () => t; c.add = (ms) => { t += ms; }; return c; };

test('prices come from the catalog: item + postage, PayPal collects the address', async () => {
  const store = memStore(), paypal = fakePaypal(), now = clock();
  const r = await createOrder({ sku: 'i_aaaaaaaaaaaa', catalog, store, paypal, now });
  assert.equal(r.status, 200);
  const unit = paypal.orders.get(r.body.id).purchase_units[0];
  assert.equal(unit.amount.value, '34.00');
  assert.equal(unit.amount.breakdown.shipping.value, '6.00');
  assert.equal(unit.custom_id, 'i_aaaaaaaaaaaa');
});

test('unknown or malformed SKUs are refused', async () => {
  const deps = { catalog, store: memStore(), paypal: fakePaypal(), now: clock() };
  assert.equal((await createOrder({ sku: 'i_zzzzzzzzzzzz', ...deps })).status, 404);
  assert.equal((await createOrder({ sku: '../../etc', ...deps })).status, 404);
  assert.equal(findListing(catalog, { $ne: 1 }), null);
});

test('one buyer at a time: a second checkout is refused until the hold expires', async () => {
  const store = memStore(), paypal = fakePaypal(), now = clock();
  assert.equal((await createOrder({ sku: 'i_aaaaaaaaaaaa', catalog, store, paypal, now })).status, 200);
  assert.equal((await createOrder({ sku: 'i_aaaaaaaaaaaa', catalog, store, paypal, now })).status, 409);
  assert.deepEqual((await status({ store, now })).held, ['i_aaaaaaaaaaaa']);
  now.add(HOLD_MS + 1);
  assert.equal((await createOrder({ sku: 'i_aaaaaaaaaaaa', catalog, store, paypal, now })).status, 200);
});

test('capture: verified, recorded once, item hidden, David alerted with the address', async () => {
  const store = memStore(), paypal = fakePaypal(), now = clock();
  const alerts = [];
  const { body } = await createOrder({ sku: 'i_aaaaaaaaaaaa', catalog, store, paypal, now });
  const r = await captureOrder({ orderId: body.id, catalog, store, paypal, notify: async (t) => alerts.push(t), now });
  assert.equal(r.status, 200);
  const st = await status({ store, now });
  assert.deepEqual(st.sold, ['i_aaaaaaaaaaaa']);
  assert.deepEqual(st.recent, [{ title: 'Metroid Prime Remastered (Nintendo Switch)', price: 28, at: new Date(now()).toISOString().slice(0, 10) }]);
  assert.ok(!JSON.stringify(st).includes('ORDER'));
  assert.match(alerts[0], /SOLD/);
  assert.match(alerts[0], /1 Main St/);
  assert.match(alerts[0], /\$34\.00/);
  // the stored sale has no address
  assert.ok(!JSON.stringify(store.m.get('sold/i_aaaaaaaaaaaa')).includes('Main St'));
  // a retry of the same order is fine; the item can't be ordered again
  assert.equal((await captureOrder({ orderId: body.id, catalog, store, paypal, notify: async () => {}, now })).body.already, true);
  assert.equal((await createOrder({ sku: 'i_aaaaaaaaaaaa', catalog, store, paypal, now })).status, 409);
  assert.deepEqual(await soldFeed({ store }), { sales: [{ sku: 'i_aaaaaaaaaaaa', orderId: body.id, amount: 28, at: new Date(now()).toISOString() }] });
});

test('tampered amount or failed capture is never recorded as a sale', async () => {
  const store = memStore(), paypal = fakePaypal(), now = clock();
  const { body } = await createOrder({ sku: 'i_aaaaaaaaaaaa', catalog, store, paypal, now });
  paypal.orders.get(body.id).purchase_units[0].amount.value = '1.00';           // buyer-side tampering
  assert.equal((await captureOrder({ orderId: body.id, catalog, store, paypal, notify: async () => {}, now })).status, 400);

  const p2 = fakePaypal({ captureStatus: 'DECLINED' }), s2 = memStore();
  const o2 = await createOrder({ sku: 'i_aaaaaaaaaaaa', catalog, store: s2, paypal: p2, now });
  assert.equal((await captureOrder({ orderId: o2.body.id, catalog, store: s2, paypal: p2, notify: async () => {}, now })).status, 402);
  assert.deepEqual((await status({ store: s2, now })).sold, []);

  const p3 = fakePaypal({ capturedValue: '20.00' }), s3 = memStore();
  const o3 = await createOrder({ sku: 'i_aaaaaaaaaaaa', catalog, store: s3, paypal: p3, now });
  assert.equal((await captureOrder({ orderId: o3.body.id, catalog, store: s3, paypal: p3, notify: async () => {}, now })).status, 402);
});

test('someone else holding the item blocks a stale order from capturing', async () => {
  const store = memStore(), paypal = fakePaypal(), now = clock();
  const first = await createOrder({ sku: 'b_bbbbbbbbbbbb', catalog, store, paypal, now });
  now.add(HOLD_MS + 1);
  await createOrder({ sku: 'b_bbbbbbbbbbbb', catalog, store, paypal, now });          // second buyer, fresh hold
  const r = await captureOrder({ orderId: first.body.id, catalog, store, paypal, notify: async () => {}, now });
  assert.equal(r.status, 409);
});

test('cancel releases the hold right away, but only for the order that holds it', async () => {
  const store = memStore(), paypal = fakePaypal(), now = clock();
  const { body } = await createOrder({ sku: 'i_aaaaaaaaaaaa', catalog, store, paypal, now });
  await releaseHold({ sku: 'i_aaaaaaaaaaaa', orderId: 'SOMEONEELSE1', store });
  assert.deepEqual((await status({ store, now })).held, ['i_aaaaaaaaaaaa']);
  await releaseHold({ sku: 'i_aaaaaaaaaaaa', orderId: body.id, store });
  assert.deepEqual((await status({ store, now })).held, []);
  assert.equal((await createOrder({ sku: 'i_aaaaaaaaaaaa', catalog, store, paypal, now })).status, 200);
});
