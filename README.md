# Vellune | Diamond storefront concept

Client-showcase prototype for a setting-first diamond and jewellery storefront. Vellune is a fictional brand. The catalogue, asset likenesses, grading and prices are illustrative; no orders, payments, personal data, messages or third-party API requests are sent. The confidential commercial proposal is not part of this repository.

## Try it locally

Run `python3 -m http.server 8000` in this folder, then open http://localhost:8000. The same static files can serve from GitHub Pages (`main`, `/ (root)`); no secrets, package install or build step. Link directly to the builder with `#atelier`.

Demo: Design a ring → select a setting → choose a compatible stone → see the price and shape change → add to bag → simulate checkout → print/save a sample invoice. Saved items and the bag stay in the local browser.

Reference journeys: [Brilliance](https://www.brilliance.com/loose-diamonds) (diamond filtering and ring building), [77 Diamonds](https://www.77diamonds.com/diamonds/loose-diamonds) (setting and shape navigation), [Brilliant Earth](https://www.brilliantearth.com/diamond/shop-all/) (stone comparison criteria). No retailer content, graphics or catalogue data were copied.

Production requirements include supplier inventory and server-side compatibility/price/availability validation, accounts and admin, payment gateway, order records, GST/shipping, invoice and WhatsApp Business integration, and catalogue media. The demo does not implement those integrations.

## Design directions

Review the same working storefront using `?design=atelier`, `?design=precision`, or `?design=gallery`. The selector retains the current shopping screen and browser-local bag. Vellune is a placeholder name, not a client brand from the proposal.

## Catalogue data

For the client preview, the 24 photographed design references have three metal choices and four total carat weights each, yielding 288 jewellery listings. The separate loose-diamond index contains 48 sample stones across 12 shapes. These are all sample SKUs, specifications and prices, not supplier inventory. The cutouts are illustrative, and variant pages identify when the base design photo is shared. The demo still does not connect to a supplier or accept real orders.

## Two-way configurator

Open `#atelier` to start with any sample diamond or any of the 24 base jewellery designs. Each design has an explicit demo compatibility list and per-stone carat limit. When a stone is selected first, the available design categories and settings are filtered. When a design is selected first, only its compatible stone cutouts are shown. The 2D composition uses the actual catalogue cutout and an illustrative setting; earrings use a simulated pair and explicitly price two stones. No diamond matching, inventory, pricing or purchases are performed against a real supplier. After review the selected configuration and quote remain together in the demo bag and sample invoice.

### Per-listing diamond options and photo matching

All 288 listings have 24 valid sample stone choices, or 6,912 listing/stone combinations. The loose-diamond catalogue still lists 48 separate base stones; additional choices are mock configuration options, not verified stock. The builder masks only the original centre-stone region on the same catalogue cutout and places the selected diamond at that design's calibrated angle. The base photo retains its reference metal finish. The setting tile, live review image, bag and saved combination stay consistent.

### Full-piece render pilot
Open `#atelier/J16` to begin on the yellow-gold Heartline review step. Pear, Round and Heart each use their own full generated render and mount. These represent the cut and metal, not exact grades or individual diamonds. Other settings and metals still use the original illustrative preview. No supplier photos or API were used.


The live HTML contains a generated, self-contained browser script. After changing JavaScript modules, run `node scripts/build-storefront.cjs` and commit the regenerated `index.html` and `catalogue.html` alongside the source changes. The basic catalogue is available without JavaScript.
