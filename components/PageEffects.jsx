'use client';
import { useEffect } from 'react';

// Scroll driven touches shared by every page: section reveals, the tagline lighting up word by word,
// the lineup parallax, tile art idling and the footer skater. All of it only toggles classes or
// custom properties; the motion itself is in the stylesheet.
export default function PageEffects() {
  useEffect(() => {
    const $$ = s => [...document.querySelectorAll(s)];
    const off = [];
    const listen = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); off.push(() => target.removeEventListener(type, fn, opts)); };
    const observe = (io, els) => { els.forEach(el => io.observe(el)); off.push(() => io.disconnect()); };

    // Section reveals, once each
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    observe(io, $$('.reveal'));
    // Safety net: if the observer never reports, show everything rather than leave it hidden
    const safety = setTimeout(() => { if (!document.querySelector('.reveal.in')) $$('.reveal').forEach(el => el.classList.add('in')); }, 3000);
    off.push(() => clearTimeout(safety));

    // Tagline lights up one word at a time as it crosses a trigger line
    const words = $$('.tagline .w');
    let queued = false;
    const paint = () => { queued = false; const line = innerHeight * 0.72; words.forEach(w => { if (w.getBoundingClientRect().top < line) w.classList.add('on'); }); };
    listen(window, 'scroll', () => { if (!queued) { queued = true; requestAnimationFrame(paint); } }, { passive: true });
    paint();

    // Lineup parallax: feed each row its distance from the viewport centre as --p
    const rows = $$('.row');
    if (rows.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let pxQueued = false;
      const pxPaint = () => {
        pxQueued = false;
        rows.forEach(r => {
          const b = r.getBoundingClientRect();
          if (b.bottom < -200 || b.top > innerHeight + 200) return;
          const p = (innerHeight / 2 - (b.top + b.height / 2)) / innerHeight;
          r.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(3));
        });
      };
      listen(window, 'scroll', () => { if (!pxQueued) { pxQueued = true; requestAnimationFrame(pxPaint); } }, { passive: true });
      listen(window, 'resize', pxPaint);
      pxPaint();
    }

    // Tile art idles only while its tile is on screen
    observe(new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)), { threshold: 0.3 }), $$('.tile'));

    // The footer skater only rides while the footer edge is on screen
    const rider = document.querySelector('.rider'), footer = document.querySelector('footer');
    if (rider && footer) observe(new IntersectionObserver(([e]) => rider.classList.toggle('go', e.isIntersecting), { rootMargin: '0px 0px -40px 0px' }), [footer]);

    return () => off.forEach(fn => fn());
  }, []);
  return null;
}
