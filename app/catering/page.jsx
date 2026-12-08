import './page.css';
import { asset, meta } from '@/lib/site';
import Birds from '@/components/Birds';
import Tagline from '@/components/Tagline';
import CheckedForm from '@/components/CheckedForm';
import Ride from './Ride';

export const metadata = meta({
  title: "Coffee catering in San Diego | Tidewell Coffee Co.",
  description: "Tidewell Coffee Co. brings an espresso bar, baristas, sandwiches, cold pressed juices and deli sides to weddings, offices and events around San Diego. Tell us about your event and get a quote.",
});

// Step stickers: a scalloped badge behind each number
function Scallop() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="39" />
      {Array.from({ length: 12 }, (_, i) => <circle key={i} r="11" cx={(39 * Math.cos(i * Math.PI / 6)).toFixed(2)} cy={(39 * Math.sin(i * Math.PI / 6)).toFixed(2)} />)}
    </svg>
  );
}

export default function CateringPage() {
  return (
    <>
      <main id="main">
        <section className="hero grain">
          <Birds color="#B4BAC0" contained />
          <div className="wrap">
            <figure className="hero-photo">
              <img src={asset('assets/photos/web/cart-barista.jpg')} alt="A Tidewell barista smiling behind the coffee cart with an iced latte, bags of coffee and syrups on the counter" width="1200" height="1600" />
            </figure>
            <div className="hero-copy">
              <h1>We bring the{' '}<br />coffee bar to you.</h1>
              <p className="sub">
                A full espresso bar and our baristas, plus sandwiches, juices and deli sides from Bodega Market, set up at your wedding, office or event around San Diego.
              </p>
              <a className="btn" href="#quote">Get a quote<i className="ph ph-arrow-right"></i></a>
            </div>
          </div>
        </section>
        <div className="rule"><span>Weddings and parties</span><span>Office mornings</span><span>Markets and pop ups</span></div>
        <section id="how">
          <div className="wrap">
            <div className="sec-head"><h2>How it works</h2><p className="muted">Three steps from first hello to first pour.</p></div>
            <div className="track" aria-hidden="true"><span className="art skater"></span></div>
            <ol className="steps">
              <li className="reveal">
                <b><Scallop /><span>1</span></b>
                <h3>Tell us about your event</h3>
                <p>Date, place and how many people. The form takes about two minutes.</p>
              </li>
              <li className="reveal">
                <b><Scallop /><span>2</span></b>
                <h3>Get your quote</h3>
                <p>We send a quote built around your guest count and the drinks and food you want.</p>
              </li>
              <li className="reveal">
                <b><Scallop /><span>3</span></b>
                <h3>Hold the date</h3>
                <p>A deposit by emailed invoice books your date. We turn up early, set up and start pouring.</p>
              </li>
            </ol>
            <div className="shots">
              <figure className="reveal">
                <img src={asset('assets/photos/web/cart-owner.jpg')} alt="A guest laughing at the Tidewell coffee cart with a cup in hand, pastries in the case beside him" loading="lazy" style={{ objectPosition: '60% 20%' }} />
              </figure>
              <figure className="reveal">
                <img src={asset('assets/photos/web/iced-pour.jpg')} alt="Cream being poured into an iced coffee in a Tidewell cup" loading="lazy" style={{ objectPosition: '55% 50%' }} />
              </figure>
              <figure className="reveal">
                <img src={asset('assets/photos/web/espresso-shots.jpg')} alt="Two espresso shots pulled into glasses on the machine" loading="lazy" />
              </figure>
              <figure className="reveal">
                <img src={asset('assets/photos/web/matcha-plate.jpg')} alt="An iced matcha latte in a Tidewell cup resting on a blue California licence plate" loading="lazy" />
              </figure>
            </div>
          </div>
        </section>
        {/* DRAFT: service names and what is included are placeholders until the real catering offer is confirmed */}
        <section id="services" className="grain">
          <div className="wrap">
            <div className="sec-head">
              <h2>What we can bring</h2>
              <p className="muted">Every quote is built for the event, so there is no fixed price list.</p>
            </div>
            <div className="packs">
              <article className="pack reveal" style={{ '--tb': 'var(--olive-deep)', '--tc': 'var(--cream)' }}>
                <h3>Espresso bar</h3>
                <ul>
                  <li><i className="ph ph-check"></i>Lattes, cappuccinos, americanos and more</li>
                  <li><i className="ph ph-check"></i>Baristas, machine and cups included</li>
                  <li><i className="ph ph-check"></i>Oat and almond milk on hand</li>
                </ul>
                <p className="foot">Priced by guest count and hours</p>
              </article>
              <article className="pack reveal" style={{ '--tb': 'var(--ink)', '--tc': 'var(--cream)' }}>
                <h3>Specialty bar</h3>
                <ul>
                  <li><i className="ph ph-check"></i>Everything in the espresso bar</li>
                  <li><i className="ph ph-check"></i>Honey cinnamon, sea salt maple and lavender lattes</li>
                  <li><i className="ph ph-check"></i>Matcha and lemonades for the non coffee crowd</li>
                </ul>
                <p className="foot">Priced by guest count and hours</p>
              </article>
              <article className="pack reveal" style={{ '--tb': 'var(--seafoam)', '--tc': 'var(--brown)' }}>
                <h3>Drip and cold brew</h3>
                <ul>
                  <li><i className="ph ph-check"></i>Hot drip and cold brew, ready to pour</li>
                  <li><i className="ph ph-check"></i>Dropped off and set up, no barista needed</li>
                  <li><i className="ph ph-check"></i>Good for meetings and early starts</li>
                </ul>
                <p className="foot">Priced by the gallon</p>
              </article>
            </div>
            {/* DRAFT: confirm this list against what a real quote covers */}
            <div className="incl reveal">
              <div className="incl-head"><h3>Every coffee bar quote includes</h3><p>One price for the lot, with no extras added on the day.</p></div>
              <ul>
                <li><i className="ph ph-users"></i><div><b>Baristas</b><span>Pouring for the whole service</span></div></li>
                <li><i className="ph ph-coffee"></i><div><b>Espresso bar</b><span>Machine, grinders and bar</span></div></li>
                <li><i className="ph ph-drop"></i><div><b>Milk</b><span>Whole, oat and almond</span></div></li>
                <li><i className="ph ph-flask"></i><div><b>Syrups</b><span>Made in house</span></div></li>
                <li><i className="ph ph-stack"></i><div><b>Cups</b><span>Lids and napkins too</span></div></li>
                <li><i className="ph ph-van"></i><div><b>Travel</b><span>Setup and pack down included</span></div></li>
              </ul>
            </div>
          </div>
        </section>
        {/* Sandwiches and juices are transcribed from the Bodega Market menus.
       DRAFT: the deli sides come from an early proposed menu and need confirming. */}
        <section id="food">
          <div className="wrap">
            <div className="sec-head">
              <h2>Add food from Bodega Market</h2>
              <p className="muted">Sandwiches, cold pressed juices and deli sides, with or without the coffee bar.</p>
            </div>
            <div className="food">
              <div className="reveal">
                <img src={asset('assets/photos/bodega/web/sandwich-close.jpg')} alt="A Bodega Market focaccia sandwich layered with turkey, provolone and arugula on checkered paper" loading="lazy" />
                <h3>Sandwiches</h3>
                <ul>
                  <li><b>Italian</b><span>Prosciutto, salami, ham, arugula, mozzarella, olive oil, dijonayo and Peppadew peppers</span></li>
                  <li><b>Turkey pesto</b><span>Turkey, provolone, arugula, olive oil and pesto</span></li>
                  <li><b>Caprese</b><span>Mozzarella, tomatoes, basil, balsamic glaze and olive oil</span></li>
                </ul>
                <p className="note">All served on fresh baked focaccia.</p>
              </div>
              <div className="reveal">
                <img src={asset('assets/photos/bodega/web/juices-hands.jpg')} alt="Hands holding four bottles of Bodega Market cold pressed juice against orange tiles" loading="lazy" />
                <h3>Cold pressed juices</h3>
                <ul>
                  <li><b>Hydration blend</b><span>Coconut water, lime, pineapple, agave, blue spirulina and kosher salt</span></li>
                  <li><b>Sweet green</b><span>Pineapple, Fuji apple, basil and spinach</span></li>
                  <li><b>Strawberry lemonade</b><span>Fuji apple, ginger, lemon, green apple, cucumber, strawberries and mint</span></li>
                  <li><b>Hibiscus blend</b><span>Carrot, Fuji apple, green apple, ginger, lime and hibiscus tea</span></li>
                  <li><b>Green #1</b><span>Celery, dino kale, parsley, romaine, green apple, lemon and spinach</span></li>
                  <li><b>Black cherry</b><span>Black cherry, kiwi, apple and ginger</span></li>
                </ul>
              </div>
              <div className="reveal">
                <img src={asset('assets/photos/bodega/web/parfait.jpg')} alt="A Bodega Market yogurt parfait jar layered with berries and granola" loading="lazy" />
                <h3>Deli sides</h3>
                <ul>
                  <li><b>Chicken caesar salad</b><span>By the tray or boxed per guest</span></li>
                  <li><b>Quinoa and roasted veggie salad</b><span>By the tray or boxed per guest</span></li>
                  <li><b>Greek grain bowl</b><span>Boxed per guest</span></li>
                  <li><b>Fresh fruit cups</b><span>Cut that morning</span></li>
                  <li><b>Yogurt parfaits</b><span>With granola</span></li>
                  <li><b>Overnight oats</b><span>With berries</span></li>
                </ul>
              </div>
            </div>
            <div className="bgrid reveal">
              <img src={asset('assets/photos/bodega/web/sandwich-halves.jpg')} alt="Two halves of a focaccia sandwich held up to show the layers" loading="lazy" />
              {' '}
              <img src={asset('assets/photos/bodega/web/juices-stack.jpg')} alt="Four Bodega Market juice bottles stacked in blue, red, green and orange" loading="lazy" />
              {' '}
              <img src={asset('assets/photos/bodega/web/picnic-spread.jpg')} alt="A picnic table with a sandwich, salad and juice on checkered paper" loading="lazy" />
              {' '}
              <img src={asset('assets/photos/bodega/web/tile-sign.jpg')} alt="The tiled shop wall lettered with cold pressed juice, cold drinks, tasty snacks and hot coffee" loading="lazy" />
              {' '}
              <img src={asset('assets/photos/bodega/web/sandwich-hand.jpg')} alt="A hand holding a focaccia sandwich wrapped in red checkered paper" loading="lazy" />
              {' '}
              <img src={asset('assets/photos/bodega/web/juice-red.jpg')} alt="A bottle of red Bodega Market cold pressed juice" loading="lazy" />
              {' '}
              <img src={asset('assets/photos/bodega/web/focaccia-tray.jpg')} alt="A tray of fresh focaccia with Bodega spelled out in peppers, beside carrots and ginger" loading="lazy" />
              {' '}
              <img src={asset('assets/photos/bodega/web/juices-snacks.jpg')} alt="Bodega Market juices and snacks laid out on a red surface" loading="lazy" />
              {' '}
              <img src={asset('assets/photos/bodega/web/latte-cup.jpg')} alt="A latte with leaf art in a Bodega Market cup" loading="lazy" />
              {' '}
              <img src={asset('assets/photos/bodega/web/shop-shelves.jpg')} alt="Shelves of snacks and pantry goods inside Bodega Market" loading="lazy" />
              {' '}
              <img src={asset('assets/photos/bodega/web/juice-bottles.jpg')} alt="Two bottles of Bodega Market juice on a steel counter" loading="lazy" />
              {' '}
              <img src={asset('assets/photos/bodega/web/barista-matcha.jpg')} alt="A barista pouring a matcha drink behind the Bodega Market counter" loading="lazy" />
            </div>
          </div>
        </section>
        <Tagline>Good coffee travels well. We bring the bar, the beans and the people who know how to pour them.</Tagline>
        <section id="quote">
          <div className="wrap quote">
            <div className="quote-copy">
              <h2>Tell us about your event</h2>
              <p>Send the details and we will come back with a quote. Nothing is booked or charged until you say yes.</p>
              <ul>
                <li><i className="ph ph-calendar-check"></i>No payment to ask for a quote</li>
                <li><i className="ph ph-receipt"></i>Deposit and balance by emailed invoice</li>
                <li><i className="ph ph-map-pin"></i>Serving events around San Diego</li>
              </ul>
              {/* DRAFT: replace with the areas you actually cover */}
              <div className="areas">
                <h3>Where we set up</h3>
                <ul>
                  <li>Oceanside</li>
                  <li>Carlsbad</li>
                  <li>Encinitas</li>
                  <li>Solana Beach</li>
                  <li>Del Mar</li>
                  <li>La Jolla</li>
                  <li>Pacific Beach</li>
                  <li>Ocean Beach</li>
                  <li>North Park</li>
                  <li>Little Italy</li>
                  <li>Downtown</li>
                  <li>Coronado</li>
                </ul>
                <p>Somewhere else in San Diego County? Ask anyway. We are happy to travel.</p>
              </div>
            </div>
            {/* PLACEHOLDER: replace this whole form with the Flashquotes embed code
           (Flashquotes: Forms > lead intake form > Share > embed > WordPress or General Embeds) */}
            <CheckedForm className="fq" kind="quote" msgClass="fq-msg" aria-label="Catering quote request"
              note={<p className="fq-note">Form preview only. The live form will be the Flashquotes intake form, styled to match.</p>}>
              <label>Your name<input name="name" autoComplete="name" required /></label>
              {' '}
              <label>Email<input name="email" type="email" autoComplete="email" required /></label>
              {' '}
              <label>Phone<input name="phone" type="tel" autoComplete="tel" /></label>
              {' '}
              <label>Event date<input name="date" type="date" required /></label>
              {' '}
              <label>Guest count<input name="guests" type="number" min="1" inputMode="numeric" required /></label>
              {' '}
              <label>
                Type of event
                <select name="type">
                  <option>Wedding</option>
                  <option>Office or corporate</option>
                  <option>Private party</option>
                  <option>Market or pop up</option>
                  <option>Something else</option>
                </select>
              </label>
              <fieldset>
                <legend>What would you like?</legend>
                <label className="chip"><input type="checkbox" name="want" defaultValue="coffee" defaultChecked />Coffee bar</label>
                {' '}
                <label className="chip"><input type="checkbox" name="want" defaultValue="sandwiches" />Sandwiches</label>
                {' '}
                <label className="chip"><input type="checkbox" name="want" defaultValue="juices" />Juices</label>
                {' '}
                <label className="chip"><input type="checkbox" name="want" defaultValue="sides" />Deli sides</label>
              </fieldset>
              <label className="full">Where is it?<input name="place" placeholder="Venue or neighbourhood" required /></label>
              {' '}
              <label className="full">Anything else we should know?<textarea name="notes" /></label>
              {' '}
              <button className="btn">Request a quote<i className="ph ph-arrow-right"></i></button>
            </CheckedForm>
          </div>
        </section>
        {/* DRAFT: answers are placeholders until the real catering terms are confirmed */}
        <section id="faq" className="grain">
          <div className="wrap">
            <div className="sec-head"><h2>Good to know</h2></div>
            <div className="faq">
              <details>
                <summary>How far ahead should I book?<i className="ph ph-plus"></i></summary>
                <p>
                  Two to three weeks ahead is a safe bet, and earlier for weekends in wedding season. Send the form even if the date is close and we will tell you straight away whether we can do it.
                </p>
              </details>
              <details>
                <summary>Where do you cater?<i className="ph ph-plus"></i></summary>
                <p>Across San Diego County. Put the venue or neighbourhood in the form and any travel cost will be shown in your quote.</p>
              </details>
              <details>
                <summary>What do you need at the venue?<i className="ph ph-plus"></i></summary>
                <p>
                  A level spot about 6 by 6 feet, a standard power outlet within reach and a path we can wheel the bar along. Someone to point us to the spot on the day helps too.
                </p>
              </details>
              <details>
                <summary>Can you set up outdoors?<i className="ph ph-plus"></i></summary>
                <p>
                  Yes. Beaches, backyards and car parks are all fine as long as the ground is level. If there is no outlet nearby, tell us in the form and we can bring a generator.
                </p>
              </details>
              <details>
                <summary>What kinds of events do you cater?<i className="ph ph-plus"></i></summary>
                <p>
                  Weddings, office mornings, private parties, markets and pop ups. If people are gathering and want good coffee, we can probably do it.
                </p>
              </details>
              <details>
                <summary>Can you match the menu to our event?<i className="ph ph-plus"></i></summary>
                <p>
                  Yes. We can name drinks for the day, add a seasonal syrup or trim the menu to keep the line moving. Put what you have in mind in the notes.
                </p>
              </details>
              <details>
                <summary>Can we have our own branding on the cups?<i className="ph ph-plus"></i></summary>
                <p>Yes, with enough notice. Ask for branded cups or sleeves in the form and we will price them into your quote.</p>
              </details>
              <details>
                <summary>How do I pay?<i className="ph ph-plus"></i></summary>
                <p>
                  Once you accept the quote we email an invoice for the deposit, then another for the balance before the event. Both can be paid by card online.
                </p>
              </details>
              <details>
                <summary>Can you do non dairy and decaf?<i className="ph ph-plus"></i></summary>
                <p>Yes. Oat and almond milk come as standard, and our Mexico Chiapas decaf can be on the bar if you ask for it in the form.</p>
              </details>
            </div>
            <p style={{ marginTop: '48px' }}>
              <a className="btn" href="#quote" style={{ background: 'var(--navy)', color: 'var(--cream)' }}>
                Get a quote
                <i className="ph ph-arrow-right"></i>
              </a>
            </p>
          </div>
        </section>
      </main>
      <Ride />
    </>
  );
}
