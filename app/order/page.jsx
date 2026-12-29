import './page.css';
import { meta, orderPlaces } from '@/lib/site';
import Order from './Order';

export const metadata = meta({
  title: "Order ahead | Tidewell Coffee Co.",
  description: `Order Tidewell coffee, matcha and pastries ahead and pick them up in ${orderPlaces}.`,
});

export default function OrderPage() {
  return <Order />;
}
