import { COFFEES, LOCATIONS, ORDER_URL, url } from '@/lib/site';
import Socials from './Socials';
import Newsletter from './Newsletter';

export default function Footer() {
  return (
    <footer>
      <span className="art skater rider" aria-hidden="true"></span>
      <div className="wrap">
        <span className="art logo" role="img" aria-label="Tidewell Coffee Co."></span>
        <div className="foot-grid">
          <div><h4>Shop</h4>{COFFEES.map(c => <a key={c.id} href={url(`/product/${c.id}/`)}>{c.name}</a>)}</div>
          <div><h4>Cafe</h4><a href={ORDER_URL}>Order ahead</a><a href={url('/menu/')}>Menu</a><a href={url('/catering/')}>Catering</a><a href={url('/#story')}>Our story</a></div>
          <div><h4>Find us</h4>{LOCATIONS.map(l => <a key={l.id} href={url(l.page)}>{l.name}</a>)}<a href={url('/visit/#contact')}>Contact</a></div>
          <div><h4>Notes from the roaster</h4><p>New roasts and cafe news, sent now and then.</p><Newsletter /></div>
        </div>
        <Socials where="in-foot" />
        <div className="legal">
          <span>© 2026 Tidewell Coffee Co. Small batch in San Diego, CA.</span>
          <span><a href={url('/privacy/')}>Privacy policy</a><a href={url('/terms/')}>Terms</a></span>
        </div>
      </div>
    </footer>
  );
}
