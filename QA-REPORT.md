# OPIIUS site: audit, changes and QA

Last updated: 18 December 2026. All work is local in this folder (`opiius-site/`). Nothing is pushed or deployed.

## 1. Audit of the old home page (problems ranked by effect on customer acquisition)

1. **No clear audience or specialty.** Hero led with "We build your website first. You decide after." and offered
   12 software services behind one button. A visitor could not tell if OPIIUS was for them.
2. **Price without a product.** "₹2,000 a month" appeared in the hero and as a "Basic" plan in the form, with no
   explanation of what is included, what Advanced is, or how the one-time "Custom quote" path differs. Software had
   no price path at all. This created a contradiction between "monthly website" and "custom quote".
3. **Portfolio showed names, not reasons.** Moving strips gave one line per project. A visitor could not see the
   problem solved, the features, or the difference between a live client and a sample (labels existed, context did
   not). The demo list page (`/demos/`) still had an old dark design and a card for the closed OPIIUS Rides marketplace.
4. **Flagship software hidden.** The Rental Manager demo (the strongest asset with the live BS Car Rentals site)
   was one small card among four software demos, behind a "See the software we build" toggle.
5. **Weak conversion paths.** One generic form asked for a chip, phone and message; no source tracking (which page
   or niche produced the enquiry), no page-specific forms, no plan pre-selection, no measurement of CTA or WhatsApp
   clicks. The old `dashboard.html` tracked bookings for the closed car-rental marketplace, not prospects.
6. **Trust gaps.** No FAQ about ownership, cancellation, domain, what happens after cancelling, or what OPIIUS can
   honestly promise. No process section explaining free preview, free plan/demo, written quote.
7. **Technical and content issues.** `sitemap.xml` had 3 URLs (missing samples, work, pricing, rental-manager).
   Old redirect stubs (`about/`, `app/web/` and others) mention "car rentals have closed" on the way to `/`.
   `404.html` had the same stale line. Missing `lang`/meta consistency on demos page. No conversion tracking.

## 2. Chosen positioning and niche

- **Positioning:** "We build the website that wins bookings and the system that runs the business."
  Two connected offers: **Business websites** and **Business software**.
- **Primary niche:** independent car & scooter rental businesses. Flagship: **Rental Complete** = rental website +
  Rental Manager. Secondary path: business websites for clinics, salons, coaching centres, local firms; custom
  software for any business.
- **Why rentals, on the evidence in the repo and the live site:**
  - A live client website exists and is in use: BS Car Rentals (`https://bscarrental.co.in/`), 25 vehicles.
  - A working software demo exists in the same niche: `/demos/rental-manager/` (full screens, made-up firm).
  - A second rental-flow demo exists: `/demos/weekend-rides-rental.html`.
  - Rental businesses are easy to reach directly (WhatsApp/phone), understand the value of bookings and deposits,
    and can judge the demo in minutes. The same outreach lists already exist in the workspace.
  - Clinics are the second strongest asset (Aurelia sample + clinic samples), so they are supported inside the
    websites path. They were not chosen as primary because there is no live clinic client site or clinic software demo.

## 3. What changed

### New pages
| Path | Purpose |
| --- | --- |
| `/` (rewritten `index.html`) | Focused home: rental hero, who we help, problem, flagship solution, real work, why OPIIUS, process, pricing summary (website ₹5,000 / $300 one time; software quoted), FAQ, enquiry form. |
| `/rental-businesses/` | Flagship niche landing page: problems, both halves, included/optional/provider features, ways to buy, proof, FAQ, pre-set enquiry form. |
| `/websites/` | Business websites: benefits, samples and live work, pricing, process, FAQ, form. |
| `/software/` | Custom software: Rental Manager, other working demos, how a build works, FAQ, form. |
| `/pricing/` | Two buying paths (one-time website, quoted software) and a plain-language terms table (preview, payment, domain/hosting, later changes, ownership, extras, what is not promised). |
| `/work/` | Sales-tool portfolio: every project explains type, business, problem, what is inside, why it helps, live vs sample vs demo, action link. |
| `/leads.html` (private, noindex) | Prospect tracker: all requested fields, 8 statuses, counts, filters, follow-up due, CSV export/import, saved in the browser only. |
| `/insights.html` (private, noindex) | Conversion dashboard reading page events from the OPIIUS log, plus local test events. |
| `/assets/site/site.css`, `/assets/site/site.js` | Shared design system, nav, reveal, enquiry form and first-party event measurement. |

### Updated files
- `tools/opiius-booking-log.gs` — version 5: accepts whitelisted page events into an `Events` sheet,
  returns them with `action=events` (needs a redeploy in the Google Sheet; see section 6).
- `sitemap.xml`, `robots.txt`, `404.html`, `demos/index.html` (closed marketplace card replaced by rental solution).
- `index.html` rewritten as above. Old CSS classes removed; old seasonal snow skin removed for consistency.

### Not changed
- `bs-car-rentals/`, all `/samples/*`, `/coaching/`, `/demos/rental-manager/*`, the five AI demo pages, `/preview/*`,
  `/hostinger/*`, `/dashboard.html` (old enquiries dashboard) are untouched and still serve as before.
- No DNS, domain, hosting or payment settings touched. Nothing committed, pushed or deployed.

## 4. Pricing and terms used

Owner instruction (18 Dec 2026): website pricing changed to **₹5,000 one time in India, $300 outside India**.
Update (23 Dec 2026, owner instruction): the outside-India website price is now **$600 one time**. India stays ₹5,000.
Update (24 Dec 2026, owner instruction): the India website price is now **₹7,000 one time**. Outside India stays $600.
Update (25 Dec 2026, owner instruction): "Website + management software" is published at **₹20,000** in India (replaces "Rental Complete, quoted"). Outside India it is quoted.
The earlier monthly prices (₹2,000/month basic, up to ₹5,000/month advanced; $120/$300 outside India) were removed from every page.

| Path | Published price | Source |
| --- | --- | --- |
| Business website (India) | ₹7,000 one time; no monthly website fee | Owner instruction, 24 Dec 2026 |
| Business website (outside India) | $600 one time; no monthly website fee | Owner instruction, 23 Dec 2026 |
| Rental Complete (rental website + Rental Manager) | Website at the one-time price + software by written quote after a free plan and demo | Owner instruction + live site |
| Custom software (incl. Rental Manager only) | Written quote after free plan and demo | Live site + rental-manager demo page |

The internal pricing file `hostinger/BS-FLEET-MANAGER-PRICING.md` (₹85,000 etc.) is an internal estimate for one client and was
**not** published. Unverified conditions (domain ownership, exact scope, GST) are written as
"agreed in writing in your quote" rather than invented promises.

## 5. Conversion journeys and tests

Tested with Playwright against a local server (`python -m http.server 8099`, root `opiius-site/`):

- Pages load with no console errors and no horizontal overflow at 375px and 1280px.
- Internal links resolve to existing files (crawl test).
- Home form: empty submit shows the chip error; missing phone shows phone error; valid submit with the log
  endpoint mocked returns success panel with reference `OP-...`; the payload carries `type: project`, `vehicle`
  (need), `budget` (plan), `page` (source) and contact fields.
- Failed delivery (both endpoints failing) shows the error message and does not claim success.
- `/leads.html`: add, edit, status filter, counts, reload persistence.
- `/insights.html`: local events appear after visiting pages and submitting.
- WhatsApp links checked for `https://wa.me/918638830682`.
- No real message was sent and no production log row was created during tests.

## 6. What only the owner can do

1. **Deploy:** commit and push this folder to `https://github.com/OPIIUS/portfolio` (main branch) or upload to the
   hosting behind opiius.online. GitHub Pages with CNAME is the current setup.
2. **Update the Google Apps Script** to `tools/opiius-booking-log.gs` v5: Sheet → Extensions → Apps Script → paste the
   file, keep your `DASHBOARD_KEY`, Deploy → Manage deployments → Edit → New version → Deploy. Without this, forms
   still work and events are just ignored by the old script.
3. Open `opiius.online/insights.html` and `opiius.online/leads.html`; save the script URL and key in the browser.
4. Decide whether to update the old redirect stubs (`about/`, `app/web/`, `business.html`, etc.) — left untouched.

## 7. First steps to earn paying customers

1. Push the new site and update the script.
2. Use `leads.html`: import your existing rental leads CSVs, add 20–30 car/scooter rental firms in Guwahati and
   nearby cities, mark the ones with no website or an old one, and set follow-up dates.
3. Message each on WhatsApp with one line: their business name, the BS Car Rentals live link, the Rental Manager
   demo, and the offer of a free website preview in 2–3 days. Keep it personal; no bulk blasts.
4. Log every reply and follow up on the dates the tracker shows. Ask interested owners for a written "yes" on scope
   before starting the build.


## Redesign, 26 December 2026

- New look on every main page: self-hosted wide typeface, full-bleed colour, real phone screens.
- Home: row of 11 business types (drag, arrows, keys, pause) that recolours the page and fills in the enquiry form;
  four stacked panels with a bracelet that opens on scroll or drag; live client sites; software tabs; India / outside
  India price switch (starts from the visitor's time zone); three-step enquiry form; action bar on phones.
- Checks: `node tools/qa.mjs` 90 of 90; separate interaction and width checks (1920 to 320 px) all passed.
- Not checked: a physical phone, Safari, and a real enquiry sent end to end.
