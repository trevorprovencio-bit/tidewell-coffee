'use client';
import { useEffect, useState } from 'react';
import { loadOrder, usd } from '@/lib/order';
import { LOCATIONS, url } from '@/lib/site';

const SPOT = LOCATIONS.find(l => l.id === 'san-marcos');

// An order after it's placed: what's happening with it, and the receipt. It checks again while the order is on its way.
export default function Placed({ id }) {
  const [order, setOrder] = useState(null);
  const [problem, setProblem] = useState('');
  useEffect(() => {
    let stop = false, timer;
    const look = async () => {
      clearTimeout(timer);
      let again = true;
      try {
        const r = await loadOrder(id);
        if (stop) return;
        if (r.status === 200) { setOrder(r.body); setProblem(''); again = r.body.open; }
        else if (r.status === 404) { setProblem('missing'); again = false; }
        else setProblem('lost');
      } catch { if (stop) return; setProblem('lost'); }
      if (again) timer = setTimeout(look, 10000);
    };
    const back = () => { if (!document.hidden) look(); };
    look();
    document.addEventListener('visibilitychange', back);
    return () => { stop = true; clearTimeout(timer); document.removeEventListener('visibilitychange', back); };
  }, [id]);
  const fresh = <a className="btn ghost" href={url('/order/')} onClick={e => { e.preventDefault(); location.hash = ''; scrollTo(0, 0); }}>Start another order</a>;

  if (!order) return (
    <main id="main"><section className="done"><div className="wrap">
      <span className="art sun" aria-hidden="true"></span>
      <h1>{problem === 'missing' ? 'We can\'t find that order.' : problem ? 'We lost the connection.' : 'Getting your order.'}</h1>
      <p role="status">{problem === 'missing' ? 'The link may be cut short. Ask at the cart if you placed one.' : problem ? 'We\'ll keep trying. Your order isn\'t affected.' : 'One moment.'}</p>
      {problem === 'missing' ? fresh : null}
    </div></section></main>
  );
  const row = (label, cents) => cents ? <div key={label}><dt>{label}</dt><dd>{cents < 0 ? '-' : ''}{usd(Math.abs(cents))}</dd></div> : null;
  return (
    <main id="main">
      <section className="follow">
        <div className="wrap">
          <div role="status">
            <p className="follow-label">{order.headline.label}</p>
            <h1>{order.headline.big}</h1>
            <p className="lead">{order.headline.detail}</p>
            {problem ? <p className="msg bad">We lost the connection. This may be out of date.</p> : null}
            {order.steps.length ? (
              <ol className="steps">
                {order.steps.map(s => <li key={s.title} className={s.state} aria-current={s.state === 'next' ? 'step' : undefined}><b>{s.title}</b>{s.detail ? <span>{s.detail}</span> : null}</li>)}
              </ol>
            ) : null}
            {order.notes.map(n => <p className="follow-note" key={n.title}><b>{n.title}</b><br />{n.body}</p>)}
            <div className="acts"><a className="btn" href={SPOT.map} target="_blank" rel="noopener">Directions to the cart<i className="ph ph-arrow-up-right"></i></a>{fresh}</div>
          </div>
          <aside className="cart" aria-labelledby="receipt-h">
            <h2 id="receipt-h">{order.receipt.number}</h2>
            <ul className="lines">
              {order.lines.map((l, i) => <li key={i}><span><b>{l.label}</b>{l.choices ? <small>{l.choices}</small> : null}{l.note ? <small>{l.note}</small> : null}</span><span className="amt">{usd(l.amountCents)}</span></li>)}
            </ul>
            {order.orderNote ? <p className="fine">Your note: {order.orderNote}</p> : null}
            <dl className="totals">
              {row('Subtotal', order.itemsCents)}{row('Discount', -order.discountCents)}{order.fee ? row(order.fee.label, order.fee.cents) : null}{row('Tax', order.taxCents)}{row('Tip', order.tipCents)}
              <div className="total"><dt>{order.totalLabel}</dt><dd>{usd(order.totalCents + order.tipCents)}</dd></div>
              {row('Refunded', order.refundedCents || order.canceledRefundCents)}
            </dl>
            {order.receipt.paidWith ? <p className="fine">{order.receipt.paidWith}</p> : null}
          </aside>
        </div>
      </section>
    </main>
  );
}
