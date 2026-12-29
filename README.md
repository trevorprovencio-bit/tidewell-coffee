# Tidewell Coffee Co. website

A Next.js (React) site, exported as plain static files so it can sit on any host.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

## Build it

```bash
npm run build
```

The finished site lands in `out/`.

Two settings are read at build time. Put them in `.env.local` on your own machine, or in the host's build settings:

| Setting | What it is |
|---|---|
| `NEXT_PUBLIC_BASE_PATH` | The folder the site is served from. Empty on its own domain, `/tidewell-coffee` on GitHub Pages |
| `NEXT_PUBLIC_SITE_URL` | The public address, used for link previews |

## Where things are

| Thing | Location |
|---|---|
| Pages | `app/`, one folder per page, each with its own `page.css` |
| Shared styles | `app/base.css` |
| Nav, bag, footer and other shared pieces | `components/` |
| Coffees, locations, nav links | `lib/site.js` |
| Menu data from Square | `data/square-menu.json`, refreshed by `npm run menu` (see `tools/square-menu-sync.mjs`) |
| Turn on ordering at a location | Set its `order` in `lib/site.js` to its shop's link name in Home Tab, after saving this site's address on that shop. The order page, the location's page and the homepage follow |
| Online ordering | `app/order/` and `lib/order.js`. The menu, prices, orders and payments come from Home Tab, through Tidewell's own Square. Home Tab only answers the web address saved for the shop in its admin, so save a new address there before moving the site |
| Old order server | `order-api/`, never switched on and no longer used |
| Photos and artwork | `public/assets/` |

Pages link to each other with ordinary anchors, so every page change is a full document load. That keeps each
page's styles to itself and lets the browser's own page transitions run.
