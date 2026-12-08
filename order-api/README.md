# Order server

A small Cloudflare Worker that turns an order from the order page (`app/order/`) into a Square checkout page.

The order page sends Square catalog IDs and quantities, nothing else. The Worker looks each one up in
Square (so prices always come from the register), checks stock, add-ons and opening hours, creates a
pickup order, and returns the address of Square's hosted checkout. Card details never pass through it.

## Switch it on

1. In the Square Developer Dashboard, create an application for the Bodega Market account and copy its
   production access token.
2. From this folder, sign in to Cloudflare and deploy:

   ```bash
   npx wrangler deploy
   ```

3. Give the Worker the token. Wrangler asks for it; paste it there, never into a file:

   ```bash
   npx wrangler secret put SQUARE_ACCESS_TOKEN
   ```

4. Set `NEXT_PUBLIC_ORDER_API` to the Worker's address (printed by the deploy) where the site is built:
   a repository variable for the GitHub build, or `.env.local` on your own machine. Then rebuild and publish the site.

To try it without real money first, set `SQUARE_ENV = "sandbox"` in `wrangler.toml` and use the
application's sandbox token and a sandbox location ID.

When the site moves to its own domain, update `SITE_URL` and `ALLOWED_ORIGIN` in `wrangler.toml` and deploy again.

## Check the rules

```bash
node order-api/test.mjs <saved Square catalog json> [more]
```

Runs the Worker against a stand-in for Square: valid orders, sold out items, made up IDs, bad add-ons,
closed hours and orders from other sites.
