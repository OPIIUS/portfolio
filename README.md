# OPIIUS

The studio site of OPIIUS: websites and business software, with a flagship solution for car and scooter rental businesses.

Live: https://opiius.online/

## What's here

- `index.html` — the home page. Plain HTML with shared CSS and JS (no framework, no build step).
- `assets/site/site.css`, `assets/site/site.js` — shared design system, nav, reveal, enquiry form and first-party page events.
- `rental-businesses/` — flagship landing page: rental website + Rental Manager.
- `websites/` — business websites for clinics, salons, coaching centres and local firms.
- `software/` — custom business software and working demos.
- `pricing/` — three buying paths and the plain-language terms table.
- `work/` — portfolio: live client work, sample websites and working software demos.
- `leads.html` — private prospect tracker (noindex; saved in the browser only; CSV import/export).
- `insights.html` — private conversion dashboard (noindex; reads page events from the OPIIUS log).
- `demos/` — the runnable software demos, including `demos/rental-manager/` (Rental Manager).
- `samples/`, `coaching/`, `preview/` — sample and preview websites. `bs-car-rentals/` is live client material: do not overwrite.
- `dashboard.html` + `tools/opiius-booking-log.gs` — the enquiry log and old enquiries dashboard.
- `tools/qa.mjs` — local Playwright QA script (expects Playwright in `../opiius-proof/node_modules`).
- `QA-REPORT.md` — audit, changes, pricing sources, QA results and deploy steps.

## Enquiry form

Each enquiry goes two ways at once:
1. **The request log** (Google Apps Script `tools/opiius-booking-log.gs`, currently version 5) saves a row in the
   "Bookings" sheet and emails OPIIUS. Page events go to the "Events" sheet.
2. **Email backup** to opiiusservice@gmail.com through FormSubmit if the log fails or is an older version.

The customer stays on the page and gets a reference number. If neither route answers, the form shows an error; it
never claims a message was sent unless a route confirms it.

## Private pages

`dashboard.html` (enquiries), `leads.html` (prospect tracker) and `insights.html` (conversion events) are marked
`noindex` and listed in `robots.txt`. They hold no data on the server; the browser stores the log URL and key locally.

## The car rental marketplace (closed November 2026)

OPIIUS ran as a car rental marketplace for Guwahati and Barama in 2026. It is now replaced by the rental solution
pages. Old URLs redirect to the home page and `sw.js` clears the old app's offline cache.
