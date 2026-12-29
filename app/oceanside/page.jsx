import './page.css';
import { LOCATIONS, asset, meta, url } from '@/lib/site';
import Birds from '@/components/Birds';
import SquareBoard from '@/components/SquareBoard';
import Locations from '@/components/Locations';

const { order } = LOCATIONS.find(l => l.id === 'oceanside');

export const metadata = meta({
  title: "Oceanside at Bodega Market | Tidewell Coffee Co.",
  description: "Tidewell coffee inside Bodega Market in Oceanside, with cold pressed juice, focaccia sandwiches and a full market. Open Monday to Saturday 7am to 3pm, Sunday 8am to 2pm.",
});

export default function OceansidePage() {
  return (
    <>
      <Birds />
      <main id="main">
        <section className="lp-hero">
          <div className="wrap">
            <div className="lp-card">
              <img src={asset('assets/photos/bags-shelf.jpg')} alt="Bags of Tidewell coffee on the counter at Bodega Market under the hand lettered hot coffee sign" />
              <div>
                <h1>Oceanside</h1>
                <p className="place">Inside Bodega Market</p>
                <p className="sub">
                  Our second home. Tidewell coffee on the bar of a family owned market, with juice, sandwiches and shelves worth a look.
                </p>
                <p className="lp-acts">
                  {order ? <a className="btn" href={url('/order/?at=oceanside')}>Order ahead<i className="ph ph-arrow-right"></i></a> : null}
                  <a className="btn" href="https://www.google.com/maps/search/?api=1&query=Bodega+Market+3529+Cannon+Rd+Oceanside+CA" target="_blank" rel="noopener">
                    Get directions
                    <i className="ph ph-arrow-up-right"></i>
                  </a>
                  <a className="btn ghost" href="#on-the-menu">See what is on</a>
                </p>
              </div>
            </div>
            <div className="lp-info">
              <div><h2>Address</h2><address>3529 Cannon Rd, Suite 2D<br />Oceanside, CA</address></div>
              <div><h2>Hours</h2><dl><div><dt>Monday to Saturday</dt><dd>7am to 3pm</dd></div><div><dt>Sunday</dt><dd>8am to 2pm</dd></div></dl></div>
              <div>
                <h2>Good to know</h2>
                <p>{order ? 'Order ahead and pick it up at the counter inside the market.' : 'Ordering ahead here is coming soon. For now, order at the counter inside the market.'} Sandwiches and juices for a group can be booked through catering.</p>
              </div>
            </div>
          </div>
        </section>
        <section>
          <div className="wrap">
            <div className="sec-head"><h2>What you will find at Bodega Market</h2><p className="muted">Coffee is only the start of it here.</p></div>
            <div className="lp-feats">
              <article className="lp-feat reveal">
                <img src={asset('assets/photos/bodega/web/latte-cup.jpg')} alt="A latte with leaf art in a Bodega Market cup" loading="lazy" />
                <h3>Tidewell on the bar</h3>
                <p>Espresso drinks, cold brew and loose leaf tea, all made with our beans.</p>
              </article>
              <article className="lp-feat reveal">
                <img src={asset('assets/photos/bodega/web/juices-hands.jpg')} alt="Hands holding four bottles of Bodega Market cold pressed juice" loading="lazy" />
                <h3>Cold pressed juice</h3>
                <p>Pressed in house, from Green #1 to black cherry.</p>
              </article>
              <article className="lp-feat reveal">
                <img src={asset('assets/photos/bodega/web/sandwich-close.jpg')} alt="A focaccia sandwich layered with turkey, provolone and arugula" loading="lazy" />
                <h3>Focaccia sandwiches</h3>
                <p>Italian, turkey pesto and caprese, all on fresh baked focaccia.</p>
              </article>
              <article className="lp-feat reveal">
                <img src={asset('assets/photos/bodega/web/shop-shelves.jpg')} alt="Shelves of snacks and pantry goods inside Bodega Market" loading="lazy" />
                <h3>A full market</h3>
                <p>Snacks, pantry goods and cold drinks to grab on your way out.</p>
              </article>
            </div>
          </div>
        </section>
        <section className="lp-list grain" id="on-the-menu">
          <div className="wrap">
            <div className="sec-head">
              <h2>On at Oceanside</h2>
              <a className="link" href={url('/catering/#food')}>Order for a group<i className="ph ph-arrow-right"></i></a>
            </div>
            <SquareBoard />
          </div>
        </section>
        <section className="lp-next">
          <div className="wrap">
            <div>
              <h2>Up in the hills?</h2>
              <p className="lead">The original Tidewell cart is at The Sanctuary by The Lost Abbey in San Marcos.</p>
              <a className="link" href={url('/visit/#contact')}>Get in touch<i className="ph ph-arrow-right"></i></a>
            </div>
            <div><Locations only="san-marcos" /></div>
          </div>
        </section>
      </main>
    </>
  );
}
