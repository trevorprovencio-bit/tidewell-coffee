import { LOCATIONS, asset, url } from '@/lib/site';

// Location cards. "full" adds the blurb; "only" shows a single location.
export default function Locations({ full = false, only }) {
  return LOCATIONS.filter(l => !only || l.id === only).map(l => (
    <article className="loc reveal" id={l.id} key={l.id}>
      <img src={asset(l.img)} alt={l.alt} loading="lazy" />
      <div className="loc-body">
        <h3>{l.name}</h3>
        {l.cardPlace === false ? null : <p className="loc-place">{l.place}</p>}
        {full ? <p>{l.blurb}</p> : null}
        <address>{l.addr[0]}<br />{l.addr[1]}</address>
        <dl>{l.hours.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl>
        <p className="loc-links">
          <a className="btn sm" href={l.map} target="_blank" rel="noopener">Get directions<i className="ph ph-arrow-up-right"></i></a>
          <a className="link" href={url(l.page)}>What is at {l.name}<i className="ph ph-arrow-right"></i></a>
        </p>
      </div>
    </article>
  ));
}
