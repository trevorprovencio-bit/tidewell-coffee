import './page.css';
import { asset, meta, url } from '@/lib/site';
import Birds from '@/components/Birds';
import Locations from '@/components/Locations';

export const metadata = meta({
  title: "San Marcos coffee cart at The Sanctuary | Tidewell Coffee Co.",
  description: "The Tidewell coffee cart at The Sanctuary by The Lost Abbey in San Elijo Hills, San Marcos. Espresso, specialty lattes, matcha and pastries.",
});

export default function SanMarcosPage() {
  return (
    <>
      <Birds />
      <main id="main">
        <section className="lp-hero">
          <div className="wrap">
            <div className="lp-card">
              <img src={asset('assets/photos/cart-front.jpg')} alt="The Tidewell coffee cart with its lettered front panel and a red espresso machine" />
              <div>
                <h1>San Marcos</h1>
                <p className="place">At The Sanctuary by The Lost Abbey</p>
                <p className="sub">The original Tidewell cart, parked in San Elijo Hills and pouring to order.</p>
                <p className="lp-acts">
                  <a className="btn" href={url('/order/?at=san-marcos')}>Order ahead<i className="ph ph-arrow-right"></i></a>
                  <a className="btn" href="https://www.google.com/maps/search/?api=1&query=1215+San+Elijo+Rd+S+San+Marcos+CA" target="_blank" rel="noopener">
                    Get directions
                    <i className="ph ph-arrow-up-right"></i>
                  </a>
                  <a className="btn ghost" href={url('/menu/')}>See the full menu</a>
                </p>
              </div>
            </div>
            <div className="lp-info">
              <div><h2>Address</h2><address>1215 San Elijo Rd S<br />San Marcos, CA</address></div>
              <div><h2>Hours</h2><dl><div><dt>Every day</dt><dd>7am to 1pm</dd></div></dl></div>
              <div><h2>Good to know</h2><p>Walk up and order at the cart, or order ahead and skip the line. Bags of all four coffees are on the counter to take home.</p></div>
            </div>
          </div>
        </section>
        <section>
          <div className="wrap">
            <div className="sec-head">
              <h2>What you will find at the cart</h2>
              <p className="muted">Everything is made to order, right in front of you.</p>
            </div>
            <div className="lp-feats">
              <article className="lp-feat reveal">
                <img src={asset('assets/photos/web/pour-hot.jpg')} alt="Steamed milk being poured into a Tidewell cup" loading="lazy" />
                <h3>Espresso bar</h3>
                <p>Espresso, cortados, flat whites and lattes, pulled on the machine on the cart.</p>
              </article>
              <article className="lp-feat reveal">
                <img src={asset('assets/photos/web/iced-pour.jpg')} alt="Cream being poured into an iced coffee in a Tidewell cup" loading="lazy" />
                <h3>Specialty lattes</h3>
                <p>Honey cinnamon, sea salt maple, lavender and more, hot or over ice.</p>
              </article>
              <article className="lp-feat reveal">
                <img src={asset('assets/photos/web/matcha-plate.jpg')} alt="An iced matcha latte in a Tidewell cup" loading="lazy" />
                <h3>Matcha and refreshers</h3>
                <p>First flush matcha, coastal lemonades, chai and London fog.</p>
              </article>
              <article className="lp-feat reveal">
                <img src={asset('assets/photos/web/pastries.jpg')} alt="A pastry case with scones, muffins and crumb cake" loading="lazy" />
                <h3>Pastries</h3>
                <p>A case of scones, muffins and crumb cake to go with your cup.</p>
              </article>
            </div>
          </div>
        </section>
        <section className="lp-list grain" id="on-the-menu">
          <div className="wrap">
            <div className="sec-head">
              <h2>On the cart menu</h2>
              <a className="link" href={url('/menu/')}>Full menu with prices<i className="ph ph-arrow-right"></i></a>
            </div>
            <div className="lp-cols">
              <div className="reveal">
                <h3>
                  <svg className="burst" viewBox="-12 -12 24 24" fill="currentColor" aria-hidden="true">
                    <circle r="3" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(0)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(30)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(60)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(90)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(120)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(150)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(180)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(210)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(240)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(270)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(300)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(330)" />
                  </svg>
                  Coffees
                </h3>
                <ul>
                  <li><span className="n">Espresso</span><i className="dots"></i><b>4.50</b></li>
                  <li><span className="n">Macchiato</span><i className="dots"></i><b>4.75</b></li>
                  <li><span className="n">Americano</span><i className="dots"></i><b>5.00</b></li>
                  <li><span className="n">Cappuccino</span><i className="dots"></i><b>5.00</b></li>
                  <li><span className="n">Flat white</span><i className="dots"></i><b>5.00</b></li>
                  <li><span className="n">Cortado</span><i className="dots"></i><b>5.00</b></li>
                  <li><span className="n">Cold brew</span><i className="dots"></i><b>5.50</b></li>
                  <li><span className="n">Latte</span><i className="dots"></i><b>6.00</b></li>
                </ul>
              </div>
              <div className="reveal">
                <h3>
                  <svg className="burst" viewBox="-12 -12 24 24" fill="currentColor" aria-hidden="true">
                    <circle r="3" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(0)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(30)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(60)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(90)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(120)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(150)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(180)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(210)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(240)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(270)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(300)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(330)" />
                  </svg>
                  Specialty lattes
                </h3>
                <ul>
                  <li><span className="n">Honey cinnamon</span><i className="dots"></i><b>6.25</b></li>
                  <li><span className="n">Vanilla cardamom</span><i className="dots"></i><b>6.25</b></li>
                  <li><span className="n">Sea salt maple</span><i className="dots"></i><b>6.25</b></li>
                  <li><span className="n">Lavender</span><i className="dots"></i><b>6.25</b></li>
                  <li><span className="n">Mocha</span><i className="dots"></i><b>6.25</b></li>
                  <li><span className="n">Caramel</span><i className="dots"></i><b>6.25</b></li>
                  <li><span className="n">Blue agave cinnamon</span><i className="dots"></i><b>6.50</b></li>
                </ul>
                <p className="note">Add cold foam to any drink +1.25</p>
              </div>
              <div className="reveal">
                <h3>
                  <svg className="burst" viewBox="-12 -12 24 24" fill="currentColor" aria-hidden="true">
                    <circle r="3" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(0)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(30)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(60)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(90)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(120)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(150)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(180)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(210)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(240)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(270)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(300)" />
                    <ellipse cy="-8" rx="1.4" ry="3.4" transform="rotate(330)" />
                  </svg>
                  Matcha and more
                </h3>
                <ul>
                  <li><span className="n">Matcha latte<small>Premium first flush matcha</small></span><i className="dots"></i><b>8.00</b></li>
                  <li>
                    <span className="n">Flavored matcha<small>Lavender, vanilla or maple cinnamon</small></span>
                    <i className="dots"></i>
                    <b>8.25</b>
                  </li>
                  <li>
                    <span className="n">Coastal lemonades<small>Classic, lavender bloom, strawberry dragon fruit</small></span>
                    <i className="dots"></i>
                    <b>5.50</b>
                  </li>
                  <li><span className="n">Chai latte</span><i className="dots"></i><b>6.50</b></li>
                  <li><span className="n">London fog</span><i className="dots"></i><b>6.25</b></li>
                  <li>
                    <span className="n">Loose leaf teas<small>Earl grey, hibiscus and green tea</small></span>
                    <i className="dots"></i>
                    <b>5.00</b>
                  </li>
                </ul>
                <span className="art van lp-art" role="img" aria-label="Line drawing of a surf van parked by the ocean"></span>
              </div>
            </div>
          </div>
        </section>
        <section className="lp-next">
          <div className="wrap">
            <div>
              <h2>Closer to the coast?</h2>
              <p className="lead">Our second home is on the bar at Bodega Market in Oceanside, with juice and sandwiches alongside.</p>
              <a className="link" href={url('/visit/#contact')}>Get in touch<i className="ph ph-arrow-right"></i></a>
            </div>
            <div><Locations only="oceanside" /></div>
          </div>
        </section>
      </main>
    </>
  );
}
