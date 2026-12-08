// Checks the order server's rules against a stand-in for Square. No network, no token.
//   node order-api/test.mjs <saved catalog search json> [more saved json ...]
// The stand-in answers the three Square calls the Worker makes, from the saved catalog.
import { readFileSync } from 'node:fs';
import worker from './src/index.js';

const objects = process.argv.slice(2).flatMap(f => JSON.parse(readFileSync(f, 'utf8')).objects || []);
const byId = new Map();
for (const o of objects) {
  byId.set(o.id, o);
  for (const v of o.item_data?.variations || []) byId.set(v.id, v);
  for (const m of o.modifier_list_data?.modifiers || []) byId.set(m.id, { ...m, modifier_data: { ...m.modifier_data, modifier_list_id: o.id } });
}
const env = { SQUARE_ACCESS_TOKEN: 'test', LOCATION_ID: 'L656D8NSXKJR5', SITE_URL: 'https://example.test/site', ALLOWED_ORIGIN: 'https://example.test', SQUARE_ENV: 'sandbox' };
let hours = { open: '00:00:00', close: '23:59:00' }, lastLink = null;
globalThis.fetch = async (url, init) => {
  const path = new URL(url).pathname, body = init?.body ? JSON.parse(init.body) : null;
  const json = d => new Response(JSON.stringify(d), { status: 200 });
  if (path.endsWith('/catalog/batch-retrieve')) {
    const got = body.object_ids.map(id => byId.get(id)).filter(Boolean);
    const related = body.include_related_objects ? got.map(o => byId.get(o.item_variation_data?.item_id)).filter(Boolean) : [];
    return json({ objects: got, related_objects: related });
  }
  if (path.includes('/locations/')) return json({ location: { timezone: 'America/Los_Angeles', business_hours: { periods: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => ({ day_of_week: d, start_local_time: hours.open, end_local_time: hours.close })) } } });
  if (path.endsWith('/online-checkout/payment-links')) { lastLink = body; return json({ payment_link: { url: 'https://square.link/u/test' } }); }
  return new Response('{}', { status: 404 });
};

const find = name => objects.find(o => o.item_data?.name === name);
const latte = find('Latte'), espresso = find('Espresso'), sweater = find('Sweater');
// Whatever Square has switched to sold out today, if anything.
const gone = objects.find(o => o.item_data?.variations?.some(x => x.item_variation_data.location_overrides?.some(l => l.sold_out)));
const v = (item, i = 0) => item.item_data.variations[i].id;
const mod = (list, name) => objects.find(o => o.modifier_list_data?.name === list).modifier_list_data.modifiers.find(m => m.modifier_data.name === name).id;
const post = (body, origin = env.ALLOWED_ORIGIN, method = 'POST', path = '/checkout') =>
  worker.fetch(new Request('https://api.test' + path, { method, headers: { Origin: origin, 'Content-Type': 'application/json' }, body: method === 'POST' ? JSON.stringify(body) : undefined }), env);
const good = { name: 'Sam Rivera', phone: '(760) 555-0142', pickup: 'asap', note: '', items: [{ variation: v(latte, 1), modifiers: [mod('Milk Type', 'Oat'), mod('Hot or Iced', 'Iced')], quantity: 2 }, { variation: v(espresso), modifiers: [], quantity: 1 }] };

let failed = 0;
const expect = async (label, res, status, test) => {
  const data = await res.json().catch(() => ({}));
  const ok = res.status === status && (!test || test(data));
  if (!ok) failed++;
  console.log(`${ok ? 'pass' : 'FAIL'}  ${label}  ->  ${res.status} ${data.error || data.url || ''}`);
};

await expect('a valid order returns the Square checkout link', await post(good), 200, d => d.url === 'https://square.link/u/test');
const li = lastLink.order.line_items[0];
const sent = lastLink.order.location_id === env.LOCATION_ID && li.catalog_object_id === v(latte, 1) && li.quantity === '2' && li.modifiers.length === 2 && !('base_price_money' in li)
  && lastLink.order.fulfillments[0].pickup_details.recipient.phone_number === '+17605550142' && lastLink.checkout_options.redirect_url === 'https://example.test/site/order.html?placed=1';
if (!sent) failed++;
console.log(`${sent ? 'pass' : 'FAIL'}  the order sent to Square carries IDs and quantities only, pickup details and the return address`);

await expect('another site cannot place orders', await post(good, 'https://evil.test'), 403);
await expect('other paths are not found', await post(good, env.ALLOWED_ORIGIN, 'POST', '/menu'), 404);
await expect('an empty order is refused', await post({ ...good, items: [] }), 400);
await expect('a missing name is refused', await post({ ...good, name: '' }), 400);
await expect('a short phone number is refused', await post({ ...good, phone: '555-0142' }), 400);
await expect('a quantity of 50 is refused', await post({ ...good, items: [{ ...good.items[0], quantity: 50 }] }), 400);
await expect('a made up item ID is refused', await post({ ...good, items: [{ variation: 'AAAAAAAAAAAAAAAAAAAAAAAA', modifiers: [], quantity: 1 }] }), 409);
if (gone) await expect('a sold out item is refused', await post({ ...good, items: [{ variation: v(gone), modifiers: [], quantity: 1 }] }), 409, d => /sold out/.test(d.error));
else console.log('skip  a sold out item is refused (nothing is sold out in this catalog)');
await expect('an add-on from a list the item does not offer is refused', await post({ ...good, items: [{ variation: v(espresso), modifiers: [mod('Milk Type', 'Oat')], quantity: 1 }] }), 409);
await expect('two milks on one drink are refused', await post({ ...good, items: [{ variation: v(latte), modifiers: [mod('Milk Type', 'Oat'), mod('Milk Type', 'Almond')], quantity: 1 }] }), 409);
await expect('an item ID used as an add-on is refused', await post({ ...good, items: [{ variation: v(latte), modifiers: [v(espresso)], quantity: 1 }] }), 409);
if (sweater) await expect('an item outside the menu can still be bought if Square sells it', await post({ ...good, items: [{ variation: v(sweater), modifiers: [], quantity: 1 }] }), 200);
await expect('a pickup time in the past is refused', await post({ ...good, pickup: '00:00' }), 409);
hours = { open: '00:00:00', close: '00:01:00' };
await expect('an order after closing is refused', await post(good), 409);

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
