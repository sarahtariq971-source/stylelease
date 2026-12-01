# StyleLease screens

The final designs come from the team's design canvas "StyleLease Screens" (version of 1 Dec 2026, https://claude.ai/artifact/1cFbryLJrbYKPiRJ6mHyep). It holds 50 boards and 474 numbered screens for all 10 modules. Each board is in `docs/design/screens/`:

- `png/<Board>.png`: what the screen must look like. Match it.
- `html/<Board>.html`: the same board as static HTML with the real classes, copy and inline SVG icons. Open it in a browser (it loads `../css/sl.css` and the Google Fonts) to read exact structure, text and classes. It is a reference, not code to paste: rebuild it as React components.
- `source/<Board>.dc.html`: the original design-canvas files (with the `state` prop that switches each screen between its states). Only needed if the PNG or HTML is unclear.

**Fonts in the PNGs.** The PNGs were rendered without internet access, so they use stand-in fonts. The real fonts are **Playfair Display** (headings) and **Jost** (everything else), as in `docs/design/tokens.json`. Compare layout, text, colours, spacing and states with the PNGs; compare typography with the tokens and the HTML files (which load the real fonts).

**Screen numbers.** Every state in the "every state" sheets has a number (`#1` to `#474`) printed on it. These numbers are used in the plan, in code comments (`// #307 New request`) and in verification reports. For each group the web states come first, then the same states at 390 px (mobile) in the same order.

**Live boards and state sheets.** A live board (for example `Login`) shows one screen at full size in its default state. The matching state sheet (for example `M1States`) shows every state of that screen at web and mobile size. Use the sheet for states and the live board for detail.

**Phase 1 (7th semester)** builds Modules 1, 2, 7, 8 and 9 plus the browse and outfit pages (assumption A2). Rows marked **8th** are not built now. Rows marked **Part** are built without the 8th-semester elements listed in `docs/PHASE-1-PLAN.md` (AI, maps, distances, filters).

**Sample content.** Names, prices, dates and counts in the designs are placeholders. Build the layout and copy; fill data from the API. Grey boxes labelled "Model photo ..." mark where uploaded outfit photos appear: never add stock or sample photos to the frontend; show the designed placeholder frame when no photo exists.

## Boards

| Board (png/html/source) | What it shows | Screens | Phase 1 | Feature |
| --- | --- | --- | --- | --- |
| `Main` | Overview: sitemap, screen index, status flows | none | Reference | All |
| `Nav` | Top navigation (guest and signed in) | component | Part (no AI Studio link) | F1 |
| `Foot` | Footer | component | Part (no "Near me", "AI Studio" links) | F1 |
| `Side` | Dashboard sidebar (provider and admin) | component | Yes | F1, F17, F18 |
| `Toasts` | All toast notifications | #379 to #430 | Part (see below) | All |
| `Modals` | All popups and dialogs | #431 to #460 | Part (see below) | All |
| `States` | System pages and inline states | #461 to #474 | Yes | F1, F3, F23 |
| `SysPage` | One system page, live | #461 to #467 | Yes | F23 |
| `Landing` | Public landing, runway hero | #75, #76 | Part | F1 |
| `HowItWorks` | Help centre: how it works, FAQ, contact, terms, privacy | #79 to #85 | Part (contact form: D19) | F1 |
| `BecomeProvider` | Become a provider | #93, #94 | Yes | F1 |
| `PubStates` | Public site, every state | #75 to #96 | Part | F1 |
| `Login` | Log in (all roles) | #1 to #8 | Yes (#5: D4) | F3 |
| `Register` | Register with role selection | #17 to #24 | Yes (#24: D3) | F2 |
| `ForgotReset` | Forgot, reset and change password | #33 to #40 | Yes (#33 to #38: D3) | F4 |
| `Onboarding` | Location, preferences, measurements | #49 to #53 | Part (no radius, counts, match buttons) | F5 |
| `Profile` | Profile and settings | #59 to #66 | Yes (devices, delete account: D4) | F5, F4 |
| `M1States` | Module 1, every state | #1 to #74 | Yes | F2 to F5 |
| `Home` | Customer home after login | #97 to #99 | Part | F9 |
| `Browse` | Search results and filters | #103 to #108 | Part (no filters, sort, distance) | F9 |
| `MapView` | Nearby on map | #115 to #119 | **8th** | none |
| `Product` | Outfit detail | #125 to #131 | Part (no try-on, AI chips, colour match) | F9, F16 |
| `M3States` | Module 3, every state | #97 to #138 | Part (#107, #113, #115 to #124 are 8th) | F9 |
| `StyleMatch` | M5 style match | #139 to #143 | **8th** | none |
| `Undertone` | M6 skin undertone | #149 to #156 | **8th** | none |
| `TryOn` | M10 virtual try-on studio | #165 to #170 | **8th** | none |
| `AISheet` | AI studio, every state | #139 to #176 | **8th** | none |
| `BookingRequest` | Request a rental | #177 to #181 | Part (no map in #178) | F10 |
| `Checkout` | Payment and security deposit (sandbox) | #187 to #192 | Yes (wallet: D1) | F11 |
| `MyRentals` | My rentals and rental history | #199 to #203 | Yes | F12 |
| `RentalDetail` | Rental detail by status | #209 to #218 | Yes | F12, F13, F14 |
| `M7States` | Module 7, every state | #177 to #228 | Yes | F10 to F14 |
| `Notifications` | Notification centre and bell dropdown | #229 to #234 | Yes | F15 |
| `WriteReview` | Rate and review a completed rental | #241 to #246 | Yes | F16 |
| `ProviderPublic` | Provider profile: outfits, reviews, details | #253 to #256 | Yes | F16 |
| `M8States` | Module 8, every state | #229 to #260 | Yes | F15, F16 |
| `ProvDash` | Provider dashboard | #261 to #263 | Part (no AI hint) | F17 |
| `ProvListings` | My listings (all statuses) | #267 to #271 | Yes | F7 |
| `AddListing` | Add or edit listing with AI attribute detection | #277 to #287 | Part (#279 to #281 are 8th) | F6 |
| `Availability` | Availability calendar | #299 to #302 | Yes (rental rules: D5) | F8 |
| `ProvRequests` | Requests, handover and returns | #307 to #312 | Yes | F10, F13, F14 |
| `ProvSheet` | Provider, every state | #261 to #318 | Part (#279 to #281, #290 to #292 are 8th) | F6 to F8, F10, F13, F14, F17 |
| `AdminDash` | Admin dashboard and activity | #319 to #321 | Yes (activity: D14) | F18 |
| `AdminUsers` | Users and roles | #325 to #329 | Yes | F19 |
| `AdminListings` | Listing moderation | #335 to #339 | Yes (reports: D13) | F20 |
| `AdminBookings` | Booking monitor | #345 to #348 | Yes | F21 |
| `AdminDisputes` | Disputes | #353 to #355 | Yes | F14 |
| `DisputeDetail` | Dispute review and resolution | #359 to #362 | Yes | F14 |
| `AdminReports` | Reports | #367 to #372 | Yes | F22 |
| `AdminSheet` | Admin, every state | #319 to #378 | Yes | F14, F18 to F22 |

## Every numbered state

Web numbers first, then mobile. All are Phase 1 unless marked.

| Group | Web | Mobile | States (web order) | Feature |
| --- | --- | --- | --- | --- |
| Log in | #1 to #8 | #9 to #16 | default, logging in, empty fields, wrong password, locked (D4), suspended, session expired, logged out | F3 |
| Register | #17 to #24 | #25 to #32 | choose role, customer form, provider form, validation errors, email already used, weak password, creating account, verify email (D3) | F2 |
| Password | #33 to #40 | #41 to #48 | forgot (D3), link sent (D3), new password (D3), mismatch or weak (D3), link expired (D3), password changed (D3), change while logged in, wrong current password | F4 |
| Onboarding | #49 to #53 | #54 to #58 | location, location blocked, preferences, measurements with error, all set | F5 |
| Profile | #59 to #66 | #67 to #74 | personal info, location, preferences, measurements, security, provider boutique, saved, save error | F5 |
| Landing | #75, #76 | #77, #78 | guest, signed-in customer | F1 |
| Help centre | #79 to #85 | #86 to #92 | how it works, FAQ, contact form (D19), message sent (D19), send failed (D19), terms, privacy | F1 |
| Become a provider | #93, #94 | #95, #96 | individual, boutique | F1 |
| Customer home | #97 to #99 | #100 to #102 | with rentals, new user, loading | F9 |
| Browse | #103 to #108 | #109 to #114 | results, loading, no results, search failed, filters open (**8th**), guest browsing | F9 |
| Nearby map | #115 to #119 | #120 to #124 | **8th** | none |
| Outfit detail | #125 to #131 | #132 to #138 | default, dates chosen, booked dates, guest, reviews with photos, no reviews yet, listing removed | F9, F16 |
| Style match | #139 to #143 | #144 to #148 | **8th** | none |
| Skin undertone | #149 to #156 | #157 to #164 | **8th** | none |
| Virtual try-on | #165 to #170 | #171 to #176 | **8th** | none |
| Request a rental | #177 to #181 | #182 to #186 | pickup request, delivery (no map), dates overlap, checking availability, request sent | F10 |
| Payment and deposit | #187 to #192 | #193 to #198 | card payment, mobile wallet (D1), processing, payment failed, payment window expired (D10), booking confirmed | F11 |
| My rentals | #199 to #203 | #204 to #208 | active and upcoming, requests, history, cancelled and rejected, no rentals | F12 |
| Rental detail | #209 to #218 | #219 to #228 | pending approval, accepted pay now, confirmed with handover photos, active, returned being checked, completed deposit back, damage reported, dispute resolved, rejected, cancelled | F12, F13, F14 |
| Notifications | #229 to #234 | #235 to #240 | all, unread, reminders, provider view, all caught up, bell dropdown | F15 |
| Rate and review | #241 to #246 | #247 to #252 | review form, validation errors, photo uploading, photo too large, review posted, not completed yet | F16 |
| Provider profile | #253 to #256 | #257 to #260 | outfits, ratings and reviews, provider details, new provider | F16 |
| Provider dashboard | #261 to #263 | #264 to #266 | overview, new provider, loading | F17 |
| My listings | #267 to #271 | #272 to #276 | all, drafts, flagged, no listings, removed with undo | F7 |
| Add or edit listing | #277 to #287 | #288 to #298 | add photos, photos ready, AI analysing (**8th**), detection failed (**8th**), AI attributes to confirm (**8th**), details, price deposit handover, missing fields, preview, published, edit existing | F6 |
| Availability | #299 to #302 | #303 to #306 | month view, blocking dates, booked-date conflict, saved | F8 |
| Provider requests and returns | #307 to #312 | #313 to #318 | new request, handover photos, rental out, check return, report damage, no requests | F10, F13, F14 |
| Admin dashboard | #319 to #321 | #322 to #324 | overview, loading, stats failed | F18 |
| Users and roles | #325 to #329 | #330 to #334 | user list, user detail, change role, suspended, no search results | F19 |
| Listing moderation | #335 to #339 | #340 to #344 | reported queue, all listings, report dismissed, listing removed, no reports | F20 |
| Booking monitor | #345 to #348 | #349 to #352 | all bookings, booking detail, overdue returns, no overdue | F21 |
| Disputes | #353 to #355 | #356 to #358 | open, resolved, no reported issues | F14 |
| Dispute review | #359 to #362 | #363 to #366 | awaiting customer, deciding split, more info requested, resolved | F14 |
| Reports | #367 to #372 | #373 to #378 | users, listings, bookings, activity log, generating, no data | F22 |
| System pages | #461 to #467 | #468 to #474 | 404, 500, offline, maintenance, 403 access denied, unsupported browser, app loading | F1, F3, F23 |

## Toasts (`Toasts` board, #379 to #430)

| Numbers | Area | Phase 1 |
| --- | --- | --- |
| #379 to #386 | Accounts (M1) | Yes (#380 only with D3) |
| #387 to #395 | Listings (M2) and AI detection (M4) | Yes, except #391 and #392 (**8th**) |
| #396 to #403 | Search and AI styling (M3, M5, M6, M10) | **8th** |
| #404 to #415 | Booking, payment, handover (M7) | Yes |
| #416 to #419 | Reviews and notifications (M8) | Yes |
| #420 to #426 | Admin (M9) | Yes |
| #427 to #430 | System | Yes |

## Dialogs (`Modals` board, #431 to #460)

| Numbers | Area | Phase 1 |
| --- | --- | --- |
| #431 to #437 | Accounts and privacy: log out, session expired, location permission, login gate, delete account (D4), delete measurements, unsaved changes | Yes |
| #438 to #441 | AI features: consents, preview info, size guide with measurements | **8th** |
| #442 to #449 | Booking and handover (customer): cancel request, cancel booking, leave payment, confirm handover, report damage, respond to damage claim (D12), report listing (D13), photo viewer | Yes |
| #450 to #455 | Provider: accept, reject, remove listing, mark handed over, release deposit, block dates | Yes |
| #456 to #460 | Admin: change role, suspend, remove listing, resolve dispute, cancel and refund | Yes |

## Notes

- The source boards had a code error in 7 boards (`AdminDash`, `AdminListings`, `DisputeDetail`, `Modals`, `Notifications`, `SysPage`, `Toasts`): a straight apostrophe inside text ("You're", "Couldn't") broke their script. In this kit's `source/` copies those apostrophes are the typographic ’, which is also what the screens show. The PNG and HTML exports were made from the fixed copies.
- The `Main` board's badge says "Next.js + Tailwind". The stack decision is in `docs/DECISIONS.md`.
- Items in the designs that need data the ERD does not have are listed in `docs/DECISIONS.md` (D3 to D15). Build them only as the decision says.
