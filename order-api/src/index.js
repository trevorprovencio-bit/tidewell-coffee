// Order server for the Tidewell site: a Cloudflare Worker.
//
// The order page sends only Square catalog IDs and quantities. This Worker looks every one of them up in
// Square, so names and prices always come from the register and a customer cannot change a price. It then
// asks Square for a hosted checkout page and sends the customer there to pay. No card data passes through here.
//
// Settings (wrangler.toml [vars], and one secret):
//   SQUARE_ACCESS_TOKEN  secret. Needs ITEMS_READ, MERCHANT_PROFILE_READ, ORDERS_WRITE, PAYMENTS_WRITE
//   LOCATION_ID          the Square location that makes the orders
//   SITE_URL             where the site lives, no trailing slash. Customers return here after paying
//   ALLOWED_ORIGIN       the site's origin. Only pages from here may place orders
//   SQUARE_ENV           "production" or "sandbox"

const LEAD_MIN = 15;        // minutes the counter needs to make an order
const LAST_MIN = 15;        // last pickup is this long before closing
const MAX_LINES = 20, MAX_QTY = 10;
const ID = /^[A-Z0-9]{10,40}$/;

class Problem extends Error { constructor(message, status = 400) { super(message); this.status = status; } }

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const path = new URL(request.url).pathname.replace(/\/$/, '');
    if (request.method !== 'POST' || path !== '/checkout') return reply({ error: 'Not found.' }, 404);
    if (origin !== env.ALLOWED_ORIGIN) return reply({ error: 'Orders can only be placed from the Tidewell site.' }, 403);

    try {
      const body = await request.json().catch(() => { throw new Problem('The order could not be read.'); });
      return reply({ url: await checkout(body, env) });
    } catch (err) {
      if (err instanceof Problem) return reply({ error: err.message }, err.status);
      console.error(err);
      return reply({ error: 'The order did not go through. Nothing was charged. Try again in a moment.' }, 502);
    }
  },
};

async function square(env, path, body) {
  const host = env.SQUARE_ENV === 'sandbox' ? 'https://connect.squareupsandbox.com' : 'https://connect.squareup.com';
  const res = await fetch(host + '/v2' + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${env.SQUARE_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Square ${res.status} on ${path}: ${JSON.stringify(data.errors || data).slice(0, 400)}`);
  return data;
}

async function checkout(body, env) {
  // ---- The customer's details ----
  const name = String(body.name || '').trim().slice(0, 60);
  if (name.length < 2) throw new Problem('Enter the name for the order.');
  const digits = String(body.phone || '').replace(/\D/g, '');
  const phone = digits.length === 10 ? '+1' + digits : digits.length === 11 && digits[0] === '1' ? '+' + digits : null;
  if (!phone) throw new Problem('Enter a 10 digit mobile number.');
  const note = String(body.note || '').trim().slice(0, 200);

  // ---- The lines, as IDs only ----
  const lines = Array.isArray(body.items) ? body.items : [];
  if (!lines.length) throw new Problem('Your order is empty.');
  if (lines.length > MAX_LINES) throw new Problem('That is a big order. For more than 20 lines, use the catering form.');
  for (const l of lines) {
    if (!ID.test(l.variation || '') || !Array.isArray(l.modifiers) || l.modifiers.some(m => !ID.test(m)) || l.modifiers.length > 12) throw new Problem('The order could not be read.');
    if (!Number.isInteger(l.quantity) || l.quantity < 1 || l.quantity > MAX_QTY) throw new Problem(`Quantities go from 1 to ${MAX_QTY}.`);
  }

  // ---- Check every line against the live catalog ----
  const ids = [...new Set(lines.flatMap(l => [l.variation, ...l.modifiers]))];
  const cat = await square(env, '/catalog/batch-retrieve', { object_ids: ids, include_related_objects: true });
  const found = new Map([...(cat.objects || []), ...(cat.related_objects || [])].map(o => [o.id, o]));
  const here = o => o && !o.is_deleted && (o.present_at_all_locations ? !(o.absent_at_location_ids || []).includes(env.LOCATION_ID) : (o.present_at_location_ids || []).includes(env.LOCATION_ID));

  for (const l of lines) {
    const v = found.get(l.variation);
    if (!v || v.type !== 'ITEM_VARIATION' || !here(v)) throw new Problem('Something in your order is no longer on the menu. Reload the page and try again.', 409);
    const item = found.get(v.item_variation_data.item_id);
    const label = item?.item_data?.name || 'An item';
    if (!here(item) || item.item_data.is_archived) throw new Problem(`${label} is no longer on the menu. Remove it and try again.`, 409);
    if ((v.item_variation_data.location_overrides || []).some(o => o.location_id === env.LOCATION_ID && o.sold_out)) throw new Problem(`${label} just sold out. Remove it and try again.`, 409);

    const allowed = new Map((item.item_data.modifier_list_info || []).filter(i => i.enabled !== false).map(i => [i.modifier_list_id, i]));
    const perList = new Map();
    for (const id of l.modifiers) {
      const m = found.get(id);
      const listId = m?.modifier_data?.modifier_list_id;
      if (!m || m.type !== 'MODIFIER' || m.is_deleted || !allowed.has(listId)) throw new Problem(`One of the options on ${label} is not available. Reload the page and try again.`, 409);
      perList.set(listId, (perList.get(listId) || 0) + 1);
    }
    // A list's own rule (one choice or several) is only needed when more than one option was picked from it
    const unknown = [...perList].filter(([listId, n]) => n > 1 && !found.has(listId)).map(([listId]) => listId);
    if (unknown.length) for (const o of (await square(env, '/catalog/batch-retrieve', { object_ids: unknown })).objects || []) found.set(o.id, o);
    for (const [listId, n] of perList) {
      const info = allowed.get(listId), list = found.get(listId);
      const max = info.max_selected_modifiers > 0 ? info.max_selected_modifiers : list?.modifier_list_data?.selection_type === 'MULTIPLE' ? 99 : 1;
      if (n > max) throw new Problem(`Too many options picked on ${label}.`, 409);
    }
    for (const [listId, info] of allowed) if (info.min_selected_modifiers > 0 && (perList.get(listId) || 0) < info.min_selected_modifiers) throw new Problem(`${label} needs an option picked.`, 409);
  }

  // ---- Pickup time, against the market's own hours ----
  const { location } = await square(env, `/locations/${env.LOCATION_ID}`);
  const tz = location.timezone || 'America/Los_Angeles';
  const now = new Date();
  const local = zoned(now, tz);
  const period = (location.business_hours?.periods || []).filter(p => p.day_of_week === local.dow);
  if (!period.length) throw new Problem('The market is closed today. Ordering opens when it next does.', 409);
  const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const open = Math.min(...period.map(p => mins(p.start_local_time))), close = Math.max(...period.map(p => mins(p.end_local_time)));
  let pickupAt, asap = body.pickup === 'asap';
  if (asap) {
    if (local.mins < open || local.mins > close - LAST_MIN) throw new Problem('The market is not taking orders right now. Pick a later time or try again when it opens.', 409);
    pickupAt = new Date(now.getTime() + LEAD_MIN * 60000);
  } else {
    const m = /^(\d{2}):(\d{2})$/.exec(body.pickup || '');
    const want = m ? +m[1] * 60 + +m[2] : NaN;
    if (!(want >= open + LEAD_MIN && want <= close - LAST_MIN && want >= local.mins + LEAD_MIN)) throw new Problem('That pickup time is no longer available. Pick another.', 409);
    pickupAt = new Date(now.getTime() + (want - local.mins) * 60000 - now.getSeconds() * 1000);
  }

  // ---- Hand the order to Square and get its checkout page ----
  const link = await square(env, '/online-checkout/payment-links', {
    idempotency_key: crypto.randomUUID(),
    description: `Tidewell site order for ${name}`,
    order: {
      location_id: env.LOCATION_ID,
      source: { name: 'Tidewell website' },
      line_items: lines.map(l => ({ catalog_object_id: l.variation, quantity: String(l.quantity), modifiers: l.modifiers.map(id => ({ catalog_object_id: id })) })),
      fulfillments: [{
        type: 'PICKUP', state: 'PROPOSED',
        pickup_details: {
          recipient: { display_name: name, phone_number: phone },
          schedule_type: asap ? 'ASAP' : 'SCHEDULED',
          pickup_at: pickupAt.toISOString(),
          prep_time_duration: `PT${LEAD_MIN}M`,
          ...(note ? { note } : {}),
        },
      }],
      pricing_options: { auto_apply_taxes: true, auto_apply_discounts: true },
    },
    checkout_options: { redirect_url: `${env.SITE_URL}/order.html?placed=1`, allow_tipping: true, ask_for_shipping_address: false },
    pre_populated_data: { buyer_phone_number: phone },
  });
  const url = link.payment_link?.url;
  if (!url) throw new Error('Square returned no checkout link');
  return url;
}

// The weekday and minutes after midnight for a moment, as a clock in the given timezone shows it
function zoned(date, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(date).map(x => [x.type, x.value]));
  return { dow: p.weekday.toUpperCase(), mins: +p.hour * 60 + +p.minute };
}
