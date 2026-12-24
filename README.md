# Global Conglomerate

Responsive React catalogue for a Gaborone branding and printing business. Customers browse products, select quantities and send a consolidated quotation request by WhatsApp or email. There is no checkout or payment flow.

## Included

- 105 entries transcribed from the supplied catalogue and flyers, grouped into eight categories.
- Individual product pages, searchable catalogue, persistent quotation list, quantity controls and contact channels.
- Reference-based regenerated product packshots, with the original reference images retained in `public/originals`.
- Homepage Christmas and Church Crossover collections, featured products and GSAP scroll reveals that respect reduced-motion preferences.
- Restored transparent logo and matching favicon; the WhatsApp brand icon; scroll-linked red/blue line artwork that draws downward and retracts upward; a product-range marquee with pause and reduced-motion support.
- Responsive layouts, accessible navigation and a hash router compatible with GitHub Pages refreshes and product links.
- Supabase staff CMS: password sign-in, staff authorization, product and collection CRUD, image uploads, homepage featuring, publish/hide controls and start/end dates. Shared editing requires the Supabase setup below.

## Run locally

Requires Node.js 22 or later.

```sh
npm ci
npm run dev
npm test
npm run build
```

The Vite base path is relative (`./`) so the catalogue works on GitHub Pages and on `https://globalconglomerate.co.bw`. Product links use `/#/product/product-id`, so refreshes work on GitHub Pages.

## Connect Supabase

1. Create the Supabase project, then run `supabase/schema.sql` once in the SQL editor.
2. Run `supabase/seed.sql` to import the catalogue. Existing IDs are preserved.
3. Create a staff user under **Authentication → Users**. Disable public sign-ups if this project is only for staff.
4. Assign editing access through the SQL editor:

   ```sql
   insert into public.app_admins (user_id) values ('YOUR-AUTH-USER-UUID');
   ```

5. For local development, copy `.env.example` to `.env.local` and supply the project URL and public anon key. Never put a service-role key in this frontend.
6. In GitHub **Settings → Secrets and variables → Actions**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as repository secrets.
7. In **Settings → Pages**, select **GitHub Actions** as the build source. Run the **Deploy catalogue** workflow or push to main.
8. Staff access is available at `https://futurifydesigns.github.io/global-conglomerate-/#/admin`.

The public site works from its bundled catalogue before Supabase is configured. Staff editing stays disabled and clearly shows setup instructions. Once connected, the database is authoritative; an empty database intentionally displays an empty catalogue until seeded.

RLS permits public reads of published catalogue records. Only assigned staff can create, edit, delete or upload. Staff cannot assign their own role from the browser. A public revision counter drives updates even when an item is hidden or deleted, without exposing unpublished product data. A 30-second refresh and focus refresh recover missed realtime events. Collection visibility also updates every 30 seconds when a scheduled boundary passes.

To verify a connected deployment, test two signed-in staff browsers and a signed-out customer browser: publish, edit, hide and delete a temporary product; upload a picture; create a dated special; verify changes in the customer catalogue; then remove the temporary entries. Confirm a non-staff account cannot write directly to the tables or storage.

## Quotations and content

Enquiries are prepared locally and handed to WhatsApp or the customer's email application. The customer must review and press send there. The site never claims a message has been sent automatically and does not store customer contact details in the database. Only product names and quantities are saved in local storage.

The primary contact number `+267 74 169 179`, email `globalconglomerate25@gmail.com`, location and tagline come from the supplied introduction and branding flyers. `+267 75 395 553` appears on other flyers and is included as an alternate contact. Confirm the preferred contact with the business if these change.

Some source flyers contain different prices for similar items. Displayed prices are guide prices, not binding quotations. No discounts, certifications, delivery promises, opening hours or street addresses were invented. Large-format printing has an ambiguous price unit in the source, so it is quoted on enquiry. Print items listed without a product picture use a typographic print-studio visual instead of invented product photographs. Image generation can vary logo details and geometry; original references remain available for production checks.

`src/data.js` is the bundled fallback catalogue. After connection, update content in the CMS. To regenerate the seed SQL from bundled data:

```sh
node scripts/seed.mjs
```

Generated contact sheets are retained as PNGs in `public/products`; `scripts/prepare-assets.mjs` slices these into the separate optimised WebP packshots used by product cards. It never alters the original reference files. The mapping is recorded in `src/generated-images.json`.

## Validation

`npm test` verifies unique identities, category/image references, collection references, search filtering, scheduled visibility and quotation contents. `npm run build` builds the static site. `scripts/browser-check.mjs` checks all routes at desktop/tablet/mobile widths, horizontal overflow, images, mobile navigation, catalogue search, quotation encoding and local-list persistence using an installed Chrome. It uses a local development server on port 5173 and stores temporary screenshots outside the repository. Adapt the Chrome executable path for other machines.

`scripts/visual-check.mjs` additionally verifies GSAP reveals while scrolling with motion enabled. The current staff integration suite is `scripts/live-cms-check.mjs` (also available as `scripts/cms-check.mjs`), described below.

`scripts/brand-check.mjs` verifies bidirectional artwork progress, marquee pause/resume, reduced motion, brand assets and responsive overflow. Set `CATALOGUE_TEST_URL` to check a deployed site. Product imagery uses darken compositing to avoid multiplied grey rectangles; the two collection images have genuine transparent backgrounds. `scripts/prepare-brand.mjs` exports the restored logo and favicon variants, and `scripts/prepare-assets.mjs` preserves the transparent collection overrides. WhatsApp icon attribution is in `THIRD_PARTY_NOTICES.md`.

The deployment is connected to Supabase project `qmtabjcgriuqcpkpjzie`. On 23 December 2026, live checks confirmed staff sign-in, rejection of anonymous and non-staff writes, rejection of staff self-assignment, protected image uploads, product publish/hide visibility and revision-based realtime delivery. Temporary verification data was removed. The password-change control lets staff replace their initial password from the CMS. Inbox delivery remains a customer action in WhatsApp or their email application.

### Automatic enquiries and branded email

The public quotation and contact forms call `send-enquiry`. The function validates requests, looks up canonical catalogue prices and images, rate limits submissions and saves requests in a private staff inbox. Staff can view them at `#/admin` under **Enquiries**. Customer details are never publicly readable.

Apply `supabase/enquiries.sql` and deploy `supabase/functions/send-enquiry` with JWT verification disabled (staff-only actions verify staff membership within the function). Public requests do not require an account.

Email delivery uses Brevo. Authenticate `globalconglomerate.co.bw` in Brevo, then add the `BREVO_API_KEY` secret. `ENQUIRY_FROM` defaults to `Global Conglomerate <info@globalconglomerate.co.bw>` and `ENQUIRY_TO` defaults to `globalconglomerate25@gmail.com`. Until the domain finishes authentication, delivery falls back to the verified Gmail sender. New requests then send the branded, itemised HTML and plain-text email automatically. Existing requests remain in the inbox as `email_pending`; staff can use **Send pending emails** after setup. A saved request is acknowledged as received without falsely claiming email delivery.

Generated catalogue images are illustrative branded mockups. Existing guide prices are preserved; products without a supplied price display Price on enquiry. `scripts/prepare-visuals.mjs` prepares genuine transparent packshots and versioned image paths. `node scripts/polish-check.mjs` checks all catalogue images, mobile routes, validation and request submission; `node scripts/scroll-polish-check.mjs` checks scrolling and hover motion.

### Editing on the live website

Sign in at `#/admin`, then choose **Edit live catalogue** or **Edit homepage specials**. Staff-only Edit buttons open an editor over the current page. The staff toolbar adds products or specials and switches to customer preview mode. Hidden entries remain available in the staff inventory. The same editor creates, updates, publishes, unpublishes and deletes entries, with confirmation for permanent deletion and a timestamp check against concurrent edits.

Upload JPG, PNG or WebP pictures directly. The editor previews **Fit whole picture** or **Fill and crop**, with zoom and position controls. It publishes an optimised WebP to Supabase Storage, using a unique URL so changed pictures are visible immediately. Product images are 1200px square; collection images use a 1.4:1 frame. Image URL entry is no longer needed.

All active scheduled specials appear on the homepage. The public revision subscription updates insert, edit, hide and delete changes across connected browsers, with polling and focus refresh as fallbacks.

Run `node scripts/compact-check.mjs` for sidebar scrolling and hover/layout checks. `scripts/live-cms-check.mjs` uses an environment-provided Supabase management token to create an isolated temporary staff account and QA entries, exercises real CRUD, upload/cropping, conflict handling and two-browser realtime updates, then cleans up its temporary data. Never commit a management or service key.
