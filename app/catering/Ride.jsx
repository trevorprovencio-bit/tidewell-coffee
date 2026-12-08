'use client';
import { useEffect } from 'react';

// The skater's position along the line follows how far the "How it works" section has scrolled through the screen.
export default function Ride() {
  useEffect(() => {
    const track = document.querySelector('.track'), rider = track?.querySelector('.skater'), how = document.querySelector('#how');
    if (!track || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let q = false, lastP = 0;
    const ride = () => {
      q = false;
      const top = track.getBoundingClientRect().top;
      if (top > innerHeight + 200 || top < -600) return;
      const p = Math.max(0, Math.min(1, (innerHeight * 0.85 - top) / (innerHeight * 0.6)));
      rider.style.setProperty('--x', (p * (track.clientWidth - rider.offsetWidth)).toFixed(1) + 'px');
      rider.style.setProperty('--tilt', (Math.max(-6, Math.min(6, (p - lastP) * 400)) + Math.sin(p * 40) * 2).toFixed(2) + 'deg');
      how.style.setProperty('--turn', (p * 180).toFixed(1));
      lastP = p;
    };
    const onScroll = () => { if (!q) { q = true; requestAnimationFrame(ride); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', ride);
    ride();
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', ride); };
  }, []);
  return null;
}
