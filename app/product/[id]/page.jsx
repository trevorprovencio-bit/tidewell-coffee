import './page.css';
import { COFFEES, asset, meta, url } from '@/lib/site';
import Birds from '@/components/Birds';
import Coffees from '@/components/Coffees';

// One page per coffee, built ahead of time.
export const generateStaticParams = () => COFFEES.map(c => ({ id: c.id }));
export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const c = COFFEES.find(x => x.id === id);
  return meta({
    title: `${c.name} coffee, 12 oz | Tidewell Coffee Co.`,
    description: `${c.name}: ${c.notes.toLowerCase()}. ${c.origin}, ${c.roast.toLowerCase()}. Small batch 12 oz bag from Tidewell Coffee Co.`,
  });
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const c = COFFEES.find(x => x.id === id);
  return (
    <>
      <Birds />
      <main id="main">
        <section className="pdp">
          <div className="wrap">
            <div className="pdp-img" style={{ '--tint': c.tint }}><img src={asset(`assets/label-${c.id}.jpg`)} alt={`${c.name} bag label`} /></div>
            <div>
              <p className="crumb"><a href={url('/#shop')}>The lineup</a>{' '}/{' '}<span>{c.name}</span></p>
              <h1>{c.name}</h1>
              <p className="pdp-notes"><span>{c.notes}</span>.</p>
              <p className="pdp-price">${c.price}<span>12 oz bag</span></p>
              <dl>
                <div><dt>Origin</dt><dd>{c.origin}</dd></div>
                <div><dt>Profile</dt><dd>{c.roast}</dd></div>
                <div><dt>Beans</dt><dd>100% arabica</dd></div>
              </dl>
              {c.online === false ? (
                <p className="get">Not available to order online right now.</p>
              ) : (
                <div className="get">
                  <a className="btn" href={url('/order/?at=san-marcos#beans')}>Order for pickup<i className="ph ph-arrow-right"></i></a>
                  <p>Pick it up at the San Marcos cart. Shipping is coming soon.</p>
                </div>
              )}
              <ul className="perks">
                <li><i className="ph ph-fire"></i>Roasted in small batches in San Diego County</li>
                <li><i className="ph ph-storefront"></i>Also on the shelf in San Marcos and Oceanside</li>
              </ul>
            </div>
          </div>
        </section>
        <section id="more" className="grain">
          <div className="wrap">
            <div className="sec-head">
              <h2>More from the lineup</h2>
              <a className="link" href={url('/#shop')}>See all four<i className="ph ph-arrow-right"></i></a>
            </div>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}><Coffees skip={c.id} /></div>
          </div>
        </section>
      </main>
    </>
  );
}
