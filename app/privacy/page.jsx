import './page.css';
import { meta, url } from '@/lib/site';
import Birds from '@/components/Birds';

export const metadata = meta({
  title: "Privacy policy | Tidewell Coffee Co.",
  description: "What Tidewell Coffee Co. collects when you use this site, and what we do with it.",
});

export default function PrivacyPage() {
  return (
    <>
      <Birds />
      <main id="main">
        <section className="page-head">
          <div className="wrap"><h1>Privacy policy</h1><p>What Tidewell Coffee Co. collects when you use this site, and what we do with it.</p></div>
        </section>
        <section className="legal-page">
          <div className="wrap prose">
            {/* DRAFT: placeholder text. Have this reviewed before the shop takes real orders. */}
            <p className="draft">Draft, not yet reviewed</p>
            <h2>What we collect</h2>
            <p>
              When you place an order we collect your name, email, shipping address and order details. When you send us a message or ask for a catering quote we collect your name, email and what you enter in the form. When you join the mailing list we collect your email address.
            </p>
            <h2>Payments</h2>
            <p>Card payments are handled by Square. Your card number goes straight to Square and is never stored on this site.</p>
            <h2>Messages, catering requests and sign-ups</h2>
            <p>Our forms are sent through Formspree, which emails us what you submit and keeps a copy, so we can reply, prepare your quote or add you to the list.</p>
            <h2>How we use it</h2>
            <p>We use your details to fill orders, answer messages and catering requests, and send the emails you asked for. We do not sell your information.</p>
            <h2>Your choices</h2>
            <p>
              You can unsubscribe from the mailing list using the link in any email. To see or delete the details we hold about you, message us on Instagram at tidewellcoffeeco.
            </p>
            <p><a href={url('/')}>Back to the homepage</a></p>
          </div>
        </section>
      </main>
    </>
  );
}
