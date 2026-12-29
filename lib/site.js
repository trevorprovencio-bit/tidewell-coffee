// Shared content for every Tidewell page: coffees, menu, locations, nav links and the helpers that build addresses.

// The folder the site is served from: empty on its own domain, "/tidewell-coffee" on a github.io address.
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
// The public address, used for share images and link previews.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://tidewellcoffeeco.com';
// Where the contact, catering and newsletter forms are sent: the form's address in Formspree (https://formspree.io/f/...).
// Not a secret. While it is empty the forms are hidden and people are pointed to Instagram instead.
export const FORM_ENDPOINT = '';
export const INSTAGRAM = 'https://www.instagram.com/tidewellcoffeeco/';

// Pages are plain documents, so links are ordinary anchors. url('/menu/') and asset('assets/logo.png')
// add the base folder when there is one.
export const url = path => BASE + path;
export const asset = path => `${BASE}/${path}`;

// `online: false` is a coffee that isn't on the online menu, so its page has no order button.
export const COFFEES = [
  { id: 'signature', name: 'Signature Blend', badge: 'House blend', origin: 'Costa Rica', roast: 'House blend, medium roast', notes: 'Dark caramel and rich chocolate', tint: '#1B1815', price: '22.00' },
  { id: 'dreamy', name: 'Dreamy Dayz', badge: 'Medium roast', origin: 'Honduras', roast: 'Medium roast', notes: 'Chocolate, rustic fruit and berry', tint: '#7E8457', price: '22.00' },
  { id: 'costasur', online: false, name: 'Costa Sur', badge: 'Single origin', origin: 'Mexico', roast: 'Single origin, full bodied', notes: 'Dark berries, chocolate syrup, malt and brown sugar', tint: '#34506E', price: '22.00' },
  { id: 'decaf', name: 'Decaf', badge: 'Decaf', origin: 'Mexico Chiapas', roast: 'Medium roast', notes: 'Milk chocolate, caramel and toasted nut', tint: '#9CC4B4', price: '22.00' },
];

export const MENU = {
  Coffees: [['Espresso', '4.50'], ['Cappuccino', '5.00'], ['Americano', '5.00'], ['Cold brew', '5.50'], ['Flat white', '5.00'], ['Latte', '6.00'], ['Cortado', '5.00']],
  'Specialty lattes': [['Honey cinnamon latte', '6.25'], ['Vanilla cardamom latte', '6.25'], ['Sea salt maple latte', '6.25'], ['Blue agave cinnamon latte', '6.50'], ['Lavender latte', '6.25'], ['Mocha', '6.25'], ['Caramel latte', '6.25']],
  'Matcha and refreshers': [['Matcha latte', '8.00'], ['Lavender matcha', '8.25'], ['Maple cinnamon matcha', '8.25'], ['Coastal lemonade', '5.50'], ['Lavender bloom lemonade', '5.50'], ['Chai latte', '6.50'], ['London fog', '6.25']],
};

// Addresses come from the two Instagram profiles. Oceanside hours match Square.
// `order` is the location's shop in Home Tab, by its link name. Empty while it can't take orders ahead: the order page
// then says "Coming soon", and so does the location's own page. `spot` is where an order is picked up.
export const LOCATIONS = [
  { id: 'san-marcos', page: '/san-marcos/', name: 'San Marcos', place: 'At The Sanctuary by The Lost Abbey', addr: ['1215 San Elijo Rd S', 'San Marcos, CA'],
    blurb: 'The original Tidewell cart, parked in San Elijo Hills. Espresso, specialty lattes, matcha and pastries, made to order.',
    hours: [['Every day', '7am to 1pm']], img: 'assets/photos/web/cart-front.jpg', alt: 'The Tidewell coffee cart with its lettered front panel and a red espresso machine on the counter',
    map: 'https://www.google.com/maps/search/?api=1&query=1215+San+Elijo+Rd+S+San+Marcos+CA',
    order: process.env.NEXT_PUBLIC_ORDER_SHOP || 'tidewell-coffee', spot: 'the cart' },
  { id: 'oceanside', page: '/oceanside/', name: 'Oceanside', place: 'Inside Bodega Market', cardPlace: false, addr: ['3529 Cannon Rd, Suite 2D', 'Oceanside, CA'],
    blurb: 'Our second home. Tidewell coffee on the bar at Bodega Market, next to cold pressed juice, focaccia sandwiches and a full market.',
    hours: [['Monday to Saturday', '7am to 3pm'], ['Sunday', '8am to 2pm']], img: 'assets/photos/web/bags-shelf.jpg', alt: 'Bags of Tidewell coffee on the counter at Bodega Market under the hand lettered hot coffee sign',
    map: 'https://www.google.com/maps/search/?api=1&query=Bodega+Market+3529+Cannon+Rd+Oceanside+CA',
    order: process.env.NEXT_PUBLIC_ORDER_SHOP_OCEANSIDE || '', spot: 'the counter' },
];
export const ORDER_AT = LOCATIONS.filter(l => l.order);
export const orderPlaces = ORDER_AT.map(l => l.name).join(' or ');

export const TICKER = ['Small batch coffee roasted in San Diego, CA', 'Good coffee. Good people. Brighter days.', 'Now pouring in San Marcos and Oceanside', '100% arabica in every 12 oz bag', 'Whole bean bags, 12 oz or 2 lb'];

// The first three sit left of the logo, the rest on the right.
export const LINKS = [['Order ahead', '/order/'], ['Shop coffee', '/#shop'], ['Cafe menu', '/menu/'], ['Visit', '/visit/'], ['Our story', '/#story'], ['Contact', '/visit/#contact']];

export const SOCIALS = [
  ['Tidewell Coffee Co.', 'tidewellcoffeeco', INSTAGRAM],
  ['Bodega Market', 'bodegamarket.shop', 'https://www.instagram.com/bodegamarket.shop/'],
];

const ICON = "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Crect width=%2732%27 height=%2732%27 rx=%278%27 fill=%27%2334506E%27/%3E%3Ccircle cx=%2716%27 cy=%2716%27 r=%277%27 fill=%27%23F6EBD9%27/%3E%3C/svg%3E";

// Title, description and share tags for a page.
export function meta({ title, description, noindex = false }) {
  return {
    title, description,
    icons: { icon: ICON },
    openGraph: { type: 'website', siteName: 'Tidewell Coffee Co.', title, description, images: [{ url: `${SITE_URL}/assets/share.jpg`, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image' },
    ...(noindex ? { robots: { index: false } } : {}),
  };
}
