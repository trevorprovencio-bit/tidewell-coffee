'use client';
import { useEffect } from 'react';

// Draws each list's dotted leaders once, when a third of it is on screen.
export default function DrawLeaders() {
  useEffect(() => {
    const lists = [...document.querySelectorAll('.items')];
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('drawn'); io.unobserve(e.target); } }), { threshold: 0.3 });
    lists.forEach(ul => io.observe(ul));
    const safety = setTimeout(() => { if (!document.querySelector('.items.drawn')) lists.forEach(ul => ul.classList.add('drawn')); }, 3000);
    return () => { io.disconnect(); clearTimeout(safety); };
  }, []);
  return null;
}
