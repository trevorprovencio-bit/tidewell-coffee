// Ordering, through Home Tab (joinhometab.com), which sends each order and payment to Tidewell's own Square.
// Home Tab only answers the website saved for the shop in its admin (Shop setup, Payments, The shop's website),
// so a new web address for this site has to be saved there before ordering works on it.
// Each location is its own shop there (`order` in lib/site.js), with its own menu, hours and orders.
const HOST = process.env.NEXT_PUBLIC_ORDER_HOST || 'https://app.joinhometab.com';

const CAN = { 'X-App-Can': 'preorder' };
async function ask(shop, path, body, ms) {
  const res = await fetch(`${HOST}/api/guest/v1/shops/${shop}${path}`, {
    credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(ms),
    ...(body ? { method: 'POST', headers: { ...CAN, 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}
export const loadShop = shop => ask(shop, '', null, 20000);
export const priceOrder = (shop, body) => ask(shop, '/orders/quote', body, 20000);
// A payment can take a while to settle. Giving up early would only leave the guest not knowing.
export const placeOrder = (shop, body) => ask(shop, '/orders', body, 60000);
export const loadOrder = (shop, id) => ask(shop, '/orders/' + encodeURIComponent(id), null, 20000);

export const usd = c => '$' + (c / 100).toFixed(2);

// A list of choices as one item offers it: the item's own limits, where Square has them, on top of the list's.
export function choiceLists(shop, item) {
  return item.modifierListIds.flatMap(id => {
    const list = shop.modifierLists[id];
    return list ? [{ ...list, ...item.listRules?.[id] }] : [];
  });
}
export function choiceWords({ minSelected: min, maxSelected: max, single }) {
  if (single) return min ? 'Pick one' : 'Optional';
  if (max !== null) return min === max ? `Pick ${max}` : min ? `Pick ${min} to ${max}` : `Up to ${max}`;
  return min ? `Pick at least ${min === 1 ? 'one' : min}` : 'Optional';
}
// The first list that still needs a choice, or has too many.
export const unfinished = (lists, mods) => lists.find(l => {
  const n = l.options.filter(o => !o.soldOut && mods.includes(o.id)).length;
  return n < l.minSelected || (l.maxSelected !== null && n > l.maxSelected);
});

// A saved line against the menu as it is now: null once its item, size or a choice is gone.
export function readLine(shop, items, line) {
  const item = items.get(line.item), size = item?.sizes.find(s => s.id === line.size);
  if (!size || size.soldOut) return null;
  const lists = choiceLists(shop, item), all = lists.flatMap(l => l.options);
  const mods = line.mods.map(id => all.find(o => o.id === id));
  if (mods.some(m => !m || m.soldOut) || unfinished(lists, line.mods)) return null;
  return {
    item, each: size.priceCents + mods.reduce((n, m) => n + m.priceCents, 0),
    detail: [item.sizes.length > 1 ? size.name : '', ...mods.map(m => m.name)].filter(Boolean).join(', '),
  };
}

// Square's own card form. The card is typed into Square's frame, so its number never touches this site.
let sdk = null;
export function loadSquare(applicationId) {
  if (window.Square) return Promise.resolve(window.Square);
  sdk ||= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = `https://${applicationId.startsWith('sandbox-') ? 'sandbox.' : ''}web.squarecdn.com/v1/square.js`;
    s.onload = () => resolve(window.Square);
    s.onerror = () => { s.remove(); sdk = null; reject(new Error('load')); };
    document.head.appendChild(s);
  });
  return sdk;
}
