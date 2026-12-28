import '../not-found.css';
import { ORDER_URL, meta } from '@/lib/site';

export const metadata = meta({
  title: "Order ahead | Tidewell Coffee Co.",
  description: "Order Tidewell coffee, matcha and lemonades ahead and pick them up at the cart in San Marcos.",
  noindex: true,
});

// Ordering is on Tidewell's Home Tab page. This one stays so old links and bookmarks still get there.
export default function OrderPage() {
  return (
    <main id="main">
      <meta httpEquiv="refresh" content={`0;url=${ORDER_URL}`} />
      <section className="lost grain">
        <div className="wrap">
          <div>
            <h1>Taking you to the order page.</h1>
            <p>Pickup is at the Tidewell cart in San Marcos.</p>
            <div className="acts">
              <a className="btn" href={ORDER_URL}>Start an order<i className="ph ph-arrow-right"></i></a>
            </div>
          </div>
          <span className="art surfer" aria-hidden="true"></span>
        </div>
      </section>
    </main>
  );
}
