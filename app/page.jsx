import './home.css';
import { ORDER_API, asset, meta, url } from '@/lib/site';
import Sun from '@/components/Sun';
import Birds from '@/components/Birds';
import HeroSea from '@/components/HeroSea';
import Coffees from '@/components/Coffees';
import Locations from '@/components/Locations';
import MenuCols from '@/components/MenuCols';
import Tagline from '@/components/Tagline';

export const metadata = meta({
  title: "Tidewell Coffee Co. | Small batch coffee from San Diego",
  description: "Small batch, 100% arabica coffee roasted in San Diego. Shop Signature Blend, Dreamy Dayz, Costa Sur and Decaf, or visit us in San Marcos and Oceanside.",
});

export default function HomePage() {
  return (
    <>
      <main id="main">
        <section className="hero grain">
          <Birds color="#B4BAC0" contained />
          <HeroSea />
          <div className="wrap">
            <span className="art surfer" role="img" aria-label="Line drawing of a surfer riding a wave under a sunburst"></span>
            <div className="hero-copy">
              <h1>Good coffee for{' '}<br />brighter days.</h1>
              <p className="sub">Small batch, 100% arabica coffee roasted in San Diego. Four bags made for slow mornings and early surf checks.</p>
              <a className="btn" href="#shop">Shop the beans<i className="ph ph-arrow-right"></i></a>
            </div>
          </div>
        </section>
        <div className="rule"><span>Small batch</span><span>100% arabica</span><span>Net wt. 12 oz</span></div>
        <section className="oa-sec">
          <div className="wrap">
            <a className="oa reveal" href={url('/order/')}>
              <div>
                {/* The tag says whether online ordering is switched on yet */}
                <span className="oa-tag"><span><Sun /></span><span>{ORDER_API ? 'Now open in Oceanside' : 'Opening soon in Oceanside'}</span></span>
                <h2>Order ahead.{' '}<br />Skip the line.</h2>
                <p>Lattes, matcha, cold brew and lemonades from the Tidewell bar at Bodega Market, built your way and waiting when you walk in.</p>
                <span className="btn">Start an order<i className="ph ph-arrow-right"></i></span>
              </div>
              <div className="oa-pics" aria-hidden="true">
                <img src={asset('assets/photos/bodega/web/barista-matcha.jpg')} alt="" loading="lazy" width="400" height="500" />
                {' '}
                <img src={asset('assets/photos/web/iced-pour.jpg')} alt="" loading="lazy" width="400" height="500" />
                {' '}
                <img src={asset('assets/photos/bodega/web/latte-cup.jpg')} alt="" loading="lazy" width="400" height="500" />
              </div>
            </a>
          </div>
        </section>
        <section id="shop">
          <div className="wrap">
            <div className="sec-head"><h2>The lineup</h2><p className="muted">Four coffees. Whole bean or ground, all $22.</p></div>
            <Coffees as="rows" />
          </div>
        </section>
        <Tagline id="story">Good coffee. Good people. Brighter days. Roasted in small batches, a few miles from the water.</Tagline>
        <section>
          <div className="wrap tiles">
            <a className="tile reveal" href="#shop" style={{ '--tb': 'var(--olive-deep)', '--tc': 'var(--cream)' }}>
              <h3>Buy some beans</h3>
              <span className="art van"></span>
              <span className="link">Whole bean or ground<i className="ph ph-arrow-right"></i></span>
            </a>
            {' '}
            <a className="tile reveal" href={url('/menu/')} style={{ '--tb': 'var(--ink)', '--tc': 'var(--cream)' }}>
              <h3>See the cafe menu</h3>
              <span className="art skater"></span>
              <span className="link">Lattes, matcha and more<i className="ph ph-arrow-right"></i></span>
            </a>
            {' '}
            <a className="tile reveal" href={url('/visit/')} style={{ '--tb': 'var(--seafoam)', '--tc': 'var(--brown)' }}>
              <h3>Come say hi</h3>
              <span className="art sun"></span>
              <span className="link">San Marcos and Oceanside<i className="ph ph-arrow-right"></i></span>
            </a>
          </div>
        </section>
        <section id="visit" style={{ paddingTop: '0' }}>
          <div className="wrap">
            <div className="sec-head">
              <h2>Two places to find us</h2>
              <a className="link" href={url('/visit/')}>Hours and directions<i className="ph ph-arrow-right"></i></a>
            </div>
            <div className="locs"><Locations /></div>
          </div>
        </section>
        <section id="menu" className="grain">
          <div className="wrap">
            <div className="sec-head">
              <h2>Or let us make it for you</h2>
              <a className="link" href={url('/menu/')}>See the full cafe menu<i className="ph ph-arrow-right"></i></a>
            </div>
            <div className="menu-cols"><MenuCols /></div>
          </div>
        </section>
      </main>
    </>
  );
}
