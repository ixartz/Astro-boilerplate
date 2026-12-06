/**
 * Firesale shop: checkout logic, independent of Netlify and PayPal so it can be
 * tested. The functions in netlify/functions/ wire it to Netlify Blobs, the
 * PayPal REST API and Telegram.
 *
 * Rules:
 *  - Prices come from the published catalog on the server, never from the browser.
 *  - One buyer at a time per item: creating an order holds the SKU for HOLD_MS.
 *  - A sale counts only after PayPal says the capture COMPLETED for exactly the
 *    expected amount and SKU.
 */
export const HOLD_MS = 15 * 60 * 1000;

const money = (n) => (Math.round(Number(n) * 100) / 100).toFixed(2);

export function findListing(catalog, sku) {
  if (typeof sku !== 'string' || !/^[ib]_[0-9a-f]{12}$/.test(sku)) return null;
  const item = catalog.items.find(i => i.sku === sku);
  if (item) return { sku, title: `${item.title}${item.platform ? ` (${item.platform})` : ''}`, condition: item.condition, price: item.price, shipping: item.shipping };
  const b = catalog.bundles.find(x => x.sku === sku);
  if (b) return { sku, title: `Bundle: ${b.title}`, condition: 'Used', price: b.price, shipping: b.shipping };
  return null;
}

export function orderBody(listing) {
  const total = money(listing.price + listing.shipping);
  return {
    intent: 'CAPTURE',
    purchase_units: [{
      reference_id: listing.sku,
      custom_id: listing.sku,
      description: listing.title.slice(0, 127),
      amount: {
        currency_code: 'USD', value: total,
        breakdown: {
          item_total: { currency_code: 'USD', value: money(listing.price) },
          shipping: { currency_code: 'USD', value: money(listing.shipping) },
        },
      },
      items: [{
        name: listing.title.slice(0, 127), quantity: '1', category: 'PHYSICAL_GOODS',
        description: String(listing.condition || '').slice(0, 127),
        unit_amount: { currency_code: 'USD', value: money(listing.price) },
      }],
    }],
    payment_source: { paypal: { experience_context: {
      brand_name: 'Firesale', shipping_preference: 'GET_FROM_FILE', user_action: 'PAY_NOW',
    } } },
  };
}

/** Status the page uses to hide sold items and show "someone's checking out". */
export async function status({ store, now }) {
  const soldEntries = await store.entries('sold/');
  const sold = soldEntries.map(([k]) => k);
  const holds = await store.entries('hold/');
  return {
    sold: sold.map(k => k.slice(5)),
    held: holds.filter(([, h]) => h && h.until > now()).map(([k]) => k.slice(5)),
    // Public "recently sold" list: title, price and date only.
    recent: soldEntries.map(([, v]) => v).filter(Boolean)
      .sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 8)
      .map(v => ({ title: v.title, price: v.amount, at: String(v.at).slice(0, 10) })),
  };
}

/** Create a PayPal order for one listing, holding it for HOLD_MS. */
export async function createOrder({ sku, catalog, store, paypal, now }) {
  const listing = findListing(catalog, sku);
  if (!listing) return { status: 404, body: { error: 'That item isn’t in the shop.' } };
  if (await store.get(`sold/${sku}`)) return { status: 409, body: { error: 'Sorry, that one just sold.' } };

  const holdKey = `hold/${sku}`;
  let placed = await store.setIfNew(holdKey, { until: now() + HOLD_MS, orderId: null });
  if (!placed) {
    const h = await store.get(holdKey);
    if (h && h.until > now()) return { status: 409, body: { error: 'Someone else is checking out with this right now. Try again in a few minutes.' } };
    await store.delete(holdKey);                     // expired hold
    placed = await store.setIfNew(holdKey, { until: now() + HOLD_MS, orderId: null });
    if (!placed) return { status: 409, body: { error: 'Someone else is checking out with this right now.' } };
  }
  try {
    const order = await paypal.createOrder(orderBody(listing));
    await store.set(holdKey, { until: now() + HOLD_MS, orderId: order.id });
    return { status: 200, body: { id: order.id } };
  } catch (e) {
    await store.delete(holdKey);
    return { status: 502, body: { error: 'PayPal didn’t respond. Please try again.' } };
  }
}

/** Capture an approved order, verify it, record the sale, and tell David. */
export async function captureOrder({ orderId, catalog, store, paypal, notify, now }) {
  if (typeof orderId !== 'string' || !/^[A-Z0-9]{8,40}$/.test(orderId)) return { status: 400, body: { error: 'Bad order id' } };

  const order = await paypal.getOrder(orderId);
  const unit = order?.purchase_units?.[0];
  const sku = unit?.custom_id;
  const listing = findListing(catalog, sku);
  if (!listing) return { status: 400, body: { error: 'Unknown item' } };
  const expected = money(listing.price + listing.shipping);

  const prior = await store.get(`sold/${sku}`);
  if (prior) {
    return prior.orderId === orderId
      ? { status: 200, body: { ok: true, already: true } }            // double-click / retry
      : { status: 409, body: { error: 'Sorry, that one just sold.' } };
  }
  const hold = await store.get(`hold/${sku}`);
  if (hold && hold.orderId && hold.orderId !== orderId && hold.until > now()) {
    return { status: 409, body: { error: 'Someone else is checking out with this right now.' } };
  }
  if (unit.amount?.value !== expected || unit.amount?.currency_code !== 'USD') {
    return { status: 400, body: { error: 'Price mismatch' } };
  }

  const cap = await paypal.capture(orderId);
  const c = cap?.purchase_units?.[0]?.payments?.captures?.[0];
  if (cap?.status !== 'COMPLETED' || c?.status !== 'COMPLETED' || c?.amount?.value !== expected) {
    return { status: 402, body: { error: 'Payment didn’t go through.' } };
  }

  const ship = cap.purchase_units[0].shipping || unit.shipping || {};
  const sale = {
    sku, orderId, captureId: c.id, amount: listing.price, shipping: listing.shipping, total: Number(expected),
    title: listing.title, at: new Date(now()).toISOString(),
  };
  // Recorded without the buyer's address: that lives in PayPal and in the Telegram alert only.
  const recorded = await store.setIfNew(`sold/${sku}`, sale);
  await store.delete(`hold/${sku}`);
  const a = ship.address || {};
  const addr = [ship.name?.full_name, a.address_line_1, a.address_line_2,
    [a.admin_area_2, a.admin_area_1, a.postal_code].filter(Boolean).join(' '), a.country_code].filter(Boolean).join('\n');
  await notify(
    (recorded ? '🛒 SOLD on your shop' : '⚠️ SOLD TWICE? Check PayPal and refund one') +
    `\n${listing.title}\n$${money(listing.price)} + $${money(listing.shipping)} shipping = $${expected}` +
    `\n\nShip to:\n${addr || '(see PayPal)'}` +
    `\n\nShip with tracking, then add the tracking number to the payment in PayPal.\nPayPal order ${orderId}`,
  ).catch(() => {});
  return { status: 200, body: { ok: true } };
}

/**
 * Buyer cancelled or closed checkout: free the item now instead of in 15 minutes.
 * Only the order that placed the hold can release it (the order id is the proof).
 */
export async function releaseHold({ sku, orderId, store }) {
  if (typeof sku !== 'string' || !/^[ib]_[0-9a-f]{12}$/.test(sku) || typeof orderId !== 'string') return { status: 400, body: { error: 'bad request' } };
  const h = await store.get(`hold/${sku}`);
  if (h && h.orderId === orderId) await store.delete(`hold/${sku}`);
  return { status: 200, body: { ok: true } };
}

/** Feed Firesale polls (with the shared secret) to mark items sold. */
export async function soldFeed({ store }) {
  const entries = await store.entries('sold/');
  return { sales: entries.map(([, s]) => ({ sku: s.sku, orderId: s.orderId, amount: s.amount, at: s.at })) };
}
