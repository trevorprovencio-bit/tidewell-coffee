import { MENU } from '@/lib/site';

// The short three column menu teaser.
export default function MenuCols() {
  return Object.entries(MENU).map(([heading, items]) => (
    <div key={heading}><h3>{heading}</h3><ul>{items.map(([name, price]) => <li key={name}>{name}<b>{price}</b></li>)}</ul></div>
  ));
}
