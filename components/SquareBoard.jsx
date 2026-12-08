import menu from '@/data/square-menu.json';
import Sun from './Sun';

// The Oceanside menu board, drawn from data/square-menu.json (pulled from Square by tools/square-menu-sync.mjs).
// Which Square categories go in which column. A category Square adds later lands in the last column.
const COLUMNS = [['Specialty Lattes'], ['Coffees', 'Matcha'], ['Teas & Refreshers', 'Whole Bean Coffee']];
// Square's sold out switch stays on until someone clears it at the register, and the menu is only
// pulled now and then, so the board lists prices and leaves "sold out" to the counter. The order page does use it.
const SHOW_SOLD_OUT = false;
const money = cents => (cents / 100).toFixed(2);
const uniq = a => [...new Set(a)];

function Line({ it }) {
  // "Earl Grey 12 oz", "Hibiscus 12 oz" and so on come down to the sizes and prices they share.
  const oz = it.variations.map(v => v.name.match(/(\d+)\s*oz$/i)?.[1]);
  const sizes = it.variations.length > 1 && oz.every(Boolean) ? uniq(oz).join(' or ') + ' oz' : '';
  const note = [sizes, it.note].filter(Boolean).join(' · ');
  const out = SHOW_SOLD_OUT && it.soldOut;
  return (
    <li className={out ? 'out' : undefined}>
      <span className="n">{it.name}{note ? <small>{note}</small> : null}</span><i className="dots"></i>
      <b>{out ? 'Sold out' : uniq(it.variations.map(v => money(v.amount))).join(' / ')}</b>
    </li>
  );
}

export default function SquareBoard() {
  const placed = new Set(COLUMNS.flat());
  const cols = COLUMNS.map((names, i) => [...names, ...(i === COLUMNS.length - 1 ? menu.sections.map(s => s.name).filter(n => !placed.has(n)) : [])]
    .map(n => menu.sections.find(s => s.name === n)).filter(Boolean));
  const when = new Date(menu.synced).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/Los_Angeles' });
  return (
    <>
      <div className="lp-cols">
        {cols.map((secs, i) => secs.length ? (
          <div className="reveal" key={i}>
            {secs.map(s => (
              <div className="sq-sec" key={s.name}><h3><Sun />{s.heading}</h3><ul>{s.items.map(it => <Line key={it.id} it={it} />)}</ul></div>
            ))}
            {i === 0 ? <span className="art skater lp-art" role="img" aria-label="Line drawing of a skater under a sunburst"></span> : null}
          </div>
        ) : null)}
      </div>
      <p className="sq-stamp">Prices straight from the Bodega Market register, last checked {when}.</p>
    </>
  );
}
