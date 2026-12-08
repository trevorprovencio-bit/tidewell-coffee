import './page.css';
import { meta, url } from '@/lib/site';
import Birds from '@/components/Birds';
import DrawLeaders from './DrawLeaders';

export const metadata = meta({
  title: "Cafe menu | Tidewell Coffee Co.",
  description: "The Tidewell Coffee Co. cafe menu: espresso drinks, specialty lattes, matcha, teas and refreshers, plus whole bean coffee to take home.",
});

// Items, prices and notes are transcribed from the printed cafe menu, in its order.
// A third value is a note under the item.
const LISTS = {
  coffees: [['Espresso', '4.50'], ['Cappuccino', '5.00'], ['Americano', '5.00'], ['Cold brew', '5.50'], ['Macchiato', '4.75'], ['Flat white', '5.00'], ['Latte', '6.00'], ['Cortado', '5.00']],
  matcha: [['Matcha latte', '8.00', 'Premium first flush matcha'], ['Lavender matcha', '8.25'], ['Vanilla matcha', '8.25'], ['Maple cinnamon matcha', '8.25']],
  addons: [['Extra shot', '1.00'], ['Oat milk', '1.00'], ['Almond milk', '1.00']],
  lattes: [['Honey cinnamon latte', '6.25'], ['Vanilla cardamom latte', '6.25'], ['Sea salt maple latte', '6.25'], ['Blue agave cinnamon latte', '6.50'], ['Lavender latte', '6.25'], ['Mocha', '6.25'], ['Caramel latte', '6.25']],
  refreshers: [['Coastal lemonade', '5.50'], ['Lavender bloom lemonade', '5.50'], ['Strawberry dragon fruit lemonade', '5.50'], ['Chai latte', '6.50'], ['London fog', '6.25']],
  teas: [['Earl grey, hibiscus and green tea', '5.00']],
  beans: [['Dreamy Dayz, Honduras blend', '22.00'], ['Tidewell Signature Blend, Costa Rica', '22.00'], ['Decaf, Mexico Chiapas', '22.00']],
};

// One list of the menu. --i staggers the dotted leaders as they draw in.
function Items({ list }) {
  return (
    <ul className="items">
      {LISTS[list].map(([name, price, note], i) => [
        <li key={name} className={list === 'teas' ? 'plain' : undefined} style={{ '--i': i }}><span className="n">{name}</span><span className="d" aria-hidden="true"></span><b>{price}</b></li>,
        note ? <li key={name + 'note'} className="note">{note}</li> : null,
      ])}
    </ul>
  );
}

export default function MenuPage() {
  return (
    <>
      <Birds />
      <main id="main" className="sheet">
        <div className="mcard">
          <header className="head">
            <h1>Cafe menu</h1>
            <span className="art skater" role="img" aria-label="Line drawing of a skater riding past a sunburst and a rolling wave"></span>
            <p className="motto"><span>Good coffee</span><span>Good people</span><span>Brighter days</span></p>
            <p className="hours">Poured in San Marcos and Oceanside.{' '}<a href={url('/visit/')}>Hours and directions</a></p>
          </header>
          <div className="cols">
            <div className="col">
              <section aria-label="Coffees"><h2>Coffees</h2><Items list="coffees" /></section>
              <section aria-label="Matcha"><h2>Matcha</h2><Items list="matcha" /></section>
              <section aria-label="Add ons"><h2>Add ons</h2><Items list="addons" /></section>
            </div>
            <div className="col">
              <section aria-label="Specialty lattes">
                <h2>Specialty lattes</h2>
                <Items list="lattes" />
                <p className="boxed">Add cold foam to any drink +1.25</p>
              </section>
              <section aria-label="Teas and refreshers">
                <h2>Teas & refreshers</h2>
                <Items list="refreshers" />
                <h3>Loose leaf teas</h3>
                <Items list="teas" />
              </section>
              <section aria-label="Whole bean coffee">
                <h2>Whole bean coffee</h2>
                <Items list="beans" />
                <p className="ask">Ask us about our seasonal blend.</p>
                <a className="btn" href={url('/#shop')}>Shop the beans<i className="ph ph-arrow-right"></i></a>
              </section>
            </div>
          </div>
        </div>
      </main>
      <DrawLeaders />
    </>
  );
}
