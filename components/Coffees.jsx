import { COFFEES, asset, url } from '@/lib/site';

// The four coffees, as full width rows (homepage lineup) or as cards (product page "more coffees").
export default function Coffees({ as = 'cards', skip }) {
  const list = COFFEES.filter(c => c.id !== skip);
  if (as === 'rows') return (
    <div>
      {list.map(c => (
        <a className="row" key={c.id} href={url(`/product/${c.id}/`)} style={{ '--tint': c.tint }}>
          <div className="row-img"><img src={asset(`assets/label-${c.id}.jpg`)} alt={`${c.name} bag label`} loading="lazy" /></div>
          <div className="row-copy"><h3>{c.name}</h3><p className="row-notes">{c.notes}.</p>
            <dl><div><dt>Origin</dt><dd>{c.origin}</dd></div><div><dt>Profile</dt><dd>{c.roast}</dd></div><div><dt>Bag</dt><dd>12 oz, ${c.price}</dd></div></dl>
            <span className="btn">Shop {c.name}<i className="ph ph-arrow-right"></i></span>
          </div>
        </a>
      ))}
    </div>
  );
  return list.map(c => (
    <a className="card reveal" key={c.id} href={url(`/product/${c.id}/`)} style={{ '--tint': c.tint }}>
      <div className="card-img"><span className="badge">{c.badge}</span><img src={asset(`assets/label-${c.id}.jpg`)} alt={`${c.name} bag label`} loading="lazy" /></div>
      <h3>{c.name}</h3><p className="muted">{c.notes}</p>
      <p className="price">${c.price}<span className="muted" style={{ fontWeight: 400, fontSize: 14 }}>{c.origin}, 12 oz</span></p>
    </a>
  ));
}
