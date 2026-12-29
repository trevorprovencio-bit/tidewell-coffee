'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { choiceLists, choiceWords, loadShop, loadSquare, placeOrder, priceOrder, readLine, unfinished, usd } from '@/lib/order';
import { LOCATIONS, ORDER_AT, orderPlaces } from '@/lib/site';
import Placed from './Placed';

// Each location has its own menu, so its own saved order and payment key. San Marcos came first and keeps the plain names.
const keyFor = (key, at) => at.id === 'san-marcos' ? key : `${key}-${at.id}`;
const AT = 'tw-at';
// Each location's payment key while the page is open, for a browser that won't keep it in the tab
const payKeys = {};
const OFFLINE = { title: 'We lost the connection', body: 'Your order may still have gone through. Tap Place order again to check. You won\'t be charged twice.' };
// The page only sends a full name and number, so "details" for a key sent before means its order is under another number
const otherPhone = at => ({ title: 'This order may already have gone through', body: `It was sent from this page before, under another phone number. Nothing was charged just now. Put that number back to see it, or ask at ${at.spot}.` });
const same = (a, b) => a.item === b.item && a.size === b.size && a.mods.slice().sort().join() === b.mods.slice().sort().join();
// Answers after which the same payment may still be open: the next tap has to carry the same key.
const keepsKey = error => error === 'in_progress' || error === 'details';
const store = (kind, key, value) => { try { value === null ? window[kind].removeItem(key) : window[kind].setItem(key, value); } catch { /* private window */ } };
const stored = (kind, key) => { try { return window[kind].getItem(key); } catch { return null; } };
const spotOf = id => ORDER_AT.find(l => l.id === id) ?? null;
// #order=<id>&at=<location>. An order link from before there was a choice has no location: it's San Marcos.
const hashOrder = () => {
  const hash = new URLSearchParams(location.hash.slice(1)), id = hash.get('order');
  return id ? { id, at: spotOf(hash.get('at') ?? 'san-marcos') ?? ORDER_AT[0] } : null;
};

// The page: where the order is picked up, then that location's menu and order. A location's page can link here with
// ?at=<location>. With one location taking orders there is nothing to choose, so its menu opens by itself.
export default function OrderPage() {
  const [at, setAt] = useState(ORDER_AT.length === 1 ? ORDER_AT[0] : null);
  const [placed, setPlaced] = useState(null);        // { id, at }: the order being followed
  const [fields, setFields] = useState({ name: '', phone: '', note: '' });
  const [sending, setSending] = useState(false);     // a payment is on its way, so the location can't change under it

  // The address holds the order being followed, so a reload or a bookmark comes back to it
  useEffect(() => {
    const read = () => { const order = hashOrder(); setPlaced(order); if (order) setAt(order.at); };
    // The choice lasts for this tab: next time the guest is asked again, so an order never goes to last week's location
    const asked = spotOf(new URLSearchParams(location.search).get('at')) ?? spotOf(stored('sessionStorage', AT));
    if (asked) setAt(asked);
    read();
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, []);
  useEffect(() => { if (at) store('sessionStorage', AT, at.id); }, [at]);

  if (placed) return <Placed id={placed.id} at={placed.at} key={`${placed.at.id}-${placed.id}`} />;
  return (
    <main id="main">
      <section className="oh">
        <div className="wrap">
          <h1>Order ahead</h1>
          <p className="lead">Order here, pay here, skip the line.</p>
          <fieldset className="spots" disabled={sending}>
            <legend>Where are you picking up?</legend>
            <div>
              {LOCATIONS.map(l => (
                <label className={`spot${l.order ? '' : ' soon'}`} key={l.id}>
                  <input type="radio" name="at" checked={at?.id === l.id} disabled={!l.order} onChange={() => setAt(l)} />
                  <span><b>{l.name}</b><small>{l.place}<br />{l.addr[0]}</small></span>
                  {l.order ? <i className="ph ph-check" aria-hidden="true"></i> : <em>Coming soon</em>}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </section>
      {at ? <Order key={at.id} at={at} fields={fields} setFields={setFields} sending={sending} setSending={setSending} />
        : <section className="ord"><div className="wrap one"><p className="lead">Pick {orderPlaces} to see its menu and pickup times.</p></div></section>}
    </main>
  );
}

// One location's menu, order and payment.
function Order({ at, fields, setFields, sending, setSending }) {
  const CART = keyFor('tw-order', at), PAY_KEY = keyFor('tw-pay', at);
  const [shop, setShop] = useState(null);
  const [down, setDown] = useState('');              // 'off' while ordering is switched off, 'lost' when the menu didn't load
  const [order, setOrder] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [gone, setGone] = useState(false);           // something left the menu and came off the order
  const [pickup, setPickup] = useState('');
  const [picking, setPicking] = useState(null);      // the item whose size and choices are being picked
  const [flash, setFlash] = useState(null);
  const [errors, setErrors] = useState({});
  const [tip, setTip] = useState(null);              // { percent } or { other: '2.50' }
  const [quote, setQuote] = useState(null);          // { for, totalCents, taxCents, feeCents } or { for, problem }
  const [asked, setAsked] = useState(0);
  const [card, setCard] = useState(null);
  const [cardError, setCardError] = useState('');
  const [failure, setFailure] = useState(null);
  const [barAway, setBarAway] = useState(false);
  const dialog = useRef(null), cart = useRef(null), nameEl = useRef(null), phoneEl = useRef(null), busy = useRef(false);

  const refresh = useCallback(async () => {
    try {
      const r = await loadShop(at.order);
      if (r.status === 200) { setShop(r.body); setDown(''); } else setDown(r.status === 404 ? 'off' : 'lost');
    } catch { setDown('lost'); }
  }, [at]);

  useEffect(() => {
    try { setOrder((JSON.parse(stored('localStorage', CART)) || []).filter(l => l && l.size && Array.isArray(l.mods) && l.qty > 0)); } catch { /* an old or broken order: start empty */ }
    setLoaded(true);
  }, [CART]);
  useEffect(() => { if (loaded) store('localStorage', CART, JSON.stringify(order)); }, [CART, order, loaded]);

  // The menu, what is sold out and the pickup times, fresh every minute and when the guest comes back to the page
  useEffect(() => {
    const look = () => { if (!document.hidden && !busy.current) refresh(); };
    look();
    const timer = setInterval(look, 60000);
    document.addEventListener('visibilitychange', look);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', look); };
  }, [refresh]);

  const items = useMemo(() => new Map((shop?.menu ?? []).flatMap(s => s.products).map(i => [i.key, i])), [shop]);
  // Anything that left the menu comes off the order, and the page says so
  useEffect(() => {
    if (!shop || !loaded) return;
    const kept = order.filter(l => readLine(shop, items, l));
    if (kept.length < order.length) { setOrder(kept); setGone(true); }
  }, [shop, items, loaded, order]);
  const lines = shop ? order.flatMap(l => { const read = readLine(shop, items, l); return read ? [{ ...l, ...read, line: l }] : []; }) : [];

  // The phone bar steps aside once the order itself is on screen
  useEffect(() => {
    if (!cart.current) return;
    const io = new IntersectionObserver(([e]) => setBarAway(e.isIntersecting), { threshold: 0.05 });
    io.observe(cart.current);
    return () => io.disconnect();
  }, [shop, down]);
  useEffect(() => { if (picking && !dialog.current.open) dialog.current.showModal(); }, [picking]);
  useEffect(() => { if (!flash) return; const t = setTimeout(() => setFlash(null), 900); return () => clearTimeout(t); }, [flash]);

  // The coffee pages link to /order/#beans, the bags on the menu. It waits for the page to finish loading, since the
  // browser goes to the top then, and jumps straight there because a slow scroll can be cut short
  const jumped = useRef(false);
  useEffect(() => {
    if (!shop || jumped.current) return;
    jumped.current = true;
    const beans = location.hash === '#beans' ? shop.menu.findIndex(s => /bean/i.test(s.category)) : -1;
    if (beans < 0) return;
    const jump = () => requestAnimationFrame(() => document.getElementById(`sec-${beans}`)?.scrollIntoView({ behavior: 'instant' }));
    if (document.readyState === 'complete') jump(); else addEventListener('load', jump, { once: true });
  }, [shop]);

  const count = lines.reduce((n, l) => n + l.qty, 0), subtotal = lines.reduce((n, l) => n + l.each * l.qty, 0);
  const slots = shop?.pickup.slots ?? [];
  const times = [...(shop?.pickup.open ? [['asap', `Soonest, about ${shop.shop.prepMinutes} min`]] : []), ...slots.map(s => [s.at, s.label])];
  const open = times.length > 0;
  const pick = times.some(([v]) => v === pickup) ? pickup : times[0]?.[0] ?? '';
  const sent = lines.map(l => ({ menuItemId: l.size, quantity: l.qty, modifierIds: l.mods }));

  // The tax and fee come from Square, asked again whenever the order changes
  const priceFor = JSON.stringify([sent, subtotal]);
  useEffect(() => {
    if (!count || !open) return;
    let stale = false;
    const timer = setTimeout(async () => {
      let next = { problem: { title: 'We couldn\'t work out the total', body: 'Check your connection. Nothing was charged.' } };
      try {
        const r = await priceOrder(at.order, { lines: JSON.parse(priceFor)[0], ...(pick === 'asap' ? {} : { pickupAt: pick }) });
        if (r.status === 200) next = r.body;
        else if (r.status === 422) next = { problem: r.body };
      } catch { /* the words above */ }
      if (!stale) setQuote({ ...next, for: priceFor });
    }, 400);
    return () => { stale = true; clearTimeout(timer); };
  }, [at, priceFor, count, open, pick, asked]);
  const price = quote?.for === priceFor ? quote : null;

  // Square's card form, once there is something to pay for. The ids, not the shop: a refreshed menu must not empty a typed card.
  const appId = shop?.payments?.applicationId, locationId = shop?.payments?.locationId;
  const paying = count > 0 && !!appId;
  useEffect(() => {
    if (!paying) return;
    let gone = false, form = null;
    setCardError('');
    (async () => {
      const square = await loadSquare(appId);
      if (gone) return;
      form = await square.payments(appId, locationId).card({ style: { input: { fontSize: '16px', color: '#1B1815' }, '.input-container': { borderColor: '#1B1815', borderRadius: '8px' }, '.input-container.is-focus': { borderColor: '#34506E' } } });
      if (gone) return form.destroy();
      await form.attach('#card');
      if (!gone) setCard(form);
    })().catch(() => { if (!gone) setCardError('The card form didn\'t load. Refresh the page to try again.'); });
    return () => { gone = true; setCard(null); form?.destroy().catch(() => {}); };
  }, [paying, appId, locationId]);

  const add = line => {
    setOrder(o => o.some(l => same(l, line)) ? o.map(l => same(l, line) ? { ...l, qty: Math.min(10, l.qty + line.qty) } : l) : [...o, line]);
    setFlash(line.item);
  };
  const step = (line, by) => setOrder(o => o.flatMap(l => !same(l, line) ? [l] : l.qty + by < 1 ? [] : [{ ...l, qty: Math.min(10, l.qty + by) }]));

  // An item with one size and no choices goes straight in; anything else opens the picker
  const choose = it => {
    const first = it.sizes.find(s => !s.soldOut), lists = choiceLists(shop, it);
    if (it.sizes.length === 1 && !lists.length) return add({ item: it.key, size: first.id, mods: [], qty: 1 });
    setPicking({ it, size: first.id, qty: 1, missing: null, mods: lists.flatMap(l => l.options.filter(o => o.onByDefault && !o.soldOut).slice(0, l.maxSelected ?? undefined).map(o => o.id)) });
  };
  const pickLists = picking ? choiceLists(shop, picking.it) : [];
  const pickMod = (list, id) => setPicking(p => {
    const mine = list.options.map(o => o.id), had = p.mods.filter(m => mine.includes(m)), rest = p.mods.filter(m => !mine.includes(m));
    const next = list.single ? (id ? [id] : []) : had.includes(id) ? had.filter(m => m !== id) : list.maxSelected === null || had.length < list.maxSelected ? [...had, id] : had;
    return { ...p, missing: null, mods: [...rest, ...next] };
  });
  const pickedEach = picking ? picking.it.sizes.find(s => s.id === picking.size).priceCents + pickLists.flatMap(l => l.options).filter(o => picking.mods.includes(o.id)).reduce((n, o) => n + o.priceCents, 0) : 0;
  const addPicked = e => {
    const need = unfinished(pickLists, picking.mods);
    if (need) { e.preventDefault(); return setPicking(p => ({ ...p, missing: need.id })); }
    add({ item: picking.it.key, size: picking.size, mods: picking.mods, qty: picking.qty });
  };

  const typedTip = tip?.other !== undefined ? Math.round(Number(tip.other) * 100) || 0 : 0;
  const tipCents = !shop?.tips?.enabled || !tip ? 0 : tip.percent ? Math.round(subtotal * tip.percent / 100) : typedTip;
  const status = !shop ? 'Checking the menu' : shop.pickup.open ? `Open now, ready in about ${shop.shop.prepMinutes} min` : shop.pickup.line;
  const blocked = !count || !open || !card || sending || !price || !!price.problem;

  async function submit(e) {
    e.preventDefault();
    if (blocked || busy.current) return;
    const eN = fields.name.trim().length < 2 ? 'Enter the name to call out.' : '';
    const eP = !/^1?\d{10}$/.test(fields.phone.replace(/\D/g, '')) ? 'Enter a 10 digit mobile number.' : '';
    setErrors({ name: eN, phone: eP });
    if (eN) return nameEl.current.focus();
    if (eP) return phoneEl.current.focus();
    busy.current = true; setSending(true); setFailure(null);
    try {
      const token = await card.tokenize().catch(() => null);
      if (token?.status !== 'OK' || !token.token)
        return setFailure({ title: 'Check your card', body: token?.errors?.[0]?.message || 'The card form didn\'t answer. Nothing was charged. Try again.' });
      // One key per payment, kept in the tab: after a lost answer the next tap gets the same order back, never a second charge
      const before = stored('sessionStorage', PAY_KEY) || payKeys[at.id], key = before || crypto.randomUUID();
      payKeys[at.id] = key; store('sessionStorage', PAY_KEY, key);
      const forget = () => { payKeys[at.id] = null; store('sessionStorage', PAY_KEY, null); };
      let r;
      try {
        r = await placeOrder(at.order, {
          name: fields.name.trim(), phone: fields.phone.trim(), note: fields.note.trim() || undefined, lines: sent, tipCents,
          ...(pick === 'asap' ? {} : { pickupAt: pick }), shownTotalCents: price.totalCents, sourceId: token.token, idempotencyKey: key,
        });
      } catch { return setFailure(OFFLINE); }
      if (r.status === 200) {
        // Emptied here too: following the order takes this off the page before the saved copy would be updated
        forget(); store('localStorage', CART, '[]'); setOrder([]); setGone(false); setTip(null);
        location.hash = `order=${r.body.placed.orderId}&at=${at.id}`;
        scrollTo(0, 0);
        return;
      }
      if (r.status !== 422 || !r.body?.error) return setFailure(OFFLINE);
      if (!keepsKey(r.body.error)) forget();
      setFailure(r.body.error === 'details' && before ? otherPhone(at) : { title: r.body.title, body: r.body.body });
      if (r.body.error === 'price_changed') setQuote(null);
      if (!keepsKey(r.body.error) && r.body.error !== 'declined') { refresh(); setAsked(n => n + 1); }
    } finally { busy.current = false; setSending(false); }
  }
  const field = name => ({ value: fields[name], onChange: e => { setFields(f => ({ ...f, [name]: e.target.value })); setErrors(x => ({ ...x, [name]: '' })); } });

  return (
    <>
        <section className="open-now">
          <div className="wrap">
            {down && !shop ? null : <p className={`status${shop && !shop.pickup.open ? ' shut' : ''}`} role="status">{status}</p>}
            {shop?.fee ? <p className="fine fee">Each order has a {usd(shop.fee.cents)} online ordering fee. It covers the ordering service, not the menu prices.</p> : null}
          </div>
        </section>
        {down && (!shop || down === 'off') ? (
          <section className="ord">
            <div className="wrap one">
              <div className="note" role="alert">
                <h2>{down === 'off' ? 'Online ordering is off right now' : 'The menu didn\'t load'}</h2>
                <p>{down === 'off' ? `You can still order at ${at.spot}.` : `Check your connection and try again. You can also order at ${at.spot}.`}</p>
                <button className="btn" type="button" onClick={refresh}>Try again</button>
              </div>
            </div>
          </section>
        ) : !shop ? <div className="ord-wait" aria-hidden="true"></div> : (
          <section className="ord">
            <div className="wrap">
              <div>
                <nav className="jump" aria-label="Menu sections">
                  {shop.menu.map((s, i) => <a key={s.category} href={`#sec-${i}`} onClick={e => { e.preventDefault(); document.getElementById(`sec-${i}`).scrollIntoView({ behavior: 'smooth' }); }}>{s.category}</a>)}
                </nav>
                {shop.menu.map((s, i) => (
                  <section className="sec" id={`sec-${i}`} key={s.category}>
                    <h2>{s.category}</h2>
                    <ul className="items">
                      {s.products.map(it => (
                        <li key={it.key}>
                          <button className={`item${flash === it.key ? ' added' : ''}`} type="button" disabled={it.soldOut} onClick={() => choose(it)}>
                            <span><b>{it.name}</b>{it.description ? <small>{it.description}</small> : null}<span className="price">{it.hasSizes ? 'From ' : ''}{usd(it.fromCents)}</span></span>
                            {it.soldOut ? <span className="gone">Sold out</span> : <span className="add" aria-hidden="true"><i className={`ph ph-${flash === it.key ? 'check' : 'plus'}`}></i></span>}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
              <aside className="cart" id="your-order" aria-labelledby="cart-h" ref={cart}>
                <h2 id="cart-h">Your order</h2>
                <p className="cart-at"><i className="ph ph-map-pin" aria-hidden="true"></i><span>Pickup in <b>{at.name}</b>, {at.addr[0]}</span></p>
                {gone ? <p className="msg bad" role="alert">Something on your order sold out or changed, so we took it off.</p> : null}
                {count ? null : <p className="cart-empty">Nothing here yet. Tap an item to add it.</p>}
                <ul className="lines">
                  {lines.map(l => (
                    <li key={l.size + l.mods.join()}>
                      <span><b>{l.item.name}</b>{l.detail ? <small>{l.detail}</small> : null}</span>
                      <span className="amt">{usd(l.each * l.qty)}</span>
                      <span className="oq" role="group" aria-label={`Quantity of ${l.item.name}`}>
                        <button type="button" aria-label={l.qty === 1 ? `Remove ${l.item.name}` : 'One fewer'} onClick={() => step(l.line, -1)}><i className={`ph ph-${l.qty === 1 ? 'trash' : 'minus'}`}></i></button>
                        <span>{l.qty}</span>
                        <button type="button" aria-label="One more" disabled={l.qty >= 10} onClick={() => step(l.line, 1)}><i className="ph ph-plus"></i></button>
                      </span>
                    </li>
                  ))}
                </ul>
                {count ? (
                  <form className="pick" noValidate onSubmit={submit}>
                    <label>
                      Name for the order
                      <input name="name" autoComplete="name" maxLength="40" required aria-describedby="e-name" aria-invalid={errors.name ? true : undefined} ref={nameEl} {...field('name')} />
                      <span className="err" id="e-name">{errors.name}</span>
                    </label>
                    <label>
                      Mobile number
                      <input name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength="20" required aria-describedby="e-phone" aria-invalid={errors.phone ? true : undefined} ref={phoneEl} {...field('phone')} />
                      <span className="err" id="e-phone">{errors.phone}</span>
                    </label>
                    <label>
                      Pickup time
                      <select name="pickup" value={pick} onChange={e => setPickup(e.target.value)}>
                        {open ? times.map(([v, t]) => <option key={v} value={v}>{t}</option>) : <option value="">No pickup times right now</option>}
                      </select>
                    </label>
                    <label>Anything we should know? <textarea name="note" rows="2" maxLength="200" {...field('note')} /></label>
                    {shop.tips?.enabled ? (
                      <fieldset className="tips">
                        <legend>Tip</legend>
                        <div className="tip-row">
                          {shop.tips.presets.map(p => <button key={p} type="button" aria-pressed={tip?.percent === p} onClick={() => setTip(tip?.percent === p ? null : { percent: p })}>{p}%<small>{usd(Math.round(subtotal * p / 100))}</small></button>)}
                          <button type="button" aria-pressed={tip?.other !== undefined} onClick={() => setTip(tip?.other !== undefined ? null : { other: '' })}>Other</button>
                        </div>
                        {tip?.other !== undefined ? <label>Tip amount in dollars<input inputMode="decimal" placeholder="0.00" maxLength="8" value={tip.other} onChange={e => { const v = e.target.value; if (/^\d{0,4}(\.\d{0,2})?$/.test(v)) setTip({ other: v }); }} /></label> : null}
                      </fieldset>
                    ) : null}
                    <dl className="totals" aria-live="polite">
                      <div><dt>Subtotal</dt><dd>{usd(subtotal)}</dd></div>
                      {price && !price.problem ? <>
                        {price.feeCents ? <div><dt>{shop.fee?.label ?? 'Online ordering fee'}</dt><dd>{usd(price.feeCents)}</dd></div> : null}
                        <div><dt>Tax</dt><dd>{usd(price.taxCents)}</dd></div>
                        {tipCents ? <div><dt>Tip</dt><dd>{usd(tipCents)}</dd></div> : null}
                        <div className="total"><dt>Total</dt><dd>{usd(price.totalCents + tipCents)}</dd></div>
                      </> : <div className="total"><dt>Total</dt><dd>{price?.problem ? 'Not ready' : 'Working it out'}</dd></div>}
                    </dl>
                    <div className="cardbox">
                      <span className="cardlabel">Card</span>
                      <div id="card"></div>
                      {!card && !cardError ? <p className="fine">Loading the card form</p> : null}
                      {cardError ? <p className="msg bad" role="alert">{cardError}</p> : null}
                    </div>
                    {failure || price?.problem ? <p className="msg bad" role="alert"><b>{(failure || price.problem).title}.</b> {(failure || price.problem).body}{!failure ? <button className="again" type="button" onClick={() => setAsked(n => n + 1)}>Try again</button> : null}</p> : null}
                    <button className="btn pay" disabled={blocked}>{sending ? 'Placing your order' : price && !price.problem ? `Place order · ${usd(price.totalCents + tipCents)}` : 'Place order'}</button>
                    <p className="fine">Your card goes straight to Square, which takes the payment. This site never sees the number.</p>
                  </form>
                ) : null}
              </aside>
            </div>
          </section>
        )}
      {count ? (
        <a className={`bar${barAway ? ' away' : ''}`} href="#your-order" onClick={e => { e.preventDefault(); cart.current.scrollIntoView({ behavior: 'smooth' }); }}>
          <span>View order · {count} {count === 1 ? 'item' : 'items'}</span><span>{usd(subtotal)}</span>
        </a>
      ) : null}
      <dialog className="opt" aria-labelledby="opt-h" ref={dialog} onClose={() => setPicking(null)} onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
        {picking ? (
          <form method="dialog" onSubmit={addPicked}>
            <button className="x" type="button" aria-label="Close" onClick={() => dialog.current.close()}><i className="ph ph-x"></i></button>
            <h2 id="opt-h">{picking.it.name}</h2>
            {picking.it.sizes.length > 1 ? (
              <fieldset>
                <legend>Size</legend>
                {picking.it.sizes.map(s => (
                  <label className={`choice${s.soldOut ? ' off' : ''}`} key={s.id}>
                    <input type="radio" name="size" checked={picking.size === s.id} disabled={s.soldOut} onChange={() => setPicking(p => ({ ...p, size: s.id }))} />
                    {s.name}<em>{s.soldOut ? 'Sold out' : usd(s.priceCents)}</em>
                  </label>
                ))}
              </fieldset>
            ) : null}
            {pickLists.map(l => {
              const on = picking.mods, full = !l.single && l.maxSelected !== null && l.options.filter(o => on.includes(o.id)).length >= l.maxSelected;
              return (
                <fieldset key={l.id}>
                  <legend>{l.name} <span>{choiceWords(l)}</span></legend>
                  {picking.missing === l.id ? <p className="msg bad" role="alert">{choiceWords(l)} to add this.</p> : null}
                  {l.single && !l.minSelected ? <label className="choice"><input type="radio" name={l.id} checked={!l.options.some(o => on.includes(o.id))} onChange={() => pickMod(l, '')} />None<em></em></label> : null}
                  {l.options.map(o => {
                    const off = o.soldOut || (full && !on.includes(o.id));
                    return (
                      <label className={`choice${off ? ' off' : ''}`} key={o.id}>
                        <input type={l.single ? 'radio' : 'checkbox'} name={l.id} checked={on.includes(o.id)} disabled={off} onChange={() => pickMod(l, o.id)} />
                        {o.name}<em>{o.soldOut ? 'Sold out' : o.priceCents ? '+' + usd(o.priceCents) : ''}</em>
                      </label>
                    );
                  })}
                </fieldset>
              );
            })}
            <div className="foot">
              <div className="oq" role="group" aria-label="Quantity">
                <button type="button" aria-label="One fewer" onClick={() => setPicking(p => ({ ...p, qty: Math.max(1, p.qty - 1) }))}><i className="ph ph-minus"></i></button>
                <span>{picking.qty}</span>
                <button type="button" aria-label="One more" onClick={() => setPicking(p => ({ ...p, qty: Math.min(10, p.qty + 1) }))}><i className="ph ph-plus"></i></button>
              </div>
              <button className="btn" value="add">Add · {usd(pickedEach * picking.qty)}</button>
            </div>
          </form>
        ) : null}
      </dialog>
    </>
  );
}
