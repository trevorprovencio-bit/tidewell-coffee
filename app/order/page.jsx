import './page.css';
import { meta } from '@/lib/site';
import menu from '@/data/square-menu.json';
import Order from './Order';

export const metadata = meta({
  title: "Order ahead | Tidewell Coffee Co.",
  description: "Order Tidewell coffee, matcha and lemonades ahead and pick them up at Bodega Market in Oceanside.",
  noindex: true,
});

// The menu comes from data/square-menu.json, which tools/square-menu-sync.mjs pulls from Square.
export default function OrderPage() {
  return <Order menu={menu} />;
}
