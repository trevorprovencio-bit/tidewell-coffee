import './page.css';
import { meta, url } from '@/lib/site';
import Birds from '@/components/Birds';
import Locations from '@/components/Locations';
import CheckedForm from '@/components/CheckedForm';

export const metadata = meta({
  title: "Visit and contact | Tidewell Coffee Co.",
  description: "Find Tidewell Coffee Co. at The Sanctuary by The Lost Abbey in San Marcos and inside Bodega Market in Oceanside. Addresses, hours and directions.",
});

export default function VisitPage() {
  return (
    <>
      <Birds />
      <main id="main">
        <section className="page-head">
          <div className="wrap">
            <div>
              <h1>Two places to find us</h1>
              <p>
                The cart in San Marcos, and now a second home on the bar at Bodega Market in Oceanside. Same beans, same people behind the machine.
              </p>
            </div>
            <span className="art sun" aria-hidden="true"></span>
          </div>
        </section>
        <section id="where"><div className="wrap"><div className="locs"><Locations full /></div></div></section>
        <section id="contact" className="grain">
          <div className="wrap contact">
            <div className="contact-copy">
              <h2>Get in touch</h2>
              <p>A question about an order, the menu or either location? Send a note and one of us will write back.</p>
              <ul className="ways">
                <li>
                  <a href="https://www.instagram.com/tidewellcoffeeco/" target="_blank" rel="noopener">
                    <i className="ph ph-instagram-logo"></i>
                    <div><b>Message us on Instagram</b><span>tidewellcoffeeco, usually the fastest reply</span></div>
                    <i className="ph ph-arrow-up-right"></i>
                  </a>
                </li>
                <li>
                  <a href={url('/catering/#quote')}>
                    <i className="ph ph-calendar-check"></i>
                    <div><b>Booking the cart for an event</b><span>Use the catering quote form</span></div>
                    <i className="ph ph-arrow-right"></i>
                  </a>
                </li>
                <li>
                  <a href="https://www.instagram.com/bodegamarket.shop/" target="_blank" rel="noopener">
                    <i className="ph ph-storefront"></i>
                    <div><b>Something about Bodega Market</b><span>bodegamarket.shop on Instagram</span></div>
                    <i className="ph ph-arrow-up-right"></i>
                  </a>
                </li>
              </ul>
            </div>
            {/* PLACEHOLDER: this form sends nothing yet. Wire it to an inbox before launch. */}
            <CheckedForm className="cform" kind="contact" msgClass="cform-msg" aria-label="Contact Tidewell Coffee Co.">
              <label>Your name<input name="name" autoComplete="name" required /></label>
              {' '}
              <label>Email<input name="email" type="email" autoComplete="email" required /></label>
              {' '}
              <label className="full">
                What is it about?
                <select name="topic">
                  <option>A general question</option>
                  <option>An online order</option>
                  <option>The San Marcos cart</option>
                  <option>Oceanside at Bodega Market</option>
                  <option>Something else</option>
                </select>
              </label>
              {' '}
              <label className="full">Your message<textarea name="message" required /></label>
              {' '}
              <button className="btn">Send message<i className="ph ph-arrow-right"></i></button>
            </CheckedForm>
          </div>
        </section>
        <section className="band grain">
          <div className="wrap">
            <div>
              <h2>Cannot get to us? We will come to you.</h2>
              <p>The coffee bar travels, with sandwiches, juices and deli sides from Bodega Market if you want them.</p>
            </div>
            <a className="btn" href={url('/catering/')}>See catering<i className="ph ph-arrow-right"></i></a>
          </div>
        </section>
      </main>
    </>
  );
}
