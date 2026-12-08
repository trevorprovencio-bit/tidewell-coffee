'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ORDER_API, url } from '@/lib/site';

const API = ORDER_API.replace(/\/$/, '');
const KEY = 'tw-order';
const LEAD = 15;      // minutes the counter needs to make an order
const LAST = 15;      // last pickup is this long before closing
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const usd = c => '$' + (c / 100).toFixed(2);
const clock = m => { const hh = Math.floor(m / 60), mm = m % 60; return `${hh % 12 || 12}${mm ? ':' + String(mm).padStart(2, '0') : ''}${hh < 12 ? 'am' : 'pm'}`; };

// Pickup times left today, read in the market's own timezone.
function slots({ timezone, hours }) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: timezone, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), mins = +p.hour * 60 + +p.minute;
  const today = hours[day];
  const out = [];
  if (today) {
    const [open, close] = today;
    if (mins >= open && mins + LEAD <= close - LAST + LEAD) out.push(['asap', `As soon as possible (${LEAD} min)`]);
    for (let t = Math.ceil(Math.max(mins + LEAD + 5, open + LEAD) / 15) * 15; t <= close - LAST; t += 15) out.push([`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`, `Today at ${clock(t)}`]);
  }
  let next = '';
  if (!out.length) for (let i = 1; i <= 7; i++) { const d = (day + i) % 7; if (hours[d]) { next = `${i === 1 ? 'tomorrow' : DAYS[d]} at ${clock(hours[d][0])}`; break; } }
  return { out, next, open: !!today && mins >= today[0] && mins < today[1], close: today && today[1] };
}

const same = (a, b) => a.item === b.item && a.variation === b.variation && a.mods.slice().sort().join() === b.mods.slice().sort().join();

export default function Order({ menu }) {
  const items = useMemo(() => new Map(menu.sections.flatMap(s => s.items).map(i => [i.id, i])), [menu]);
  const [placed, setPlaced] = useState(false);
  const [order, setOrder] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [times, setTimes] = useState(null);          // null until the page is running in the browser
  const [pickup, setPickup] = useState('');
  const [picking, setPicking] = useState(null);      // the drink whose size and add-ons are being chosen
  const [flash, setFlash] = useState(null);          // id of the item just added, for the tick on its button
  const [fields, setFields] = useState({ name: '', phone: '', note: '' });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState('');
  const [barAway, setBarAway] = useState(false);
  const dialog = useRef(null), cart = useRef(null), nameEl = useRef(null), phoneEl = useRef(null);

  // Back from Square after paying: show the thank you and empty the order
  useLayoutEffect(() => {
    if (new URLSearchParams(location.search).has('placed')) {
      try { localStorage.removeItem(KEY); } catch {}
      setPlaced(true);
      return;
    }
    try { setOrder((JSON.parse(localStorage.getItem(KEY)) || []).filter(l => items.has(l.item))); } catch {}
    setLoaded(true);
  }, [items]);
  useEffect(() => { if (loaded) try { localStorage.setItem(KEY, JSON.stringify(order)); } catch {} }, [order, loaded]);

  // Opening hours, checked again every minute
  useEffect(() => {
    const tick = () => setTimes(slots(menu.location));
    tick();
    const timer = setInterval(tick, 60000);
    return () => clearInterval(timer);
  }, [menu]);

  // The phone bar steps aside once the order itself is on screen
  useEffect(() => {
    if (!cart.current) return;
    const io = new IntersectionObserver(([e]) => setBarAway(e.isIntersecting), { threshold: 0.05 });
    io.observe(cart.current);
    return () => io.disconnect();
  }, [placed]);

  useEffect(() => { if (picking && !dialog.current.open) dialog.current.showModal(); }, [picking]);
  useEffect(() => { if (!flash) return; const t = setTimeout(() => setFlash(null), 900); return () => clearTimeout(t); }, [flash]);

  const lineInfo = l => {
    const it = items.get(l.item), v = it.variations.find(x => x.id === l.variation) || it.variations[0];
    const mods = it.modifierLists.flatMap(m => m.options).filter(o => l.mods.includes(o.id));
    const each = v.amount + mods.reduce((n, m) => n + m.amount, 0);
    return { it, each, detail: [it.variations.length > 1 ? v.name : '', ...mods.map(m => m.name)].filter(Boolean).join(', ') };
  };
  const add = line => {
    setOrder(o => o.some(l => same(l, line)) ? o.map(l => same(l, line) ? { ...l, qty: Math.min(10, l.qty + line.qty) } : l) : [...o, line]);
    setFlash(line.item);
  };
  const step = (i, by) => setOrder(o => o.flatMap((l, n) => n !== i ? [l] : l.qty + by < 1 ? [] : [{ ...l, qty: Math.min(10, l.qty + by) }]));

  // A drink with one size and no add-ons goes straight in; anything else opens the picker
  const choose = it => {
    if (it.variations.length === 1 && !it.modifierLists.length) return add({ item: it.id, variation: it.variations[0].id, mods: [], qty: 1 });
    const first = it.variations.find(v => !v.soldOut) || it.variations[0];
    setPicking({ it, variation: first.id, qty: 1, mods: it.modifierLists.map(m => m.max === 1 && m.min ? [m.options[0].id] : []) });
  };
  const pickMod = (k, id, list) => setPicking(p => {
    const cur = p.mods[k];
    const next = list.max === 1 ? (id ? [id] : []) : cur.includes(id) ? cur.filter(x => x !== id) : cur.length < list.max ? [...cur, id] : cur;
    return { ...p, mods: p.mods.map((m, n) => n === k ? next : m) };
  });
  const pickedIds = picking ? picking.mods.flat() : [];
  const pickedEach = picking ? picking.it.variations.find(v => v.id === picking.variation).amount + picking.it.modifierLists.flatMap(m => m.options).filter(o => pickedIds.includes(o.id)).reduce((n, o) => n + o.amount, 0) : 0;

  const count = order.reduce((n, l) => n + l.qty, 0), total = order.reduce((n, l) => n + lineInfo(l).each * l.qty, 0);
  const open = !!times?.out.length;
  const pick = times?.out.some(([v]) => v === pickup) ? pickup : times?.out[0]?.[0] ?? '';
  const status = !times ? 'Checking hours' : !API ? 'Online ordering opens soon' : open ? (times.open ? `Open now, until ${clock(times.close)}` : 'Taking orders for today') : `Closed for today. Ordering opens ${times.next}`;
  const message = failure || (sending ? 'Sending your order to Square' : !API ? 'Online ordering opens soon. For now, order at the counter inside Bodega Market.' : times && !open ? `Closed for today. Ordering opens ${times.next}.` : '');
  const blocked = !order.length || !open || !API || sending;

  async function submit(e) {
    e.preventDefault();
    if (blocked) return;
    const eN = fields.name.trim().length < 2 ? 'Enter the name to call out.' : '';
    const eP = fields.phone.replace(/\D/g, '').length < 10 ? 'Enter a 10 digit mobile number.' : '';
    setErrors({ name: eN, phone: eP });
    if (eN) return nameEl.current.focus();
    if (eP) return phoneEl.current.focus();
    setSending(true); setFailure('');
    try {
      const res = await fetch(API + '/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        items: order.map(l => ({ variation: l.variation, modifiers: l.mods, quantity: l.qty })),
        name: fields.name.trim(), phone: fields.phone.trim(), pickup: pick, note: fields.note.trim(),
      }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error || 'The order did not go through. Nothing was charged. Try again in a moment.');
      location.href = data.url;
    } catch (err) {
      setFailure(err instanceof TypeError ? 'Could not reach the ordering service. Nothing was charged. Check your connection and try again.' : err.message);
      setSending(false);
    }
  }
  const field = name => ({ value: fields[name], onChange: e => setFields(f => ({ ...f, [name]: e.target.value })) });

  if (placed) return (
    <main id="main">
      <section className="done" id="placed">
        <div className="wrap">
          <span className="art sun" aria-hidden="true"></span>
          <h1>Order placed.</h1>
          <p>Thanks. Square has emailed your receipt, and the counter at Bodega Market has your order. Give your name when you get there.</p>
          <a className="btn" href={url('/oceanside/')}>Directions and hours<i className="ph ph-arrow-right"></i></a>
        </div>
      </section>
    </main>
  );

  return (
    <>
      <main id="main">
        <div id="ordering">
          <section className="oh">
            <div className="wrap">
              <h1>Order ahead</h1>
              <p className="lead">Pick up at the counter inside Bodega Market, 3529 Cannon Rd in Oceanside. Order here, pay on Square, skip the line.</p>
              <p className={`status${times && (!API || !open) ? ' shut' : ''}`} id="status" role="status">{status}</p>
            </div>
          </section>
          <section className="ord">
            <div className="wrap">
              <div>
                <nav className="jump" id="jump" aria-label="Menu sections">
                  {menu.sections.map((s, i) => <a key={s.name} href={`#sec-${i}`}>{s.heading}</a>)}
                </nav>
                <div id="menu">
                  {menu.sections.map((s, i) => (
                    <section className="sec" id={`sec-${i}`} key={s.name}>
                      <h2>{s.heading}</h2>
                      <ul className="items">
                        {s.items.map(it => {
                          const lo = Math.min(...it.variations.map(v => v.amount));
                          return (
                            <li key={it.id}>
                              <button className={`item${flash === it.id ? ' added' : ''}`} disabled={it.soldOut} onClick={() => choose(it)}>
                                <span><b>{it.name}</b>{it.note ? <small>{it.note}</small> : null}<span className="price">{it.variations.length > 1 ? 'From ' : ''}{usd(lo)}</span></span>
                                {it.soldOut ? <span className="gone">Sold out</span> : <span className="add" aria-hidden="true"><i className={`ph ph-${flash === it.id ? 'check' : 'plus'}`}></i></span>}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  ))}
                </div>
              </div>
              <aside className="cart" id="your-order" aria-labelledby="cart-h" ref={cart}>
                <h2 id="cart-h">Your order</h2>
                {order.length ? null : <p className="cart-empty">Nothing here yet. Tap a drink to add it.</p>}
                <ul className="lines">
                  {order.map((l, i) => {
                    const x = lineInfo(l);
                    return (
                      <li key={l.variation + l.mods.join()}>
                        <span><b>{x.it.name}</b>{x.detail ? <small>{x.detail}</small> : null}</span>
                        <span className="amt">{usd(x.each * l.qty)}</span>
                        <span className="oq" role="group" aria-label={`Quantity of ${x.it.name}`}>
                          <button type="button" aria-label={l.qty === 1 ? 'Remove' : 'One fewer'} onClick={() => step(i, -1)}><i className={`ph ph-${l.qty === 1 ? 'trash' : 'minus'}`}></i></button>
                          <span>{l.qty}</span>
                          <button type="button" aria-label="One more" onClick={() => step(i, 1)}><i className="ph ph-plus"></i></button>
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {order.length ? (
                  <div>
                    <div className="sum"><span>Subtotal</span><span>{usd(total)}</span></div>
                    <p className="fine">Tax and any tip are added at payment.</p>
                    <form className="pick" noValidate onSubmit={submit}>
                      <label>
                        Name for the order
                        <input name="name" autoComplete="name" required aria-describedby="e-name" aria-invalid={errors.name ? true : undefined} ref={nameEl} {...field('name')} />
                        <span className="err" id="e-name">{errors.name}</span>
                      </label>
                      <label>
                        Mobile number
                        <input name="phone" type="tel" inputMode="tel" autoComplete="tel" required aria-describedby="e-phone" aria-invalid={errors.phone ? true : undefined} ref={phoneEl} {...field('phone')} />
                        <span className="err" id="e-phone">{errors.phone}</span>
                      </label>
                      <label>
                        Pickup time
                        <select name="pickup" value={pick} onChange={e => setPickup(e.target.value)}>
                          {open ? times.out.map(([v, t]) => <option key={v} value={v}>{t}</option>) : <option value="">No pickup times left today</option>}
                        </select>
                      </label>
                      <label>Anything we should know? <textarea name="note" rows="2" maxLength="200" {...field('note')} /></label>
                      <button className="btn pay" disabled={blocked}>Continue to payment<i className="ph ph-arrow-right"></i></button>
                      <p className={`msg${failure ? ' bad' : ''}`} role="status">{message}</p>
                      <p className="fine">You pay on Square's secure checkout. Card details never touch this site.</p>
                    </form>
                  </div>
                ) : null}
              </aside>
            </div>
          </section>
        </div>
      </main>
      {order.length ? (
        <a className={`bar${barAway ? ' away' : ''}`} href="#your-order">
          <span>View order · {count} {count === 1 ? 'item' : 'items'}</span><span>{usd(total)}</span>
        </a>
      ) : null}
      <dialog className="opt" aria-labelledby="opt-h" ref={dialog} onClose={() => setPicking(null)} onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
        {picking ? (
          <form method="dialog" onSubmit={() => add({ item: picking.it.id, variation: picking.variation, mods: pickedIds, qty: picking.qty })}>
            <button className="x" type="button" aria-label="Close" onClick={() => dialog.current.close()}><i className="ph ph-x"></i></button>
            <h2 id="opt-h">{picking.it.name}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: '20px' }}>
              {picking.it.variations.length > 1 ? (
                <fieldset>
                  <legend>Size</legend>
                  {picking.it.variations.map(v => (
                    <label className={`choice${v.soldOut ? ' off' : ''}`} key={v.id}>
                      <input type="radio" name="v" checked={picking.variation === v.id} disabled={v.soldOut} onChange={() => setPicking(p => ({ ...p, variation: v.id }))} />
                      {v.name}<em>{v.soldOut ? 'Sold out' : usd(v.amount)}</em>
                    </label>
                  ))}
                </fieldset>
              ) : null}
              {picking.it.modifierLists.map((m, k) => {
                const one = m.max === 1, on = picking.mods[k];
                return (
                  <fieldset key={m.id}>
                    <legend>{m.name} <span>{m.min ? 'Pick one' : 'Optional'}</span></legend>
                    {one && !m.min ? <label className="choice"><input type="radio" name={`m${k}`} checked={!on.length} onChange={() => pickMod(k, '', m)} />None<em></em></label> : null}
                    {m.options.map(o => (
                      <label className="choice" key={o.id}>
                        <input type={one ? 'radio' : 'checkbox'} name={`m${k}`} checked={on.includes(o.id)} onChange={() => pickMod(k, o.id, m)} />
                        {o.name}<em>{o.amount ? '+' + usd(o.amount) : ''}</em>
                      </label>
                    ))}
                  </fieldset>
                );
              })}
            </div>
            <div className="foot">
              <div className="oq" role="group" aria-label="Quantity">
                <button type="button" aria-label="One fewer" onClick={() => setPicking(p => ({ ...p, qty: Math.max(1, p.qty - 1) }))}><i className="ph ph-minus"></i></button>
                <span>{picking.qty}</span>
                <button type="button" aria-label="One more" onClick={() => setPicking(p => ({ ...p, qty: Math.min(10, p.qty + 1) }))}><i className="ph ph-plus"></i></button>
              </div>
              <button className="btn" value="add">Add to order · {usd(pickedEach * picking.qty)}</button>
            </div>
          </form>
        ) : null}
      </dialog>
    </>
  );
}
