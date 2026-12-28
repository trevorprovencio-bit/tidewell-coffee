'use client';
// Everything that frames a page: ticker, nav and mobile menu.
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { LINKS, LOCATIONS, TICKER, asset, url } from '@/lib/site';
import Sun from './Sun';
import Socials from './Socials';

export default function Shell({ children }) {
  const path = (usePathname() || '/').replace(/\/?$/, '/');
  const inVisit = path === '/visit/' || LOCATIONS.some(l => l.page === path);

  const [navOpen, setNavOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const dropTrig = useRef(null), dropWrap = useRef(null);

  // The stylesheet keys the open states off the body.
  useEffect(() => { document.body.classList.toggle('nav-open', navOpen); }, [navOpen]);
  useEffect(() => {
    const onKey = e => {
      if (e.key !== 'Escape') return;
      if (dropOpen) { setDropOpen(false); dropTrig.current?.focus(); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [dropOpen]);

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
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="ticker"><div className="ticker-track">{tick}{tick}</div></div>
      <header className={`nav${dropOpen ? ' drop-open' : ''}`} onMouseLeave={() => setDropOpen(false)}>
        <a href={url('/')} aria-label="Tidewell Coffee Co. home"><span className="art logo"></span></a>
        <nav className="nav-links" aria-label="Shop and menu">{LINKS.slice(0, 3).map(navLink)}</nav>
        <div className="nav-right">
          <nav className="nav-links" aria-label="Visit and contact">{LINKS.slice(3).map(navLink)}</nav>
          <a className="btn sm order-btn" href={url('/order/')}>Order</a>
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
      {children}
    </>
  );
}
