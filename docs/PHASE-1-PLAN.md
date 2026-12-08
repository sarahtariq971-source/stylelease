# StyleLease Phase 1 plan (7th semester)

Phase 1 is Modules 1, 2, 7, 8 and 9 of the proposal: accounts and profiles, clothing listings, the whole rental (request, payment, handover, return, damage and disputes), reviews and notifications, and the admin portal. It must run end to end with the final UI before the 7th-semester evaluation. There is **no AI** in Phase 1.

**How to use this plan.** Work feature by feature in the build order below. Before a feature, read its section, its screens (`docs/SCREENS.md`), its SRDS figures (`docs/reference/diagrams/README.md`) and any open decision it depends on (`docs/DECISIONS.md`). A feature is **Done** only when every acceptance criterion is ticked and Claude Code has checked everything in its **Claude Code verifies** line.

**How Claude Code verifies.** For every feature it opens each screen and flow with Playwright, takes screenshots and compares them with the PNGs in `docs/design/screens/png/` (layout, text, colours, spacing, states, at 1280 px and 390 px wide). It also calls the backend endpoints, including the not-signed-in (401) and access-denied (403) cases. It fixes and rechecks anything that fails or does not match, then reports honestly. The user does not test in the browser. All testing files stay in a temporary folder outside the repository and are never committed (`docs/CONVENTIONS.md`, section 3). Tick boxes here as you go and record progress in `PROGRESS.md`.

**Screen numbers.** `#n` is the number printed on each design state (index: `docs/SCREENS.md`). Every web state `#n` has a mobile version; the mobile numbers are listed in `docs/SCREENS.md`. Build both: the app is responsive, and the mobile boards show the 390 px layout.

**8th-semester parts inside Phase 1 boards.** Some Phase 1 boards also show AI or Module 3 features. Leave these out of the built screen and close the gap so the layout still looks finished (do not leave an empty box): AI Studio and Style match links, match percentages, "Your colours" and undertone notes, "Detected by AI" chips, "Try it on me", the AI attribute step of the listing wizard, distances in km, maps, "Near me", "Within 5 km", the search radius, filters and "Sort: Nearest first". Each feature below names the parts to leave out.

## Scope

| In Phase 1 | SRDS reference |
| --- | --- |
| Register with role, log in, log out, role-based access | FR-001 to FR-004, FR-010, UC-01, figures 5.5.1, 5.5.2 |
| Profile, location, preferences, measurements, password | FR-005 to FR-009 |
| Provider listings: add, upload images, details, price, availability, edit, remove, ownership | FR-011 to FR-018, UC-02, figure 5.5.3 |
| Browse and outfit detail (to reach an outfit; assumption A2) | FR-024 (part of Module 3) |
| Rental request, availability check, provider accept or reject | FR-041 to FR-044, UC-07 |
| Online payment and refundable deposit (sandbox) | FR-045, FR-046, figure 5.5.8 |
| Pickup or delivery, status tracking, before and after photos | FR-047 to FR-049 |
| Damage reports and admin dispute handling | FR-050, FR-051, FR-064, UC-09, figure 5.5.10 |
| Ratings, reviews with a photo, ratings display | FR-052 to FR-055, UC-08, figure 5.5.9 |
| In-app notifications, reminders, rental history | FR-056 to FR-058 |
| Admin: users and roles, booking monitor, activity, listing moderation, reports | FR-059 to FR-065, UC-09 |
| Booking and listing states | Figure 5.6 |
| Security and performance | SRDS 4.1, 4.2, 4.3 |

Not in Phase 1: see `CLAUDE.md` section 8.

## Data model

Use the ERD (figure 5.4) with snake_case names. Apart from the ERD's entities, there are no extra tables, and the only extra columns are the ones the team approves in `docs/DECISIONS.md` (D3, D5 to D14). Foreign keys represent the ERD's relationships. Derived attributes (`/avgRating`, `/totalAmount`) are calculated, not stored.

| Table | Columns (ERD attributes) | Relationships and notes |
| --- | --- | --- |
| `app_user` | user_id, name, email (unique), password_hash, role, phone (unique), location, account_status, plus city, profile_photo, provider_type, boutique_name, about, pickup_address, handover_options, latitude, longitude (approved 4 Dec 2026) | ERD `User`. `user` is a keyword in MySQL, so the table is `app_user`. Role and status values: `docs/DECISIONS.md`. |
| `email_otp` | otp_id, user_id, purpose, code_hash, expires_at, attempts, send_count, last_sent_at, used_at | New entity approved 4 Dec 2026: email verification codes and password reset links, stored hashed. |
| `body_measurement` | user_id, measurement_no, height, bust, waist, hips, preferred_style | Weak entity, key `(user_id, measurement_no)`. User provides 0..* (figure 5.3). Preferences stored in `preferred_style` (D7). |
| `notification` | notification_id, user_id, type, message, sent_date, is_read | User receives 0..*. In-app only. |
| `clothing_listing` | listing_id, provider_id, category, size, color, occasion, rental_price, security_deposit | Provider lists 0..*. `avg_rating` is derived. Name, description, status and other fields only through D5. |
| `listing_image` | listing_id, image_no, image_path, upload_date | Weak entity; a listing has 1..*. |
| `availability` | listing_id, slot_no, start_date, end_date, is_available | Weak entity; a listing defines 1..*. `is_available = false` is a date range the provider blocked (#300). |
| `booking` | booking_id, customer_id, listing_id, start_date, end_date, handover_option, booking_status | Customer makes 0..*; listing booked in 0..*. `total_amount` is derived. |
| `payment` | payment_id, booking_id (unique), rental_amount, deposit_amount, deposit_status, payment_method, payment_date | Booking requires exactly one payment (composition). Status details: D11. |
| `condition_photo` | booking_id, photo_no, photo_type, image_path, upload_date | Weak entity; booking verified by 0..*. `photo_type` = `BEFORE` or `AFTER`. |
| `review` | review_id, booking_id (unique), rating, comment, review_image, review_date | Booking rated in 0..1. Only after the rental is completed (UC-08). |
| `damage_report` | damage_id, booking_id, reported_by, description, status, resolution, resolved_by | Booking raises 0..*; user files 0..*; `resolved_by` is an administrator. |
| `report` | report_id, admin_id, report_type, date_range, generated_date | Administrator generates 0..*. |

Created in the 8th semester, not now: `clothing_attribute`, `recommendation`, `skin_analysis`, `virtual_try_on`.

Availability rule (FR-021, FR-043, NFR 4.3 "prevent duplicate rental bookings"): a listing is available for a date range when no blocked availability slot overlaps it and no booking in `PENDING_APPROVAL`, `ACCEPTED`, `PAYMENT_PENDING`, `CONFIRMED` or `RENTAL_ACTIVE` overlaps it. The check runs again inside the same database transaction that saves a booking or accepts it, so two customers cannot get the same dates.

Totals: `total_amount` = rent for the chosen period + security deposit (+ delivery fee if D5 adds it). Rent for a period depends on D5 (one price, or 3, 5 and 7-day prices).

## API

REST over HTTPS, JSON, under `/api`. Every protected route checks the token, the account status, the role and ownership on the server (FR-004, FR-018, SRDS 4.2 items 1, 3, 9, 10, 11, 13).

| Area | Endpoints | Who |
| --- | --- | --- |
| Auth | `POST /auth/register`, `/auth/login`, `/auth/logout`, `/auth/refresh`; `/auth/verify-email`, `/auth/forgot-password`, `/auth/reset-password` (D3) | Public |
| Me | `GET /users/me`, `PATCH /users/me`, `POST /users/me/password`, `GET/PUT /users/me/preferences`, `GET/PUT /users/me/measurements`, `PUT /users/me/location` | Signed in |
| Listings (provider) | `POST /listings`, `GET /provider/listings?status=`, `GET /listings/{id}`, `PATCH /listings/{id}`, `POST /listings/{id}/publish`, `DELETE /listings/{id}` (sets `REMOVED`), `POST /listings/{id}/images`, `DELETE /listings/{id}/images/{no}`, `GET/PUT /listings/{id}/availability` | Provider (own listings only) |
| Browse | `GET /listings?search=&page=` (active only), `GET /listings/{id}` (public view), `GET /providers/{id}` (storefront) | Public |
| Bookings (customer) | `POST /bookings` (request), `GET /bookings/mine?tab=`, `GET /bookings/{id}`, `POST /bookings/{id}/cancel` | Customer (own bookings) |
| Bookings (provider) | `GET /provider/bookings?tab=`, `POST /bookings/{id}/accept`, `POST /bookings/{id}/reject`, `POST /bookings/{id}/handover`, `POST /bookings/{id}/return-check` | Provider (own listings' bookings) |
| Payments | `POST /bookings/{id}/payment` (starts sandbox payment), `POST /payments/webhook` (gateway callback, D1) | Customer, gateway |
| Condition photos | `POST /bookings/{id}/photos` (`BEFORE` or `AFTER`), `GET /bookings/{id}/photos` | Customer or provider of that booking |
| Damage and disputes | `POST /bookings/{id}/damage-reports`, `GET /admin/disputes?status=`, `GET /admin/disputes/{id}`, `POST /admin/disputes/{id}/resolve` | Booking parties; Administrator |
| Reviews | `POST /bookings/{id}/review` (multipart, one photo), `GET /listings/{id}/reviews`, `GET /providers/{id}/reviews` | Customer of a completed booking; public read |
| Notifications | `GET /notifications?filter=`, `POST /notifications/{id}/read`, `POST /notifications/read-all`, `GET /notifications/unread-count` | Signed in |
| Provider dashboard | `GET /provider/dashboard` | Provider |
| Admin | `GET /admin/dashboard`, `GET /admin/users?search=&role=&status=`, `GET /admin/users/{id}`, `POST /admin/users/{id}/role`, `POST /admin/users/{id}/suspend`, `POST /admin/users/{id}/reactivate`, `GET /admin/listings?tab=`, `POST /admin/listings/{id}/approve`, `POST /admin/listings/{id}/remove`, `GET /admin/bookings?status=`, `GET /admin/bookings/{id}`, `POST /admin/bookings/{id}/cancel`, `GET /admin/activity`, `POST /admin/reports`, `GET /admin/reports/{id}/export.csv` | Administrator |
| Listing reports | `POST /listings/{id}/reports` (D13) | Customer |
| Health | `GET /health` | Public |

Errors use one shape: `{ "detail": "message shown to the user", "code": "MACHINE_CODE" }` with the right HTTP status (400, 401, 403, 404, 409 for conflicts such as taken dates, 422 for validation).

## Build order

Suggested owners follow the proposal split (D20): Khadija has Modules 1, 3 and 8; Sara has Modules 2, 7 and 9.

| Step | Features | Suggested owner |
| --- | --- | --- |
| 1 | F0 setup, F1 app shell and public pages | Both |
| 2 | F2, F3, F4, F5 accounts and profile | Khadija |
| 3 | F6, F7, F8 provider listings | Sara |
| 4 | F9 customer home, browse and outfit detail | Khadija |
| 5 | F10, F11 request, accept, payment | Sara |
| 6 | F15 notifications (needed by every later step) | Khadija |
| 7 | F12, F13 rentals, handover and return | Sara |
| 8 | F16 reviews and provider profile | Khadija |
| 9 | F14 damage and disputes, F17 provider dashboard | Sara |
| 10 | F18 to F22 admin | Sara |
| 11 | F23 global states, hardening and demo | Both |

---

## F0 Project setup and tooling
Needs: the MySQL connection settings and the first administrator's details in `.env`; the user's confirmation of assumptions A1 to A4 (`docs/DECISIONS.md`).
- [ ] Repository layout from `docs/CONVENTIONS.md`; `README.md` with install and run commands for Windows (PowerShell) and macOS/Linux.
- [x] `backend/`: FastAPI app with `GET /api/health`, settings loaded from `.env`, CORS limited to the frontend origin, one error shape.
- [ ] MySQL connected through SQLAlchemy; Alembic set up; the first migration creates the Phase 1 tables in "Data model" (only ERD columns plus any column already approved in `docs/DECISIONS.md`).
- [ ] `backend/app/scripts/seed_admin.py` creates the first administrator from `.env` (never through sign-up), and is safe to run twice.
- [ ] `frontend/`: Next.js (App Router) with TypeScript and Tailwind CSS; tokens from `docs/design/tokens.css` in the Tailwind theme; `docs/design/stylelease-screens.css` copied to `frontend/src/styles/stylelease.css` and loaded globally; Playfair Display and Jost through `next/font/google`; `lucide-react` icons.
- [ ] `.env.example` files for backend and frontend with every variable and no real secret.
- [ ] No test files, test scripts, test dependencies or test runner setup; no Docker.

**Claude Code verifies:** follows `README.md` in a clean copy outside the repository; calls `GET /api/health`; lists the tables in MySQL and checks their columns against figure 5.4; runs the seed twice and finds one administrator; opens the frontend with Playwright and checks that a page using the design classes shows the right colours and fonts.

## F1 App shell, public pages and design base
Screens: Nav, Foot, Side (component boards), #75 to #78 (landing), #79, #80, #84, #85 and #86, #87, #91, #92 (help, FAQ, terms, privacy), #93 to #96 (become a provider), #467 and #474 (app loading). Depends on: D19.
- [ ] Shared components built from the boards: top navigation (guest and signed-in), footer, provider sidebar, admin sidebar, buttons, inputs, badges, cards, dialogs, toasts, ornaments (ajrak band, gota lace, festive stripe, floral divider).
- [ ] Landing page #75 (guest) and #76 (signed-in customer), without the hyperlocal map section and the AI Studio section (8th). The hero shows outfits from the database once listings exist; until then it shows the designed empty placeholder frames, never stock photos.
- [ ] How it works, FAQ, terms and privacy pages (static text from the boards). Contact form: D19.
- [ ] Become a provider page #93, #94, linking to registration with the provider role.
- [ ] Navigation links to 8th-semester pages (AI Studio, Near me) are not shown.
- [ ] Toast system with auto-hide after 5 seconds, errors staying until closed, top-right on web and top-centre on mobile (Toasts board).

**Claude Code verifies** with Playwright: opens each page at 1280 px and 390 px and compares with its PNG; checks keyboard focus rings, that dialogs close with Escape and that no link leads to an 8th-semester page.

## F2 Registration with role
FR-001, FR-002, FR-010, UC-01 steps 1 to 5, figure 5.5.1. Screens: #17 to #32; toasts #379, #380. Depends on: D3 (verify email step), D6 (provider type, boutique name, city), D9.
- [x] Step 1 role choice (#17): Customer or Clothing provider; no administrator option.
- [x] Step 2 forms (#18 customer, #19 provider) with the designed validation (#20): full name, valid email, Pakistani mobile number (11 digits starting with 03), password with at least 8 characters and a number, matching confirmation, terms accepted.
- [x] Existing email shows #21; weak password #22; sending state #23.
- [x] Password stored with bcrypt only (FR-010); never logged or returned.
- [x] Step 3 verify email (#24, adapted to a six-digit code with countdown and resend; success in the #38 card style). The account is `PENDING_VERIFICATION` until the code is verified, then `ACTIVE`.

**Claude Code verifies:**
- **API:** valid customer and provider registration; every validation rule; duplicate email (409); a request that sends `role = ADMINISTRATOR` is refused; the stored password is a bcrypt hash.
- **Playwright:** registers a customer and a provider; checks each error state; compares #17 to #24 and their mobile versions with the PNGs.

## F3 Log in, log out, sessions and role-based access
FR-003, FR-004, UC-01 steps 6 and 7, figure 5.5.2, figure 5.6 (System Entry / Login & Role Detection), figure 5.7 (top), SRDS 4.2 items 1, 3, 11, 13. Screens: #1 to #16, #465 and #472 (access denied); dialogs #431, #432, #434; toasts #383, #384, #386. Depends on: D4.
- [x] One login for all roles (#1); loading state (#2); empty fields (#3); wrong email or password gives one neutral message (#4).
- [x] Role detection after login: Customer → customer home (F9), Clothing provider → provider dashboard (F17), Administrator → admin dashboard (F18).
- [x] Suspended account refused with #6. Lock after failed attempts (#5) and "Keep me logged in" only as D4 decides.
- [x] Log out asks first (#431), ends the session and shows #8.
- [x] After 30 minutes without activity the user is logged out (#7, #432), with toast #384 two minutes before.
- [x] Protected pages: a signed-out visitor goes to login and comes back afterwards; a signed-in user opening another role's page sees #465 and the API returns 403.
- [x] A suspended user's existing session stops working on the next request.
- [ ] The login gate dialog (#434) appears when a guest tries a signed-in action (request rental).

**Claude Code verifies:**
- **API:** login per role; wrong password; suspended account; token refresh and expiry; 401 without a token; 403 for each wrong-role route group (`/provider/*`, `/admin/*`, customer booking routes).
- **Playwright:** logs in as each role and lands on the right dashboard; logs out; checks each error state; opens an admin URL as a customer (#465); checks the idle warning and timeout; compares every state with its PNG.

## F4 Password change and recovery
FR-009. Screens: #39, #40, #47, #48 (change password while logged in); #33 to #38 and #41 to #46 (forgot and reset) only if D3 chooses email; toast #382.
- [x] Change password in Profile > Security: checks the current password (#40) and the password rules; success toast #382.
- [x] Forgot password always shows the neutral "link sent" message (#34) whether or not the email exists.
- [x] Reset link is single-use and expires; expired link shows #37; mismatch or weak password #36; success #38.

**Claude Code verifies:**
- **API:** wrong current password; weak new password; success then login with the new password; for D3 option A: unknown email gives the same response, expired and reused links are refused (the email sender is replaced by a temporary stand-in outside the repository).
- **Playwright:** each state against its PNG.

## F5 Onboarding and profile
FR-005 to FR-008. Screens: #49 to #58 (onboarding), #59 to #74 (profile and settings); dialogs #433, #436, #437; toasts #381, #385. Depends on: D2 (profile photo), D4 (devices, delete account), D6, D7, D8.
- [x] Customer onboarding after first login: location (#49) with "Use my current location" (browser permission dialog #433, blocked state #50) or a typed area found with Nominatim; preferences (#51); measurements, optional, with range checks (#52); all set (#53, without the match and colour buttons, which are 8th). "Skip for now" works on every step.
- [x] Leave out the search radius control and the "outfits near you" counts until the 8th semester.
- [x] Profile tabs: personal information (#59; email cannot be changed), location (#60), preferences (#61), measurements (#62, with delete measurements #436), security (#63, change password from F4), provider boutique details (#64, providers only). Saved (#65) and save error (#66).
- [x] Unsaved changes dialog (#437) when leaving a changed form.
- [x] A user can only read and change their own profile.

**Claude Code verifies:**
- **API:** each field's validation; measurements out of range; a user cannot change their email or role; another user's data is never returned.
- **Playwright:** completes onboarding with a typed area, skips steps, edits every profile tab, checks #65, #66 and #437, and compares every state with its PNG.

## F6 Add and edit a listing
FR-011 to FR-014, FR-016, UC-02, figure 5.5.3, figure 5.6 (Listing Draft → Active Listing). Screens: #277, #278, #282 to #287 and mobile #288, #289, #293 to #298; toasts #387 to #389, #393. Not built: the AI attributes step #279 to #281 and #290 to #292 (Module 4, 8th): the wizard goes Photos → Details → Price & dates → Review. Depends on: D2, D5, D21.
- [x] Photos step: 3 to 8 photos, JPG or PNG, 8 MB each; the server checks the real file type, size and that the image opens; error toast #393.
- [x] Details step (#282): category, size, occasion(s), plus the fields approved in D5. FR-013 also needs **colour**, but #282 has no colour field because in the design the AI step (#281) fills it. Decided 6 Dec 2026: a Colour dropdown on the Details step.
- [x] Price, deposit and handover step (#283): rental price and security deposit as positive whole rupees; handover options as approved in D5.
- [x] Missing fields (#284) list exactly what blocks publishing (UC-02 alternative flow, figure 5.5.3 "Missing Information").
- [x] Save draft at any step (`DRAFT`); preview (#285); publish makes it `ACTIVE` (#286, toast #387).
- [x] Edit existing (#287): changes apply to new requests only; a notice shows when the outfit has a confirmed booking.
- [x] Only clothing providers can create listings, and only for themselves (FR-018).

**Claude Code verifies** (images generated in a temporary folder outside the repository, deleted afterwards):
- **API:** create, save draft, publish, edit; missing fields; each image rule; a customer gets 403; a provider editing another provider's listing gets 403.
- **Playwright:** creates a listing through every step, triggers #284, publishes, edits it, and compares each state with its PNG (without the AI step).

## F7 My listings, remove and ownership
FR-016 to FR-018, SRDS 4.2 item 10, figure 5.6 (Provider removes → Removed). Screens: #267 to #276; dialog #452; toasts #390, #394.
- [x] Tabs All, Active, Drafts, Flagged, Removed with counts (#267 to #269, #271); empty state #270.
- [x] Each row: outfit, status, size, price, deposit, next booking, rating (calculated); actions Edit, Dates, Remove.
- [x] Remove asks first (#452) and sets `REMOVED`; it is refused while the outfit has a booking in `ACCEPTED`, `PAYMENT_PENDING`, `CONFIRMED` or `RENTAL_ACTIVE` (toast #394); undo restores the previous status (#271).
- [x] A provider only ever sees and changes their own listings.

**Claude Code verifies:**
- **API:** list by status; remove and undo; remove refused with an active booking (409); another provider gets 403 or 404 for every listing route.
- **Playwright:** checks each tab, the empty state, remove with undo, and compares with the PNGs.

## F8 Availability calendar
FR-015. Screens: #299 to #306; dialog #455; toast #395. Depends on: D5 (rental rules).
- [x] Month view (#299) shows available, booked (from bookings) and blocked (from `availability` slots with `is_available = false`) days.
- [x] Block a date range (#300, dialog #455) creates a blocked slot; unblocking removes it.
- [x] Blocking dates that overlap a booking is refused (#301); saved state #302.
- [x] Rental rules panel only as approved in D5 (left out, decision 6 Dec 2026).

**Claude Code verifies:**
- **API:** block and unblock; overlap with a booking refused (409); another provider gets 403.
- **Playwright:** blocks and unblocks dates, triggers the conflict, compares with the PNGs.

## F9 Customer home, browse and outfit detail
FR-024 (Module 3, assumption A2), FR-055 (ratings shown). Screens: #97 to #102 (home), #103 to #106, #108 and #109 to #112, #114 (browse), #125 to #138 (outfit detail); dialog #449 (photo viewer).
- [x] Customer home (#97 with rentals, #98 new user, #99 loading): greeting, upcoming and pending rentals, shop by occasion (links to browse). Leave out "Your colours", "For you" match cards and "Near you this week" (8th). (Built 6 Dec 2026: #98 and #99; the rental cards of #97 wait for bookings, F10/F12.)
- [x] Browse: active outfits of active providers only, newest first, 12 per page, text search on outfit name; results (#103), loading (#104), no results (#105), failed (#106), guest browsing (#108). Leave out the filter panel and chips (#107), the sort menu and every distance.
- [x] Outfit detail: photos with viewer (#449), name, provider and rating, prices and deposit, size, availability calendar with booked dates (#127), chosen dates (#126), handover options, description, reviews (#129, #130), provider card, guest state (#128), removed listing (#131). Leave out "Try it on me", the colour match note, "Detected by AI" and "Similar outfits" ranking by AI (show other active outfits of the same category instead, or leave the section out; ask). (Built 6 Dec 2026: same category, DECISIONS 6 Dec 2026; reviews show #130 until F16.)
- [ ] "Choose dates to request" opens the request flow (F10); guests get the login gate (#434). (Moved to F10, DECISIONS 6 Dec 2026.)

**Claude Code verifies:**
- **API:** only `ACTIVE` listings of `ACTIVE` providers are listed; drafts, removed and flagged ones never appear; paging and search; booked dates appear in the calendar data.
- **Playwright:** browses as a guest and as a customer, searches, opens an outfit, checks the calendar and reviews, and compares each state with its PNG.

## F10 Rental request, accept and reject
FR-041 to FR-044, FR-047, UC-07 steps 1 to 5, figure 5.5.8 (first part), figure 5.6 (Rental Requested → Pending Approval → Accepted / Rejected / Cancelled), figure 5.7. Screens: #177, #179 to #181 and #182, #184 to #186 (request); #178 and #183 (delivery) without the map; #307, #312 and #313, #318 (provider requests); dialogs #442, #450, #451; toasts #404 to #407. Depends on: D9, D10, D17.
- [x] Customer picks rental and return dates and pickup or delivery (FR-042, FR-047); the server checks availability (#180) and refuses overlapping dates (#179, "Item unavailable").
- [x] Sending the request saves the booking as `PENDING_APPROVAL` (#181), notifies the provider (F15) and appears in the customer's requests. (Notification comes with F15; the provider sees a count on Requests.)
- [x] The customer can cancel a pending request (#442) → `CANCELLED`.
- [x] Provider sees new requests (#307) with customer, outfit, dates, handover, rent and deposit; accept (#450) → `ACCEPTED`; reject (#451) → `REJECTED`; empty state #312.
- [x] Accepting re-checks availability in the same transaction; two accepted bookings can never overlap.
- [ ] The customer is notified of acceptance or rejection (FR-056). (Waits for F15; the customer sees the outcome in My rentals.)

**Claude Code verifies:**
- **API:** request, overlap refused, cancel, accept, reject; accepting an overlapping request is refused; a customer cannot accept; a provider cannot act on another provider's booking; two parallel requests for the same dates leave at most one accepted.
- **Playwright:** customer requests dates, provider accepts one request and rejects another, customer sees both outcomes; compares each state with its PNG.

## F11 Payment and security deposit (sandbox)
FR-045, FR-046, UC-07 steps 6 to 8, figure 5.5.8 (`processPayment(rent, deposit)`, Payment Failed / Payment Success, `confirmBooking()`), figure 5.6 (Accepted → Payment Pending → Confirmed), SRDS 4.2 items 7, 12. Screens: #187 to #198; dialog #444; toasts #408 to #410. Depends on: D1, D9, D10, D11.
- [x] "Pay now" from an accepted booking moves it to `PAYMENT_PENDING` and opens the sandbox payment for rent plus deposit (#187 card, #188 wallet as D1 decides); processing #189.
- [x] Success: a `payment` row with rental and deposit amounts, method and date; deposit status `HELD`; booking `CONFIRMED` (#192); listing `BOOKED` for those dates (figure 5.6); notifications to both sides. (Notifications wait for F15.)
- [x] Failure keeps `PAYMENT_PENDING` and shows #190 (UC-07 alternative flow); payment window expiry #191 as D10 decides. (D10: no payment window, so #191 is left out.)
- [x] Card details never touch our server or database (SRDS 4.2 item 7); the gateway's callback is verified before a booking is confirmed.
- [x] Leaving the payment page asks first (#444).

**Claude Code verifies** (sandbox only; no real money):
- **API:** successful and failed sandbox payments; a forged or unsigned callback is refused; paying someone else's booking is refused; amounts always come from the server, never from the browser.
- **Playwright:** pays with a sandbox success card and a failure card; compares each state with its PNG.

## F12 My rentals, rental detail, cancel and history
FR-048, FR-058, figure 5.6. Screens: #199 to #208 (my rentals), #209 to #228 (rental detail by status); dialog #443; toast #411.
- [x] Tabs active and upcoming (#199), requests (#200), history (#201), cancelled and rejected (#202), empty (#203).
- [x] Rental detail shows the right panel for each status: pending approval (#209), accepted pay now (#210), confirmed with handover photos (#211), active (#212), returned being checked (#213), completed with deposit back (#214), damage reported (#215), dispute resolved (#216), rejected (#217), cancelled (#218).
- [x] Cancel a confirmed booking before handover (#443) → `CANCELLED`, sandbox refund of rent and deposit, dates released (figure 5.6 "Cancel before handover").
- [x] A customer sees only their own bookings (SRDS 4.2 item 9).

**Claude Code verifies:**
- **API:** each tab's filter; cancel allowed only before handover; another customer gets 403 or 404.
- **Playwright:** walks a booking through each status (using F10, F11, F13 and F14 as they become available) and compares each detail panel with its PNG.

## F13 Handover and return with condition photos
FR-047, FR-049, figure 5.6 (Confirmed → Rental Active → Returned → Completed), figure 5.7 (Receive item, upload before photos; return item, upload after photos; compare photos). Screens: #308 to #310 and #314 to #316 (provider), #211 to #214 and #221 to #224 (customer); dialogs #445, #453, #454; toasts #412 to #414. Depends on: D2, D9.
- [x] Before photos (at least 3) uploaded at handover by the provider (#308) and/or the customer (#211, dialog #445); stored as `condition_photo` with type `BEFORE`.
- [x] "Mark as handed over" (#453) → `RENTAL_ACTIVE` (#309, #212).
- [x] Return: after photos (`AFTER`), booking `RETURNED` (#213); provider compares before and after side by side (#310).
- [x] "All good, release deposit" (#454) → deposit `REFUNDED` through the sandbox, booking `COMPLETED` (#214), listing back to `ACTIVE` (figure 5.6 "Item returned"); notifications sent. (Notifications wait for F15.)
- [x] Only the booking's customer and provider can upload or view its photos (SRDS 4.2 items 8 and 15).

**Claude Code verifies** (images generated outside the repository):
- **API:** each step in order; steps out of order are refused (for example, returning before handover); fewer than 3 before photos refused; outsiders get 403.
- **Playwright:** runs a full rental from confirmed to completed as provider and customer; compares each state with its PNG.

## F14 Damage reports and disputes
FR-050, FR-051, FR-064, UC-09, figure 5.5.10 (`viewReportedIssues()`, `fetchReports()`, No Reported Issues, `resolveDispute(report, action)`, `updateRecords()`), figure 5.6 (Damage Reported → Dispute Under Review → Dispute Resolved → Completed). Screens: #311 and #317 (provider report), #215, #216 and #225, #226 (customer), #353 to #366 (admin disputes and review); dialogs #446, #447, #459; toasts #415, #424. Depends on: D11, D12.
- [x] Provider reports damage at return check (#311) and either side can report a problem during the rental (#446) → `damage_report` `REPORTED`, booking `DAMAGE_REPORTED`, deposit stays `HELD`.
- [x] The other side can respond (#447) as D12 decides.
- [x] Admin dispute list: open (#353), resolved (#354), empty "No reported issues" (#355, figure 5.5.10).
- [x] Admin review (#359 to #362): sees before and after photos, report and response; decides how the deposit is split (#360, dialog #459) → `damage_report.resolution`, `resolved_by`, status resolved; booking `DISPUTE_RESOLVED` then `COMPLETED` once the deposit is settled; both sides notified.

**Claude Code verifies:**
- **API:** report by provider and by customer; resolve by admin; a non-admin cannot resolve (403); a dispute cannot be resolved twice; deposit amounts add up to the deposit held.
- **Playwright:** reports damage, resolves it as admin, checks both sides see the result; compares each state with its PNG.

## F15 Notifications and reminders
FR-056, FR-057, UC-08 steps 1 and 2, figure 5.5.9 (`sendNotification(booking)`, Booking Update). Screens: #229 to #240; toasts #418, #419. Depends on: D16.
- [ ] Notifications are created for: new request (provider), accepted, rejected, payment success, booking confirmed, cancelled, handover, return reminders, return checked, deposit refunded, damage reported, dispute resolved, listing flagged or removed, account suspended. (All booking, payment, rental and damage events done 7 Dec 2026; "listing flagged or removed" and "account suspended" come with F20 and F19.)
- [x] Notification centre with All (#229), Unread (#230), Reminders (#231), provider view (#232), all caught up (#233); bell dropdown with unread count (#234); mark one or all as read (#419).
- [x] Rental reminder the day before handover and return reminder the day before the end date (FR-057), sent once each.
- [x] Users only see their own notifications.

**Claude Code verifies:**
- **API:** each event creates exactly one notification for the right user; read and read-all; reminders are created once (the scheduled job is run with a temporary stand-in clock outside the repository); another user's notification gives 404.
- **Playwright:** triggers events, checks the bell count and the centre's tabs, compares with the PNGs.

## F16 Reviews, ratings and provider profile
FR-052 to FR-055, UC-08 steps 3 to 6, figure 5.5.9 (`submitReview(rating, comment)`, `checkRentalStatus()`, Rental Not Completed, `saveReview()`), figure 5.6 (Completed → Review Submitted). Screens: #241 to #252 (review), #253 to #260 (provider profile), #129, #130 (outfit reviews); toasts #416, #417. Depends on: D2, D15.
- [x] Review form after a completed rental (#241): 1 to 5 stars (one rating, DECISIONS 7 Dec 2026), written review, optional photo (one, D15); validation (#242); photo upload and size error (#243, #244); posted (#245) → booking `REVIEW_SUBMITTED`.
- [x] Not completed yet (#246) and the API refuses reviews before `COMPLETED`; one review per booking.
- [x] Listing rating = average of its reviews; provider rating = average across their listings (FR-055); shown on browse cards, outfit detail and provider profile. (Also on My listings.)
- [x] Provider profile tabs: outfits (#253), ratings and reviews (#254), provider details (#255), new provider (#256).

**Claude Code verifies:**
- **API:** review before completion refused; second review refused; only the booking's customer can review; averages correct.
- **Playwright:** reviews a completed rental with a photo, checks it on the outfit and provider pages, compares with the PNGs.

## F17 Provider dashboard
FR-044, FR-048 (provider view), figure 5.6 (Clothing Provider Dashboard). Screens: #261 to #266.
- [x] Overview (#261): active listings, requests waiting, active rentals, rating; "Needs your action" list (requests to answer, handovers today, returns to check); this week; latest review; flagged listing notice.
- [x] New provider (#262) with the getting-started steps (the AI hint text is left out); loading (#263). Badge wording: DECISIONS 8 Dec 2026.
- [x] Numbers come from the API and match the database.

**Claude Code verifies:** the numbers against the database; empty and loading states; compares with the PNGs.

## F18 Admin dashboard and platform activity
FR-061, FR-062, UC-09 steps 1 and 2, figure 5.6 (Administrator Dashboard). Screens: #319 to #324. Depends on: D14.
- [ ] Platform overview: users by role, active listings, bookings in the period, items needing review; bookings per week chart; status counts; action queue (flagged listings, open disputes); recent platform activity (D14). Period selector.
- [ ] Loading (#320) and stats failed (#321) states.
- [ ] Administrators only (SRDS 4.2 item 11).

**Claude Code verifies:** counts against the database; non-admins get 403; compares with the PNGs.

## F19 Admin users and roles
FR-059, FR-060, figure 5.6 (Managing Users & Roles). Screens: #325 to #334; dialogs #456, #457; toasts #420, #421. Depends on: D18.
- [ ] User list with search and filters by role and status (#325); no results (#329).
- [ ] User detail (#326): profile, role, status, listings or rentals, reports.
- ~~Change role between Customer and Clothing provider (#327, #456)~~ left out by the team (DECISIONS 8 Dec 2026). Roles are shown and filtered only.
- [ ] Suspend with a reason (#328, #457): the user cannot log in, their sessions stop, their listings are hidden from customers, active rentals continue; reactivate restores access.
- [ ] An administrator cannot suspend themselves or another administrator.

**Claude Code verifies:**
- **API:** search and filters; role change; suspend and reactivate (a suspended user's token is refused); non-admins get 403.
- **Playwright:** suspends a signed-in provider in another browser session and checks they are logged out and their outfits disappear from browse; compares with the PNGs.

## F20 Listing reports and moderation
FR-063, figure 5.6 (Active Listing → Listing reported → Flagged → Admin approves → Active, or Admin removes → Removed). Screens: #335 to #344; dialogs #448 (customer report), #458; toasts #422, #423. Depends on: D13.
- [ ] Customers report a listing (#448) as D13 decides → listing `FLAGGED` and hidden from browse.
- [ ] Admin reported queue (#335), all listings (#336), no reports (#339).
- [ ] Dismiss the report → listing back to `ACTIVE` (#337, toast #422); remove → `REMOVED` with a note to the provider (#338, #458, toast #423); future bookings of a removed listing are cancelled and refunded.

**Claude Code verifies:**
- **API:** report, dismiss, remove; non-admins cannot moderate (403); flagged and removed listings never appear in browse.
- **Playwright:** reports a listing as a customer, moderates it as admin both ways; compares with the PNGs.

## F21 Admin booking monitor
FR-061. Screens: #345 to #352; dialog #460.
- [ ] All bookings with status filter (#345); booking detail with timeline, payment and photos (#346); overdue returns (#347, `RENTAL_ACTIVE` past the end date); none overdue (#348).
- [ ] Admin cancel and refund (#460) for bookings before handover.

**Claude Code verifies:** filters and overdue logic against the database; non-admins get 403; compares with the PNGs.

## F22 Admin reports
FR-065, ERD `Report`. Screens: #367 to #378; toast #425. Depends on: D14.
- [ ] Users, listings, bookings and activity reports (#367 to #370) for a chosen date range; generating (#371); no data (#372).
- [ ] Each generated report is saved in `report` (type, date range, generated date, admin) and can be exported as CSV (#425).

**Claude Code verifies:** report numbers against the database; CSV matches the screen; non-admins get 403; compares with the PNGs.

## F23 Global states, hardening and demo
SRDS 4.1, 4.2, 4.3. Screens: #461 to #474 (system pages), the States board (inline states), Modals #437, Toasts #426 to #430.
- [ ] 404, 500, offline, maintenance, access denied and unsupported browser pages as designed; app loading; error toast with Retry; offline banner.
- [ ] Every page works at 390 px as in the mobile boards (SRDS 4.3 usability).
- [ ] HTTPS in the deployed setup, secure headers, CORS limited to the frontend origin, request size limits on uploads, rate limit on login.
- [ ] Performance targets checked: pages under 3 s, login and booking under 5 s (SRDS 4.1).
- [ ] Demo seed script: one administrator, two providers (one individual, one boutique) with listings, three customers, bookings in each status, a dispute and reviews. Images are uploaded through the app and never committed.
- [ ] Claude Code has verified every feature again (F0 to F22); no file over about 250 lines; no test files in the repository.
- [ ] A written demo script that walks UC-01, UC-02, UC-07, UC-08 and UC-09 for the evaluation.
- [ ] Deployment target agreed with the user (ask) and a dry run done.

**Claude Code verifies:** repeats the checks for F0 to F22, including the access-denied cases and the PNG comparison; runs the demo script end to end with Playwright on the deployed build; checks HTTPS, headers and CORS; confirms nothing related to testing is in the repository.
