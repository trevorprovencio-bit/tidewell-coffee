'use client';
// Everything that frames a page: ticker, nav, mobile menu and the bag drawer. The bag lives here
// so any page can add to it through useBag().
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { COFFEES, LINKS, LOCATIONS, TICKER, asset, money, url } from '@/lib/site';
import Sun from './Sun';
import Socials from './Socials';

const BagContext = createContext(null);
export const useBag = () => useContext(BagContext);
const BAG_KEY = 'tw-bag';

export default function Shell({ children }) {
  const path = (usePathname() || '/').replace(/\/?$/, '/');
  const inVisit = path === '/visit/' || LOCATIONS.some(l => l.page === path);

  const [navOpen, setNavOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [bag, setBag] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [note, setNote] = useState('Shipping and tax are worked out at checkout.');
  const bagBtn = useRef(null), bagClose = useRef(null), dropTrig = useRef(null), dropWrap = useRef(null);
  const wasOpen = useRef(false);

  // The bag is kept in memory and mirrored to localStorage so it survives a page change.
  // Front end only: checkout is handed to Square when the shop goes live.
  useEffect(() => {
    try { setBag((JSON.parse(localStorage.getItem(BAG_KEY)) || []).filter(i => COFFEES.some(c => c.id === i.id))); } catch (e) { /* private window */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch (e) { /* private window: the bag still works for this page */ }
  }, [bag, loaded]);

  // The stylesheet keys the open states off the body.
  useEffect(() => { document.body.classList.toggle('nav-open', navOpen); }, [navOpen]);
  useEffect(() => {
    document.body.classList.toggle('bag-open', bagOpen);
    if (bagOpen) { setNavOpen(false); bagClose.current?.focus(); } else if (wasOpen.current) bagBtn.current?.focus();
    wasOpen.current = bagOpen;
  }, [bagOpen]);
  useEffect(() => {
    const onKey = e => {
      if (e.key !== 'Escape') return;
      if (bagOpen) setBagOpen(false);
      else if (dropOpen) { setDropOpen(false); dropTrig.current?.focus(); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [bagOpen, dropOpen]);

  const add = useCallback((id, grind, qty) => {
    setBag(b => b.some(i => i.id === id && i.grind === grind) ? b.map(i => i.id === id && i.grind === grind ? { ...i, qty: i.qty + qty } : i) : [...b, { id, grind, qty }]);
    setBagOpen(true);
  }, []);
  const change = (k, by) => setBag(b => b.map((i, n) => n === k ? { ...i, qty: Math.max(1, i.qty + by) } : i));
  const remove = k => setBag(b => b.filter((_, n) => n !== k));

  const count = bag.reduce((n, i) => n + i.qty, 0);
  const total = bag.reduce((n, i) => n + i.qty * +COFFEES.find(c => c.id === i.id).price, 0);

  const navLink = ([label, href]) => label === 'Visit' ? (
    <div className="has-drop" key={label} ref={dropWrap}
      onMouseEnter={() => setDropOpen(true)} onFocus={() => setDropOpen(true)}
      onBlur={e => { if (!dropWrap.current.contains(e.relatedTarget)) setDropOpen(false); }}>
      <a className="drop-trigger" href={url(href)} aria-haspopup="true" aria-expanded={dropOpen} aria-current={inVisit ? 'page' : undefined} ref={dropTrig}>Visit<i className="ph ph-caret-down"></i></a>
      <div className="drop"><div className="drop-in">
        {LOCATIONS.map(l => (
          <div className="drop-card" key={l.id}>
            <img src={asset(l.img)} alt="" loading="lazy" />
            <div className="drop-copy"><h3>{l.name}</h3><p>{l.place}</p>
              <p className="drop-acts"><a className="btn" href={url(l.page)}>Read more</a><a className="btn" href={l.map} target="_blank" rel="noopener">Directions</a></p>
            </div>
          </div>
        ))}
      </div></div>
    </div>
  ) : (
    <a key={label} href={url(href)} aria-current={href === path ? 'page' : undefined} onMouseEnter={() => setDropOpen(false)}>{label}</a>
  );

  const tick = TICKER.map(t => [<span key={t}>{t}</span>, <span key={t + 's'} aria-hidden="true"><Sun /></span>]);

  return (
    <BagContext.Provider value={{ add }}>
      <a className="skip" href="#main">Skip to content</a>
      <div className="ticker"><div className="ticker-track">{tick}{tick}</div></div>
      <header className={`nav${dropOpen ? ' drop-open' : ''}`} onMouseLeave={() => setDropOpen(false)}>
        <a href={url('/')} aria-label="Tidewell Coffee Co. home"><span className="art logo"></span></a>
        <nav className="nav-links" aria-label="Shop and menu">{LINKS.slice(0, 3).map(navLink)}</nav>
        <div className="nav-right">
          <nav className="nav-links" aria-label="Visit and contact">{LINKS.slice(3).map(navLink)}</nav>
          <button className="btn sm bag-btn" aria-haspopup="dialog" aria-controls="bag" aria-label={`Open bag, ${count} ${count === 1 ? 'item' : 'items'}`} ref={bagBtn} onClick={() => setBagOpen(true)}>
            Bag<span className="bag-count" aria-hidden="true">{count}</span>
          </button>
          <button className="nav-toggle" aria-label={navOpen ? 'Close menu' : 'Open menu'} aria-expanded={navOpen} onClick={() => setNavOpen(o => !o)}><span></span><span></span></button>
        </div>
      </header>
      <div className="menu-panel" inert={!navOpen} onClick={e => { if (e.target.closest('a')) setNavOpen(false); }}>
        {LINKS.map(([label, href], i) => [
          <a key={label} href={url(href)} style={{ '--i': i }}>{label}</a>,
          label === 'Visit' && LOCATIONS.map(l => <a key={l.id} className="sub" href={url(l.page)} style={{ '--i': i }}>{l.name}</a>),
        ])}
        <Socials where="in-menu" />
      </div>
      <div className="bag-scrim" onClick={() => setBagOpen(false)}></div>
      <aside className={`bag${count ? '' : ' empty'}`} id="bag" role="dialog" aria-modal="true" aria-label="Your bag" inert={!bagOpen}>
        <div className="bag-head"><h2>Your bag</h2><button className="bag-close" aria-label="Close bag" ref={bagClose} onClick={() => setBagOpen(false)}><i className="ph ph-x"></i></button></div>
        <div className="bag-body">
          {count ? (
            <ul>
              {bag.map((i, k) => {
                const c = COFFEES.find(c => c.id === i.id);
                return (
                  <li key={i.id + i.grind}>
                    <span className="bag-thumb" style={{ '--tint': c.tint }}><img src={asset(`assets/label-${c.id}.jpg`)} alt="" /></span>
                    <div><b>{c.name}</b><span className="muted">12 oz, {i.grind.toLowerCase()}</span>
                      <span className="qty">
                        <button aria-label={`One fewer ${c.name}`} onClick={() => change(k, -1)}><i className="ph ph-minus"></i></button>
                        <output>{i.qty}</output>
                        <button aria-label={`One more ${c.name}`} onClick={() => change(k, 1)}><i className="ph ph-plus"></i></button>
                      </span>
                    </div>
                    <div className="bag-side"><b>{money(i.qty * +c.price)}</b><button className="bag-rm" onClick={() => remove(k)}>Remove</button></div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="bag-empty">
              <span className="art sun" aria-hidden="true"></span><h3>Nothing in here yet</h3>
              <p className="muted">Four coffees are waiting, all roasted in small batches.</p>
              <a className="btn" href={url('/#shop')} onClick={() => setBagOpen(false)}>Shop the beans<i className="ph ph-arrow-right"></i></a>
            </div>
          )}
        </div>
        <div className="bag-foot">
          <p className="bag-total"><span>Subtotal</span><b>{money(total)}</b></p>
          <button className="btn bag-checkout" onClick={() => setNote('Checkout is not switched on yet. Your bag is saved on this device for when it is.')}>Checkout<i className="ph ph-arrow-right"></i></button>
          <p className="bag-note" role="status">{note}</p>
        </div>
      </aside>
      {children}
    </BagContext.Provider>
  );
}
