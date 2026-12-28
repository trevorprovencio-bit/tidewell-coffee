import './page.css';
import { meta } from '@/lib/site';
import Order from './Order';

export const metadata = meta({
  title: "Order ahead | Tidewell Coffee Co.",
  description: "Order Tidewell coffee, matcha and pastries ahead and pick them up at the cart in San Marcos.",
  noindex: true,
});

export default function OrderPage() {
  return <Order />;
}
