import './page.css';
import { meta, url } from '@/lib/site';
import Birds from '@/components/Birds';

export const metadata = meta({
  title: "Terms | Tidewell Coffee Co.",
  description: "The basics of buying from and using the Tidewell Coffee Co. site.",
});

export default function TermsPage() {
  return (
    <>
      <Birds />
      <main id="main">
        <section className="page-head">
          <div className="wrap"><h1>Terms</h1><p>The basics of buying from and using the Tidewell Coffee Co. site.</p></div>
        </section>
        <section className="legal-page">
          <div className="wrap prose">
            {/* DRAFT: placeholder text. Have this reviewed before the shop takes real orders. */}
            <p className="draft">Draft, not yet reviewed</p>
            <h2>Orders</h2>
            <p>Prices are in US dollars. An order is confirmed once payment goes through and you receive a confirmation email.</p>
            <h2>Shipping and pickup</h2>
            <p>
              Coffee is roasted in small batches, so some orders ship a few days after they are placed. Pickup orders can be collected from the location you choose at checkout.
            </p>
            <h2>Returns</h2>
            <p>
              Coffee is a fresh product, so we cannot take it back once opened. If something arrives damaged or wrong, tell us and we will put it right.
            </p>
            <h2>Catering</h2>
            <p>
              A catering date is held once the deposit invoice is paid. The deposit, balance and cancellation terms for your event are set out in your quote.
            </p>
            <h2>Changes</h2>
            <p>We may update these terms as the shop grows. The version on this page is the one that applies.</p>
            <p><a href={url('/')}>Back to the homepage</a></p>
          </div>
        </section>
      </main>
    </>
  );
}
