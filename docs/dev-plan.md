# Tidewell Coffee website: development plan

Draft for Trevor's review, Nov 25, 2026, updated Nov 28 (Square connection and shipping added) and Nov 30 (ordering and paying on the site, compared with Owner.com). Nothing in here is built yet. Prices were read on the linked pages on Nov 25 and can change.

## The short version

- **What we sell online:** bagged Tidewell coffee is the main online product: Signature Blend, Dreamy Dayz, Costa Sur and Decaf. In person the line is now sandwiches, juices, deli and coffee, and grocery is dropped (Trevor, Nov 28).
- **Store:** WooCommerce runs the shop, on WordPress hosted at Hostinger. Hostinger's own WordPress hosting page says its WordPress plans (Premium, Unlimited and Cloud) support WooCommerce, installed as the free plugin from the WordPress dashboard (read Nov 28). The site moves off GitHub Pages to make room for it.
- **Square account:** Tidewell gets its own Square account, separate from Bodega's (Trevor, Nov 25).
- **Payments and stock:** the official WooCommerce Square plugin takes card, Apple Pay and Google Pay payments into Square, and keeps products, prices and stock in sync. Square is the system of record, so the bags on the Bodega shelf and the bags sold online come out of one count.
- **Pickup and shipping:** most online orders are bought online and picked up at the shop, with one flat shipping rate as the second choice (Trevor, Nov 28).
- **Catering:** the catering page keeps its design, and the placeholder quote form is swapped for the Flashquotes intake form. Flashquotes only captures leads and builds quotes; every deposit, invoice and payment goes through Square (Trevor's call, Nov 25).
- **Menu:** the cafe menu is handled outside this plan. This plan only plans around it.

## Roadmap at a glance

1. **Setup:** confirm the domain, move it to Hostinger, WordPress on staging, Tidewell's own Square account with the coffee bags in its catalog.
2. **Theme:** port the current design into a WordPress theme.
3. **Coffee store:** WooCommerce plus the Square plugin, selling the bags, with Square holding stock and payments.
4. **Catering:** Flashquotes form on the catering page for leads and quotes only; deposits and balances invoiced from Square.
5. **Launch:** domain live, a real test order, legal pages updated, GitHub Pages off.

Each step is spelled out under Phases below.

## Where the site is today

Read from the repo and from Trevor's earlier Claude Code sessions ("Homepage design inspiration" and "Design system", both Nov 25). What those sessions decided is marked as such.

- **Static site on GitHub Pages:** plain HTML, `base.css` and `base.js`, no build step. Pages: home, cafe menu, catering, visit, the San Marcos and Oceanside location pages, a product page, privacy, terms and a 404.
- **Shop is a mock:** `base.js` holds the four coffees (Signature Blend, Dreamy Dayz, Costa Sur, Decaf, all $22 for 12 oz) and a bag drawer with a Checkout button that goes nowhere. `product.html` reads the coffee from the URL.
- **Catering page is built:** navy hero, three steps, three services, FAQ and a placeholder form. The code already says the form will be replaced by the Flashquotes intake form.
- **Decided in "Homepage design inspiration":** nav split into two groups around the centred logo (Shop coffee, Cafe menu, Catering on the left; Visit, Our story, Contact and the Bag on the right). Both location pages got a navy "menu board" with dotted price leaders and line art.
- **Decided in "Design system":** the Tidewell design system now has a golden-ratio type scale (`font-size-10` to `font-size-110`, each 16 × φ^(n/2)), `phi` ratio tokens and logo construction rules. The WordPress theme should use those tokens rather than new values.
- **Build status:** the Nov 25 deploy failure (a server error on GitHub's side) has cleared. The deploys on Nov 26 all succeeded, so the live site is current.

## Architecture

```
Square (system of record)
  catalog, prices, stock, payments, orders
        │  WooCommerce Square plugin (sync on a schedule + payments)
        ▼
WordPress + WooCommerce on Hostinger
  Tidewell theme (ported from this repo's HTML/CSS)
  shop, product, cart, checkout, account
  menu, catering, visit, location and story pages
        │  Flashquotes embed on the catering page
        ▼
Flashquotes (catering leads and quotes only, no payments)
        │  accepted quote
        ▼
Square Invoices (deposit, then balance)
```

### Why one WordPress site rather than a static site plus a separate shop

Keeping the static pages and bolting WooCommerce on at a subdomain is possible, but it means two codebases, two navs and a cart that can't show in the header on the static pages. Porting the pages into one WordPress theme keeps one domain, one header with a live Bag count, and one place to edit. The HTML and CSS here are already clean, so the port is mostly cutting it into theme templates.

The theme still lives in this GitHub repo, and Hostinger deploys it from GitHub on every push to `main`, so the workflow stays the same: branch, pull request, merge, live.

### Square sync, in detail

From the plugin's own pages ([listing](https://wordpress.org/plugins/woocommerce-square/), [sync settings](https://woocommerce.com/document/square/sync-settings/)):

- **Who makes it:** WooCommerce and Automattic, open source, 80,000+ active installs, last updated three weeks ago. Its WordPress.org rating is 2.1 of 5 from 122 reviews, mostly complaints about sync, so we test it hard on a Square sandbox before launch.
- **System of record:** either side can be. We set **Square**, because the Bodega counter and the cart already sell through Square. Changes made in Square (name, price, description, images, categories, stock) pull into WooCommerce.
- **Timing:** WooCommerce checks Square on an interval we set. A bag sold at the counter shows up online at the next check, not instantly, so we keep a small buffer on low stock.
- **Rules it needs:** every synced item needs a unique SKU in Square, and stock edited by hand in WooCommerce gets overwritten. So stock is only ever changed in Square.
- **Payments:** card, Apple Pay and Google Pay through Square, with saved cards for returning customers.
- **Orders:** sending online orders to Square with fulfilment details is an option that's off by default. We turn it on so online orders land in Square. Whether they show on the counter's order screen needs testing on the real account. See "Ordering and paying on the site" below.

Grinds (whole bean, drip, espresso and so on) become variations of each coffee in Square, each with its own SKU, so the grind picker on the product page maps straight across.

### Hosting

Yes, WooCommerce works inside Hostinger. Its [WordPress hosting](https://www.hostinger.com/wordpress-hosting) page says the Premium, Unlimited and Cloud plans support WooCommerce, and that you install the free WooCommerce plugin from the WordPress dashboard (checked Nov 28). Hostinger also sells a separate managed WooCommerce plan with one-click store setup, which this plan doesn't need. On Nov 25 the Black Friday [prices](https://www.hostinger.com/pricing) were:

| Plan | Intro price | Renews at | Term |
|---|---|---|---|
| Premium | $1.99/mo ($95.52 upfront) | $10.99/mo | 48 months |
| Unlimited | $2.79/mo ($133.92 upfront) | $16.99/mo | 48 months |
| Cloud Startup | $7.99/mo ($383.52 upfront) | $25.99/mo | 48 months |

WooCommerce itself runs on all three, but Hostinger's comparison table lists its ecommerce features as not available on Premium and included on Unlimited and Cloud Startup, so **Unlimited is the suggested floor** for the store. If Trevor already has a Hostinger plan with room for another site, it may cost nothing extra. Those prices are a time-limited sale.

## What we need from Square to connect the site

Read on Square's and WooCommerce's own documentation on Nov 28. The short answer: with the official plugin, Tidewell needs a Square account and its owner's sign-in, not API keys.

**Keys and tokens are never pasted into chat or committed to this repo.** Anything Square issues (application IDs, access tokens, application secrets) is typed straight into the WooCommerce settings screen in WordPress or kept in Square's own dashboard. Square's own page says "You must protect access tokens and store them securely" and "Don't hardcode access tokens in your code."

### Before connecting

- **Tidewell's own Square account**, separate from Bodega's, with its business location set up. The plugin links one Square location per site, and only products and stock assigned to that location sync, so the coffee bags have to be on Tidewell's location ([setup guide](https://woocommerce.com/document/woocommerce-square/setup-and-configuration-of-the-woocommerce-square/)).
- **The account owner does the connecting.** The setup guide says "You must be the account owner to authorize this connection."
- **Site requirements** from the same guide: an SSL certificate (HTTPS), WooCommerce 9.4 or newer, WordPress 5.8 or newer, PHP 7.4 or newer, and background processing on the server for automatic product sync. Hostinger's plans cover these, but we check them on staging.
- **Matching currency and country:** the store's currency has to match the Square account's, and the shop has to be in a supported country, which includes the US ([troubleshooting](https://woocommerce.com/document/woocommerce-square/troubleshooting/)).

### The plugin path (recommended)

1. Install the WooCommerce Square plugin from the WordPress dashboard.
2. In WooCommerce > Settings > Square, click **Connect to Square**.
3. Sign in to Tidewell's Square account and click **Allow**. This is Square's standard sign-in-and-approve flow (OAuth), so nobody copies a key anywhere. The guide doesn't list the exact permissions; it says the plugin "needs access to much of the data in your Square account" (catalog, stock, payments and orders).
4. Back in WordPress, pick Tidewell's business location and set the sync options from "Square sync, in detail" above.

No Square developer account, application ID or access token is needed for the live store on this path.

### Testing first (sandbox)

To test without real money, the plugin has a **Sandbox** environment setting. That needs two values from Square's [Developer Console](https://developer.squareup.com/docs/devtools/developer-dashboard): a **Sandbox Application ID** and a **Sandbox Access Token**, both from a free developer app. The Developer Console also gives a default sandbox test account with its own test Square Dashboard. Both values go only into the plugin's settings screen. Once testing is done, the site switches to Production and connects with the sign-in above.

### If we ever build a custom integration instead

Only needed if the plugin can't do something we want. Square's [access tokens page](https://developer.squareup.com/docs/build-basics/access-tokens) says that for an integration that only touches your own Square account, a personal access token is fine for production. It would need:

- a developer app in the Developer Console, which gives an **application ID**;
- a **sandbox access token** for testing and a **production access token** for live, one per app; Square warns that a production token "can be used to impersonate the account owner and gain full access to account resources";
- the right address for each: `connect.squareupsandbox.com` for sandbox, `connect.squareup.com` for live.

Square's sign-in flow ([OAuth overview](https://developer.squareup.com/docs/oauth-api/overview), [moving to production](https://developer.squareup.com/docs/oauth-api/movetoprod)) is meant for apps that serve other sellers, so we wouldn't need it for Tidewell's own account. The plugin path avoids all of this.

## Ordering and paying on the site

Trevor, Nov 30: "how to connect the Square the Square online menu to the website so people can actually order and pay all inside of the website?" Read on Square's and WooCommerce's own documentation on Nov 30.

The answer is the same WooCommerce Square plugin. Customers browse, add to cart, check out and pay on the Tidewell site. Square holds the menu, takes the money and receives the order. Nobody is sent to a separate Square Online page.

### The goal: an Owner.com-style experience on our own setup

Trevor, Nov 30, on why online ordering came up: a friend showed him what [Owner.com](https://www.owner.com/online-ordering) does, "so i'm like all right well how like how can we achieve something very similar to them." The target is that feel: the menu comes from the POS, customers order and pay on Tidewell's own branded site, and orders land back at the counter.

What Owner says it offers, from its own pages on Nov 30 (marketing claims, not tested): a branded website and mobile app, online ordering, pickup and delivery, smart upsells, loyalty and rewards, email, SMS and push marketing, automated SEO pages, catering orders, and an order tablet or printer at no extra fee. It [connects to Square](https://www.owner.com/pos-integrations) and says "Online orders go straight to your POS." [Pricing](https://www.owner.com/pricing) is $249 a month plus a 5% restaurant fee per order, or $499 a month flat, and on both plans guests pay a 5% order support fee. No long-term contract.

How our WooCommerce + Square setup compares:

| Owner feature | Our setup | How |
|---|---|---|
| Menu synced from the POS | Covered | Square is the system of record; edits in Square pull into the site at the next sync check. |
| Turning an item off ("86") | Partly | Setting stock to zero in Square marks it sold out at the next sync check, not instantly. |
| Order and pay on our own site | Covered | Square checkout on the site's own checkout page, with Apple Pay and Google Pay. |
| Orders back at the counter | Partly | Orders land in the Square Dashboard with pickup details; whether they show on the counter's order screen is still to test. |
| Pickup | Covered | Local pickup is built into WooCommerce and is our main option. |
| Delivery | Partly | A local delivery zone by ZIP code is built in, but there's no driver dispatch; we'd deliver ourselves. |
| Branded website | Covered | Our own design, ported from the current site. |
| Drink options (modifiers) | Gap for now | Not documented in the Square plugin; see the gap below. |
| Upsells | Partly, to confirm | WooCommerce products can suggest related items; we check what fits on staging. Nothing as smart as Owner's claims. |
| Loyalty and rewards | Gap | Needs an extra plugin or Square's own loyalty product; neither checked or priced. |
| Email, SMS and push marketing | Gap | Needs a separate tool; an email signup is already in the suggestions below. |
| Branded mobile app | Gap | Not in this plan. The site works on phones, but there's no app. |
| Automated SEO pages | Partly | WordPress handles SEO well, but the pages are written by us, not generated. |
| Catering orders | Covered differently | Flashquotes for quotes, Square invoices for payment. |

The tradeoff: Owner bundles all of this for a monthly fee plus per-order fees, while ours costs hosting plus Square's processing fees, keeps the site and data fully ours, and covers the core ordering loop. Loyalty, marketing and an app are the honest gaps, and each would be its own add-on later.

### How it fits together

1. **The menu lives in Square.** Items, prices, photos, categories and stock are set up in Tidewell's Square account, on Tidewell's location.
2. **Square pushes it to the site.** With Square set as the system of record, changes made in Square pull into WooCommerce, and stock is read-only on the site ([sync settings](https://woocommerce.com/document/woocommerce-square/sync-settings/)). So menu and price changes are made in Square, and page design, copy around the products and the checkout are made in WordPress. WooCommerce checks Square for changes on a set interval, so an edit shows up at the next check, not instantly.
3. **Customers pay on the site.** The plugin adds Square as the payment method on the WooCommerce checkout page, with cards, Apple Pay, Google Pay, Square gift cards and Cash App Pay ([payment settings](https://woocommerce.com/document/woocommerce-square/payment-settings/)). It works with both WooCommerce checkout layouts. Payments are charged right away by default. Returning customers can save a card.
4. **Apple Pay and Google Pay** buttons can show on the product, cart and checkout pages. For Apple Pay, the plugin creates the domain verification file on the site itself when digital wallets are turned on. Google Pay shows when the customer's browser or phone has a saved payment method ([digital wallets](https://woocommerce.com/document/woocommerce-square/payment-settings/enabling-digital-wallets/)).
5. **The order lands in Square.** The order sync setting is off by default and we turn it on. Online orders then show in the Square Dashboard with their pickup or shipping details and a Fulfillment button. When staff mark an order complete in Square, that status syncs back to the site, with a 15-minute default check ([order sync](https://woocommerce.com/document/woocommerce-square/sync-settings/sync-orders-between-woocommerce-and-square/)). WooCommerce's release note calls this syncing with Square POS ([Square 5.0 note](https://woocommerce.com/product-update/square-5-0-now-syncs-orders-made-in-woocommerce-to-square-pos/)).

### What Trevor sets up in Square

- Tidewell's own Square account and location, as in "What we need from Square to connect the site" above.
- Every online item in Square's item library, assigned to Tidewell's location, each variation with its own unique SKU and a price.
- Photos, descriptions and categories in Square, since Square is the source.
- Stock tracking turned on for items sold in limited numbers, like coffee bags.
- Pickup handled at the counter: who watches for online orders, and how customers are told the order is ready.

### Gaps to test on staging

- **Drink modifiers:** the plugin's docs don't mention Square modifiers (milk choices, extra shots, syrups). Until a test shows otherwise, we assume they don't sync. Simple choices can be set up as variations with their own SKUs, the same way grinds are for coffee bags. Many add-ons would make too many variations, so cafe drinks are a better fit for a later phase.
- **What reaches Square:** the order sync page says orders arrive with pickup or shipping details, but the plugin's [FAQ](https://woocommerce.com/document/woocommerce-square/faq/) still says only the order number and total are sent. We test which is true, and whether online orders show on the counter's order screen, not just the Dashboard.
- **No live push from the counter:** sales made at the Square counter don't come across as site orders, and refunds made in Square don't sync back. Stock still syncs.
- **Tax:** the FAQ says the plugin doesn't support tax-inclusive pricing, so prices are entered before tax.

### Other ways, and why they're not the plan

- **Square Online ordering page:** Square can build an ordering site, with good pickup and delivery support, but Square's own help page says you add it to an existing website as a link to that page, not an embed ([Square help](https://squareup.com/help/us/en/article/6861-create-an-order-online-page-with-square-online-store)). Customers would leave the Tidewell site to order, which is what Trevor wants to avoid. It's the fastest fallback if drink ordering is needed before the site handles it.
- **A custom checkout with Square's Web Payments SDK:** Square's developer kit puts its card form, Apple Pay and Google Pay right in our own pages ([Square online payment options](https://developer.squareup.com/docs/online-payment-options)), and could support drink modifiers fully. But we'd build and maintain the cart, menu, order creation and security ourselves, with a developer app and access tokens. Worth it only if WooCommerce can't handle the cafe menu.
- **Square payment links:** Square-hosted pages, so customers leave the site to pay. Fine for one-off catering deposits, not for the menu.

## Shipping and pickup

Trevor, Nov 28: "I think a lot of it would just be more buy it and pick it up." So **local pickup is the main option**, with **one simple flat shipping rate** as the second choice for now. Live carrier rates and printed labels wait until shipping volume makes them worth it.

The Square plugin handles payments and syncs products and stock. It doesn't do shipping. Shipping and pickup are set in WooCommerce itself, in shipping zones ([shipping zones](https://woocommerce.com/document/setting-up-shipping-zones/)).

### At launch: built into WooCommerce, no extra plugins

- **Local pickup (main option):** a core WooCommerce shipping method that lets the customer collect the order themselves. It can be free or carry a small fee, and by default tax is worked out from the store's address ([local pickup](https://woocommerce.com/document/local-pickup/)). Pickup at Bodega first; the cart could be added later.
- **Flat rate (second option):** one standard price per order. It can also be set per item or per shipping class, for example a 2 lb bag costing more than a 12 oz bag ([flat rate](https://woocommerce.com/document/flat-rate-shipping/)).
- **Free shipping:** also built in, if Trevor wants it on bigger orders later.
- **Local delivery, maybe later:** a zone can be limited to specific ZIP codes, so a nearby-delivery option is possible without a plugin.

### Later, only if shipping grows

- **[WooCommerce Shipping](https://woocommerce.com/document/woocommerce-shipping/):** free extension for buying and printing labels from the order screen at discounted commercial rates (USPS, UPS, DHL Express, and some FedEx). You pay only for the labels, charged to the WordPress.com account that connects the site. It's for US stores only, and it does not show live rates at checkout.
- **Live rates at checkout:** that takes a separate carrier extension, such as the USPS, UPS or FedEx shipping methods.
- **[Shippo](https://woocommerce.com/products/shippo/):** another option for multi-carrier labels with discounted rates; it needs a Shippo account. Its listing doesn't say whether it shows live rates at checkout.

Nothing has been picked or bought.

### Decisions for Trevor

1. **Pickup details:** which locations (Bodega only, or the cart too), pickup hours, and whether pickup is free.
2. **The flat rate:** one price per order, or more for bigger bags? And whether orders over a certain amount ship free.
3. **Bag weights:** the bag sizes sold online and each one's shipped weight, so the rate covers postage.
4. **Boxes or mailers:** what the bags ship in, and how many fit in each.
5. **Where we ship:** US only to start, or wider.
6. **Carrier:** USPS is usual for coffee bags, but that only matters once labels come in.

## Costs

| Piece | Cost | Where it came from |
|---|---|---|
| WordPress and WooCommerce | No licence fee (open source) | WordPress.org |
| WooCommerce Square plugin | No price shown; listed as open source | [Plugin listing](https://wordpress.org/plugins/woocommerce-square/) |
| Hosting | From $2.79/mo intro on Unlimited, $16.99/mo on renewal | [Hostinger pricing](https://www.hostinger.com/pricing) |
| Square online payments | 2.9% + 30¢ per online API payment (all plans); extra 1.5% on international cards | [Square fees](https://squareup.com/help/us/en/article/5068) |
| Flashquotes | Free plan, or Plus $49, Pro $99, Scale $199 a month billed annually; 14-day trial | [Flashquotes pricing](https://flashquotes.com/pricing) |
| Catering invoices (Square) | 2.9% + 30¢ per paid invoice on Square Plus or Premium, 3.3% + 30¢ on Square Free | [Square fees](https://squareup.com/help/us/en/article/5068) |
| Flashquotes payments | Not used. Its 3% platform fee and Stripe processing only apply to payments taken in Flashquotes | [Flashquotes pricing](https://flashquotes.com/pricing) |
| Domain | Already owned (tidewellcoffee.com or tidewellcoffeeco.com, to confirm). A transfer to Hostinger normally includes a year's renewal at its .com price, not checked yet | Trevor, Nov 25 and 28 |

Nothing here has been bought or signed up for.

## Catering quotes (Flashquotes)

"Flash quotes" on the call matches **Flashquotes** ([flashquotes.com](https://flashquotes.com/for/coffee)), booking and quoting software for mobile businesses with a page aimed at coffee carts. The catering page in this repo already names it, so this looks like the product Trevor meant.

What it does, from its own pages: a lead intake form you embed on your site or share as a link, instant quotes, deposits collected at booking, invoices, scheduling and a client list. Website embed widgets are on every plan, including the free one.

**Decided (Trevor, Nov 25, voice call, fillers removed):** "everything should be run through Square, so invoicing and all of that. Flashquotes would just be the tool to help people get into the sales funnel." So Flashquotes handles the form, the quote and the follow-up, and its payment features stay switched off.

Plan:

1. Build the intake form in Flashquotes with the same fields as the placeholder: name, email, phone, event date, guest count, event type, what they want (coffee bar, sandwiches, juices, deli sides), venue and notes.
2. Paste its embed code into the catering template where the placeholder form is, and style it to match.
3. Set up the coffee bar packages and pricing in Flashquotes so quotes go out without retyping.
4. Leave Flashquotes' deposit and online payment features off (they run on Stripe), and word its quote emails so the next step is a Square invoice, not a pay button.
5. When a client accepts a quote, send a Square invoice for the deposit, then one for the balance before the event. That matches the FAQ already on the catering page. The client and the event go into Square's customer directory, so catering sales sit alongside shop and cart sales.
6. Connect Google Calendar and GA4 (both listed as Flashquotes integrations) so bookings land on the calendar and quote requests count as conversions.

Flashquotes lists no Square integration, so the hand-off from an accepted quote to a Square invoice is a manual step at first. If catering volume grows, Zapier (a listed Flashquotes integration) could create the Square customer or a draft invoice when a quote is accepted. That's untested.

## Menu page

The cafe menu on `main` has since been restyled after the printed menu card, and pull request #1 (the earlier rework toward Ephraim's sample menu) is still open. Whichever version Trevor keeps, this plan doesn't touch `menu.html`.

In WordPress the menu becomes a WordPress page template with the same markup. The cafe menu is for drinks made at the cart and in the shop, so it stays content on the site and isn't sold through WooCommerce. The whole bean section can link each coffee to its shop page.

Worth checking: the sample menu lists the whole bean coffees as Dreamy Dayz (Honduras), Signature Blend (Costa Rica) and Decaf (Mexico Chiapas), while the shop data in `base.js` also has Costa Sur (Mexico). Since bags are now the main online product, Square's catalog should have the final lineup before sync goes live.

## Phases

### Phase 0: decide (this week)
- Decide on the menu page pull request (#1), since `main` has its own newer menu.
- Trevor answers the open questions below.

### Phase 1: set up the foundations
- **Trevor: confirm the domain.** Is it tidewellcoffee.com or tidewellcoffeeco.com? Check which one Tidewell actually owns before starting the transfer, since a transfer is started on one exact name.
- **Trevor: move the domain to Hostinger.** The domain is Tidewell's and currently sits in another account at its current registrar. A transfer needs:
  - the domain unlocked at the current registrar, and privacy protection off if it blocks the transfer;
  - the transfer authorisation (EPP) code from the current registrar, entered when starting the transfer in Hostinger;
  - the registrant email reachable, since the approval mail goes there;
  - a copy of the existing DNS records first (MX and TXT for email, any verification records), so email and anything else on the domain keeps working once Hostinger's nameservers take over;
  - the domain not registered or transferred in the last 60 days, which blocks a transfer.
  Transfers usually take a few days. The site can launch on the domain before it finishes by pointing DNS at Hostinger.
- Hosting plan and a WordPress install on a staging address.
- A Square sandbox app for testing, then Tidewell's own Square account (separate from Bodega's). See "What we need from Square to connect the site" above.
- Set up the coffee bags in Square with grind variations, SKUs, prices, images and stock. These are the launch catalog.

### Phase 2: theme port
- Turn the current pages into a WordPress theme in this repo: header and footer from `base.js`, the design tokens from `base.css` and the design system, then each page as a template.
- Style the WooCommerce shop, product, cart, checkout and account pages to match the existing product page and bag drawer.
- Hostinger deploys the theme from GitHub on each push to `main`.

### Phase 3: store and sync
- Install WooCommerce and the Square plugin, set Square as the system of record, import the catalog, turn on stock sync and order sync.
- Local pickup at Bodega as the main option, one flat shipping rate, tax settings, order and pickup emails. See "Shipping and pickup" above.
- Test orders on the sandbox: card, Apple Pay, Google Pay, a refund, a counter sale that drops online stock, a pickup order showing in Square, and whether a drink with options can be ordered.

### Phase 4: catering
- Build the Flashquotes intake form and packages with payments off, embed it, connect Google Calendar and GA4.
- Run one test end to end: form, quote, accepted quote, Square deposit invoice, Square balance invoice.

### Phase 5: launch
- Point the confirmed domain at the WordPress site, install SSL, redirect the old GitHub Pages addresses.
- One real order with a real card, refunded.
- Update privacy and terms for online sales, then switch GitHub Pages off.

## Open questions for Trevor

1. **Beyond the bags:** coffee bags are the main online product. Anything else at launch, such as merch, gift cards or subscriptions?
2. **Pickup and shipping details:** pickup is the main option. The details still open are listed under "Shipping and pickup" above.
3. **Hosting:** use an existing Hostinger plan, or start a new one for Tidewell?

## Suggestions (for Trevor to pick from, not decisions)

These are ideas, not part of the plan above. Pick any, or none.

- **Coffee subscriptions:** monthly bags are the most natural repeat sale for a roaster. The Square plugin supports WooCommerce Subscriptions, which is a paid extension I haven't priced.
- **Real hours for San Marcos:** `base.js` still shows "Hours to be added" for the cart.
- **Local search:** add LocalBusiness structured data for both locations and keep the Google Business profiles matching the site's hours and addresses.
- **Lighter photos:** a few full-size photos in `assets/photos` are close to 1 MB each. Serving the `web/` versions everywhere, plus WebP, would speed up phones.
- **Email signup:** a short "new roast" list in the footer, so launch day has people to tell.
- **Wholesale page:** a simple form for cafes and offices that want Tidewell beans.
- **Gift cards:** Square gift cards already work at the counter. Worth checking whether they can be sold and redeemed online through the plugin too.
- **Analytics from day one:** GA4 with the checkout and quote request counted as conversions.
- **Legal check:** privacy and terms pages should be reviewed once the site takes payments and stores customer details.
