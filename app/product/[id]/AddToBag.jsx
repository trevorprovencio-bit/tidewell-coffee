'use client';
import { useState } from 'react';
import { useBag } from '@/components/Shell';

// DRAFT: confirm which grinds you offer
const GRINDS = [['Whole bean', 'Whole bean'], ['Drip grind', 'Drip'], ['Espresso grind', 'Espresso'], ['French press grind', 'French press']];

export default function AddToBag({ id }) {
  const { add } = useBag();
  const [grind, setGrind] = useState(GRINDS[0][0]);
  const [qty, setQty] = useState(1);
  const step = by => setQty(q => Math.max(1, Math.min(12, q + by)));
  return (
    <form className="add" noValidate onSubmit={e => { e.preventDefault(); add(id, grind, qty); setQty(1); }}>
      <fieldset>
        <legend>Grind</legend>
        {GRINDS.map(([value, label]) => (
          <label className="chip" key={value}><input type="radio" name="grind" value={value} checked={grind === value} onChange={() => setGrind(value)} />{label}</label>
        ))}
      </fieldset>
      <div className="buy">
        <span className="qty">
          <button type="button" aria-label="One fewer" onClick={() => step(-1)}><i className="ph ph-minus"></i></button>
          <output aria-live="polite">{qty}</output>
          <button type="button" aria-label="One more" onClick={() => step(1)}><i className="ph ph-plus"></i></button>
        </span>
        {' '}
        <button className="btn">Add to bag<i className="ph ph-arrow-right"></i></button>
      </div>
    </form>
  );
}
