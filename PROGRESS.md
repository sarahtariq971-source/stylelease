# StyleLease progress log

Claude Code updates this file at the end of every prompt that changes code or docs. Anyone starting a new session pulls the repository and reads it first.

The team works one person at a time. This file is committed together with the code it describes, so after `git pull` the next person (and their Claude Code) continues exactly where the last one stopped.

- Newest entry goes **at the top** of the log.
- Keep each entry short and factual. Link files and summarise what was verified; do not paste code.
- The status table below is kept current (update it in the same edit).

## Current status

| # | Phase 1 feature (see docs/PHASE-1-PLAN.md) | Suggested owner | Status | Last touched |
| --- | --- | --- | --- | --- |
| F0 | Project setup and tooling | Both | In progress (Module 1 and 2 tables migrated; administrator account exists in Khadija's database) | 2026-12-06 |
| F1 | App shell, public pages and design base | Both | In progress (landing page, public nav, footer done; help pages and become-a-provider page not started) | 2026-12-05 |
| F2 | Registration with role | Khadija | In progress (built and checked; see open questions) | 2026-12-04 |
| F3 | Log in, log out, sessions and role-based access | Khadija | In progress (built and checked; see open questions) | 2026-12-04 |
| F4 | Password change and recovery | Khadija | In progress (built and checked; see open questions) | 2026-12-04 |
| F5 | Onboarding and profile | Khadija | In progress (built and checked; see open questions) | 2026-12-04 |
| F6 | Add and edit a listing | Sara (built by Khadija) | Done (re-checked 7 Dec 2026 after F9; committed and pushed) | 2026-12-07 |
| F7 | My listings, remove and ownership | Sara (built by Khadija) | Done (re-checked 7 Dec 2026 after F9; committed and pushed) | 2026-12-07 |
| F8 | Availability calendar | Sara (built by Khadija) | Done (re-checked 7 Dec 2026 after F9; committed and pushed) | 2026-12-07 |
| F9 | Customer home, browse and outfit detail | Khadija | Done (verified 6 Dec 2026; request button and #97 rental cards move to F10/F12; committed and pushed) | 2026-12-06 |
| F10 | Rental request, accept and reject | Sara (built by Khadija) | Done (verified 7 Dec 2026; notifications wait for F15; committed and pushed) | 2026-12-07 |
| F11 | Payment and security deposit (sandbox) | Sara (built by Khadija) | Done (verified 7 Dec 2026; notifications wait for F15; committed and pushed) | 2026-12-07 |
| F12 | My rentals, rental detail, cancel and history | Sara (built by Khadija) | Done (verified 7 Dec 2026; notifications wait for F15; committed and pushed) | 2026-12-07 |
| F13 | Handover and return with condition photos | Sara (built by Khadija) | Done (verified 7 Dec 2026; notifications wait for F15; committed and pushed) | 2026-12-07 |
| F14 | Damage reports and disputes | Sara (built by Khadija) | Done (verified 7 Dec 2026; notifications wait for F15; committed and pushed) | 2026-12-07 |
| F15 | Notifications and reminders | Khadija | Done (verified 7 Dec 2026; flagged-listing and suspension notices wait for F20/F19; not committed) | 2026-12-07 |
| F16 | Reviews, ratings and provider profile | Khadija | Done (verified 7 Dec 2026; not committed) | 2026-12-07 |
| F17 | Provider dashboard | Sara (built by Khadija) | Done (verified 8 Dec 2026; not committed) | 2026-12-08 |
| F18 | Admin dashboard and platform activity | Sara (built by Khadija) | Done (verified 8 Dec 2026; not committed) | 2026-12-08 |
| F19 | Admin users and roles | Sara (built by Khadija) | Done (verified 8 Dec 2026; not committed) | 2026-12-08 |
| F20 | Listing reports and moderation | Sara (built by Khadija) | Done (verified 8 Dec 2026; not committed) | 2026-12-08 |
| F21 | Admin booking monitor | Sara (built by Khadija) | Done (verified 8 Dec 2026; not committed) | 2026-12-08 |
| F22 | Admin reports | Sara (built by Khadija) | Done (verified 8 Dec 2026; not committed) | 2026-12-08 |
| F23 | Global states, hardening and demo | Both | Not started | |

Status values: Not started, In progress, Blocked (say on what), Done (all acceptance criteria met and verified by Claude Code).

## Open questions waiting for the team

List anything Claude Code asked that has not been answered yet. Remove it once the answer is in `docs/DECISIONS.md`.

- Khadija: confirm the choices Claude made where the documents give no values (all easy to change): measurement ranges (height 120 to 200 cm; bust 26 to 56, waist 20 to 50, hips 28 to 60 in); sizes XS to XL; budgets (under 3,000 / 3,000 to 8,000 / 8,000 to 15,000 / over 15,000 PKR).
- Khadija: confirm the copy changes that remove 8th-semester wording (AI studio, try-on, distances, "16 outfits within 5 km", undertone note) and two small changes: the reset page says "8 characters, with a number" (the board says "and a capital letter", which the agreed rule does not require), and Security shows "Changing it logs you out of other devices" instead of "Last changed 3 months ago" (the ERD has no date for that).
- Khadija: the OpenStreetMap map tiles show some place names in Urdu script (OSM's local names). CLAUDE.md says no Urdu text in the UI. Options: keep OSM tiles (they are map data, not our text), or switch to an English-label tile style (needs another tile provider; ask before choosing one).
- Khadija: F3 "Role detection" is done (customers → Home, providers → provider dashboard, administrators → admin dashboard). The login gate #434 waits for F10.
- Khadija: confirm the F9 copy changes: Home "Finish your profile" heading reads "Two minutes to a better fit" (the board's "Get better matches" promises 8th-semester matches); the measurements card says "Height, bust, waist and hips" (board: "Needed for try-on"); "Most rented this month" has the kicker "Popular on StyleLease" (board: "Popular in Wah Cantt", a location feature); Browse titles are "All outfits", "<Occasion> outfits" or "Results for …" (board: "… near Wah Cantt"); the search box takes the place of the sort menu.

## Log

### 2026-12-08 (PKT) · Khadija Rafique · F17 provider dashboard (not committed)

**Asked:** build the provider dashboard (Module 7, FR-044, FR-048).
**Decision (`docs/DECISIONS.md`, 8 Dec 2026):** the action badges show "Waiting N h" (request notification, D9), "Handover today" and "Returned · check now" instead of the board's deadline and time, which no document defines.
**Figures:** 5.6 "Clothing Provider Dashboard" as named in the plan (states are only read; no state or transition added). Accept and reject reuse the F10 endpoints unchanged. No schema change.
**Backend:** `provider_dashboard_service` (tiles: active and booked listings, requests waiting with the oldest wait, active rentals and returns due today, provider rating (FR-055); action list: requests oldest first, Confirmed bookings starting today, Returned bookings; this week Monday to Sunday with outfits out and returns due; latest review; flagged listings), `routes/provider_dashboard.py` (`GET /provider/dashboard`, providers only), `schemas/provider_dashboard.py`.
**Frontend:** `/provider/dashboard` (`features/bookings/dashboard/`: page, stat tiles, action list, this week and latest review, get started #262, loading #263, error with Try again); accept and reject in place through `provider/AnswerDialog.tsx`, now also used by the Requests page; Requests opens a given booking from `?booking=`; sidebar "Dashboard" and "Reviews" (own public page); providers land on the dashboard after login and the top nav avatar leads there; `.act` rows copied from the ProvDash board into `styles/bookings.css`, with buttons under the text on mobile. Left out: the board's search box and the AI hint.
**Verified:** API: numbers against the test data (3 active, 1 booked, 2 requests with the oldest 30 h, 1 active rental due today, rating 4.0 from 1 review, 4 action rows in order, week out and return-due days, flagged listing), new provider (isNew, no pickup address), no token 401, customer 403. Playwright at 1280 and 390 px: provider lands on the dashboard, tiles, action rows, reject with reason and accept from the dashboard (toasts; database shows Rejected with the reason and Accepted; customer notified), tile then "All answered", Upload photos and Check return open that booking on Requests, See listing opens My listings, Reviews link opens /providers/{id}, loading skeleton, error with Try again, new provider #262, customer on /provider/dashboard sees Access denied, Requests page accept and reject dialogs still work, no page errors, no horizontal overflow. TypeScript and ESLint pass. Temporary "Tmp PD" users, outfits, bookings, review and notices deleted; scripts and screenshots deleted.
**Noticed (not changed):** `backend/app/models/availability.py` lost its final newline at 12:01 (not from this work); left out of the commit.
**Next:** F23 global states, hardening and demo.

### 2026-12-08 (PKT) · Khadija Rafique · Admin Reviews page verified (not committed)

**Asked:** finish the check of the admin Reviews page (DECISIONS 8 Dec 2026).
**Verified:** API: admin list 200, rating filter, rating=6 and page=0 422, no token 401, customer 403 (list and remove), short reason 422, unknown review 404, remove 204 then second remove 404; outfit and provider rating went from 3.5 (2 reviews) to 5.0 (1). Playwright at 1280 and 390 px: admin reaches the page from the sidebar (mobile tab row), list, 1-star filter shows "No reviews here", empty-reason error in the remove dialog, removal with toast "Review removed" and the row gone, cancel closes the dialog, the customer gets the "removed by the admin team" notice, a customer opening /admin/reviews sees Access denied (403), no page errors, no horizontal page overflow (the table scrolls inside its box on mobile, like the other admin tables). Temporary "Tmp RV2" users, outfit, bookings, reviews and notices deleted; scripts and screenshots deleted.
**Noticed (not changed):** filled (`--gold`) and empty (`--bds`) stars are close in colour, so 2★ and 5★ look alike at a glance (shared `Stars` from F16, design tokens).
**Next:** F17 provider dashboard, then F23.

### 2026-12-08 (PKT) · Khadija Rafique · Module 9 status check, test data cleanup, commit

**Asked:** is Module 9 complete; why temporary bookings and a review show on the admin pages; then commit.
**Found:** F18 to F22 done and verified (entries below). The admin Reviews page (DECISIONS 8 Dec 2026: `routes/admin_reviews.py`, `admin_review_service`, `/admin/reviews`, `RemoveReviewDialog`, sidebar "Reviews") is built, but its check was cut off: it left test records ("Tmp RV" users 236 to 238, listing 90, bookings 112 and 113, review 8, one notification) that showed on admin Bookings and Reviews.
**Done:** deleted only those test records (checked afterwards: none left; no upload files). TypeScript passes, backend imports, database at `0007_report` (head), no file over 250 lines, no test files.
**Not verified yet:** the admin Reviews page (API 401/403/404/422 and remove, Playwright at 1280 and 390 px).
**Next:** verify the admin Reviews page; then F17 provider dashboard and F23.

### 2026-12-08 (PKT) · Khadija Rafique · F22 admin reports (not committed)

**Backend:** migration `0007_report` (ERD `Report`: report_id, admin_id, report_type, date_range, generated_date; no SRDS change); `report_builders` (users: new users by city; listings: by category with rentals; bookings by rental start date in the range, by occasion; activity from `activity_service`), `report_service` (each generated report saved as a `Report` row; CSV rebuilt from the tables, file name like `bookings-dec-2026.csv`), `routes/admin_reports.py` (`POST /admin/reports`, `GET /admin/reports/{id}/export.csv`).
**Frontend:** `/admin/reports` (`features/admin/reports/`: page with month range, tabs Users / Listings / Bookings / Activity log, "Building your report…" (#371), "No data" (#372), tiles, horizontal bars, table, CSV with toast #425); sidebar "Overview · Reports"; the dashboard's "Full activity log" opens the activity tab. Left out: "Download PDF" (CSV only), the board's logins, searches, AI and IP figures (not recorded; 8th semester AI), and the "Rentals" column of the users table.
**Verified:** API: generate 201 and saved row, end before start 422, range over a year 422, unknown type 422, customer 403, no token 401, empty month (empty: true), CSV content and file name, unknown report 404. Playwright at 1280 and 390 px: all four tabs, CSV download and toast, an old month shows "No data", activity link from the dashboard, no horizontal overflow. Test report rows and users deleted. TypeScript passes.
**Next:** admin Reviews page (DECISIONS 8 Dec 2026), then Module 9 review and commit.

### 2026-12-08 (PKT) · Khadija Rafique · F18 admin dashboard (not committed)

**Backend:** `activity_service` (derived platform activity, D14: registrations, listing reports, payments, reviews, booking steps and admin decisions from their notifications), `dashboard_service`, `routes/admin_dashboard.py` (`GET /admin/dashboard?days=7|30|90`): users by role, active listings and new ones in the period (first photo date), bookings requested in the period (request notification, D9) with completed and disputed, flagged listings and open disputes, requests per week for 8 weeks, status counts, action queue, latest 8 activity rows.
**Frontend:** `/admin/dashboard` (`features/admin/dashboard/`), sidebar "Overview · Dashboard", logo links there, administrators now land on the dashboard after login (`homePath`), loading (#320) and "couldn't load" with Retry (#321). `.bars` and `.lg` copied from the boards into `styles/admin.css`. Left out: the board's global search box and its "sample data" tag.
**Note:** bookings made before notifications existed (F15) have no request time, so they are not counted in "Bookings (N days)" or the weekly bars; existing users show the migration time as registered.
**Verified:** API numbers against the database (9 users, 2 requests in 30 days and 1 in 7, W7/W8 bars, flagged queue item, activity rows), days=45 422, customer 403, no token 401. Playwright at 1280 and 390 px: admin lands on /admin/dashboard, tiles, bars, queue link opens Listings, period change, error state and Retry, mobile tab row fixed (tabs overlapped), no horizontal overflow. Temporary data deleted. TypeScript passes.
**Next:** F22 reports, admin Reviews page.

### 2026-12-08 (PKT) · Khadija Rafique · F21 booking monitor (not committed)

**Backend:** `admin_booking_service`, `routes/admin_bookings.py` (list by chip all/pending/payment/confirmed/active/overdue/disputed with counts, detail with payment record and status history derived from the booking's notifications (D9), cancel with refund before handover #460 through `rental_service.cancel_by_admin`, CSV export); `services/csv_export.py` shared by the users and bookings exports (BOM, dates as text for Excel, formula-safe cells).
**Frontend:** `/admin/bookings` (`features/admin/bookings/`: page, booking card with cancel dialog, labels), sidebar "Bookings". On mobile the admin sidebar links now show as a scrolling tab row under the top navigation (the boards hide the sidebar on mobile with no replacement); the admin links were taken out of `TopNav`.
**Verified:** API: chip counts, overdue (Rental active past end date, "2 days"), bad filter 422, customer 403, no token 401, unknown 404, history Requested → Accepted → Confirmed, cancel of a Rental active booking 409, short reason 422, paid booking cancelled and refunded (deposit REFUNDED), second cancel 409, unpaid Accepted booking cancelled, CSV. Playwright at 1280 and 390 px: chips, overdue row and card, cancel dialog (empty reason error, then cancelled; history shows "Cancelled by StyleLease"), CSV download, mobile tab row, no horizontal overflow. Temporary data deleted. TypeScript passes.
**Next:** F18 dashboard, F22 reports, admin Reviews page.

### 2026-12-08 (PKT) · Khadija Rafique · F20 listing reports and moderation (not committed)

**Asked:** finish Module 9.
**Choices (`docs/DECISIONS.md` "F20 details"):** only Active listings can be reported; "Ask provider to fix" sends a note only; removing cancels and refunds bookings not yet handed over (Accepted and Payment pending included, needs the team's OK).
**Backend:** `moderation_service`, `routes/listing_reports.py` (`POST /listings/{id}/reports`, customers), `routes/admin_listings.py` (list by tab reported/all/removed with search and status, counts, detail, dismiss, ask-fix, remove); `rental_service.cancel_by_admin` (shared with F21); `OutfitDetail.reportable`; notifications `LISTING_REPORTED` (admins), `LISTING_FLAGGED`, `LISTING_FIX`, `LISTING_APPROVED`, `LISTING_REMOVED` (provider), `REPORT_REVIEWED` (reporters), `ADMIN_CANCELLED`.
**Frontend:** `/admin/listings` (`features/admin/listings/`: queue, moderation card with remove dialog #458, table, page), sidebar "Listings" with count (refreshes after a decision), mobile nav "Listings", `ReportListing` dialog #448 on the outfit page, `styles/admin.css` (`.q` rows from the board).
**Verified:** API: report (no token 401, provider 403, bad reason 422, Booked 409, unknown 404, success 204, flagged outfit then 404 in browse), admin list/detail/counts, non-admin 403, dismiss on an Active listing 409, ask-fix and remove without note 422, remove cancels both future bookings, refunds the paid one (deposit REFUNDED), notifications to provider, customer and reporter; dismiss brings the outfit back to browse. Playwright: customer report dialog (no reason error, then sent), no link on a Booked outfit; admin queue at 1280 and 390 px (no overflow), ask-fix, dismiss alert and toast, remove dialog and alert, All and Removed tabs. Temporary data deleted (including test notices sent to real admins). TypeScript and ESLint pass. The user's backend on port 8000 hung once while files reloaded; API checks ran on a temporary server on port 8001, stopped afterwards.
**Next:** F21 booking monitor, F18 dashboard, F22 reports, admin Reviews page.

### 2026-12-08 (PKT) · Khadija Rafique · Users CSV: Joined date readable in Excel (not committed)

**Asked:** the Joined column of the admin users CSV shows ##### in Excel.
**Cause:** Excel turns 2026-12-08 into a date and shows ##### in its narrow default column.
**Changed:** `admin_user_service.export_csv` writes the date as ="8 Dec 2026" (Excel shows it as text), adds a UTF-8 byte-order mark for names, writes status as Active / Suspended / Not verified, and prefixes typed text that starts with = + - @ with ' (CSV injection).
**Verified:** opened the old and new files in Excel through COM: old cell shows "########", new shows "8 Dec 2026". Download endpoint returns text/csv with the BOM; a name starting with "=" is written as '=…. Temporary admin and files deleted.

### 2026-12-08 (PKT) · Khadija Rafique · Admin reset password link removed from F19 (not committed)

**Asked:** remove the "Reset password link" button from the admin user card.
**Decision:** recorded in `docs/DECISIONS.md` (8 Dec 2026, with the role-change removal).
**Changed:** removed `POST /admin/users/{id}/reset-link`, `admin_user_service.send_reset_link`, the button and `resetLink` call; `account_service.forgot_password` is back to its earlier form.
**Verified:** reset route 404; Forgot password still answers 200; suspend and reactivate 200; Playwright at 1280 and 390 px: no reset button, no horizontal overflow. TypeScript passes. Temporary users deleted.
**Next:** F20 (waiting for the answer on reporting a Booked listing).

### 2026-12-08 (PKT) · Khadija Rafique · Admin role change removed from F19 (not committed)

**Asked:** remove the option to change a user's role.
**Decision (`docs/DECISIONS.md`, 8 Dec 2026):** no role changes by the admin; noted that SRDS FR-060 and the proposal mention it. `docs/PHASE-1-PLAN.md` F19 updated.
**Changed:** removed `POST /admin/users/{id}/role`, `RoleIn`, `change_role`, the open-bookings count, the `ROLE_CHANGED` notice, the role dropdown and confirmation in `UserCard`, and the browse rule for former providers. Role badges and the role filter stay.
**Verified:** API: role route 404, detail 200 without `openBookings`, suspend and reactivate 200. Playwright at 1280 and 390 px: user card shows profile, counts, reset link and suspend only; no horizontal overflow. TypeScript passes. Temporary users deleted, screenshots removed.
**Next:** F20 (waiting for the answer on reporting a Booked listing).

### 2026-12-08 (PKT) · Khadija Rafique · Module 9 started: decisions, migration 0006, F19 users and roles (not committed)

**Asked:** build proposal Module 9 (F18 to F22). Order agreed in the plan: F19 → F20 → F21 → F18 → F22.
**Decisions (`docs/DECISIONS.md`, 8 Dec 2026):** D13 new entity `ListingReport`; D9/D14 only `User.registeredDate`, everything else derived; D18 suspend reason as a notification, listings hidden by query; admin "Reviews" page (no design, no FR) in the listings page style. PDF download on the Reports board left out (CSV only, as the plan says).
**Backend:** migration `0006_module9_admin` (`app_user.registered_date`, existing users get the migration time; `listing_report` table, used from F20); `admin_user_service` and `routes/admin_users.py` (list with search, role and status filters, 10 a page; detail; role change Customer ↔ Clothing provider, refused while the user has unfinished bookings on either side because a customer's rental steps need the customer role; suspend with reason, reactivate; reset password link reusing the Forgot password email; CSV export of the filtered list). Admins cannot change, suspend or reset their own or another admin's account. Notifications `ROLE_CHANGED`, `ACCOUNT_SUSPENDED`, `ACCOUNT_REACTIVATED`. Browse also hides outfits of a provider made a customer. `account_service.send_reset_link` split out of `forgot_password`.
**Frontend:** `/admin/users` (`features/admin/users/`: page, table, user card, suspend dialog #457, labels), sidebar "Users & roles", mobile nav "Users", `downloadFile` in `lib/api/client.ts`. Toasts #420 and #421 (with Undo). Alert text on role change says whether the user has rentals in progress (the board's "current rentals are unaffected" is not true for open rentals, which block the change).
**Verified:** API: search, role and status filters, page 0 (422), no token 401, customer and provider 403, unknown user 404, role change success, same role, open bookings, own account (409), administrator role refused (422), suspend (short reason 422, twice 409), reactivate, reset link on suspended (409) and own account (409), CSV content. Playwright at 1280 and 390 px: list, detail, role change and confirm, suspend dialog with empty reason, suspended alert and toast, a signed-in provider suspended in another browser goes to /login, their outfit leaves browse and comes back after Undo, CSV download, no results and Clear search; no horizontal overflow at 390 px. One real reset email went to a temporary `example.com` address before the own-account rule was added to the reset link. Temporary users, listing and booking deleted, screenshots removed. TypeScript and ESLint pass.
**Next:** F20 listing reports and moderation, then F21, F18, F22 and the admin Reviews page.

### 2026-12-08 (PKT) · Khadija Rafique · Profile help lines removed (not committed)

**Asked:** in Profile and settings, remove the line under Mobile number ("Used for booking updates") and the line under Email ("Contact support to change your email").
**Changed:** `PersonalTab.tsx` (shared by customer and provider profiles, so both lose the two lines). Email stays read-only.
**Verified:** Playwright at 1280 and 390 px with a temporary provider: neither line shows, fields and buttons unchanged. Temporary user deleted, test files removed. TypeScript check passes.
**Next:** commit together with the uncommitted Module 8 work.

### 2026-12-08 (PKT) · Khadija Rafique · Listing money boxes take digits only (not committed)

**Asked:** a negative price must not be possible in the listing form.
**Changed:** `PricingBox` keeps only digits and commas in "3 days", "Security deposit" and "Delivery fee", so a minus sign or decimal point cannot be typed. The backend range check (price and deposit 1 to 1,000,000, delivery fee 0 to 1,000,000) was already in place and is unchanged.
**Verified:** Playwright at 1280 and 390 px: typing "-500" gives "500", "5,500" stays, "abc-1" gives "1" in all three boxes. API: negative price, deposit and fee 422; price 0 422; valid amounts 200. Temporary user and listing deleted, test files removed. TypeScript check passes.
**Next:** commit together with the uncommitted Module 8 work.

### 2026-12-08 (PKT) · Khadija Rafique · Listing category and colour changes (not committed)

**Asked:** add a casual dress and an "other" category; replace the colour dropdown with free text.
**Decision (`docs/DECISIONS.md`, 8 Dec 2026):** categories "Casual dress" and "Other" added; colour typed freely, 2 to 30 characters; no schema change.
**Changed:** `CATEGORIES` and colour validator in `backend/app/schemas/listing.py`; `LISTING_CATEGORIES` in `frontend/src/lib/options.ts` (colour list and swatch removed); `DetailsBox` uses a text field for Colour.
**Verified:** Playwright at 1280 and 390 px on the edit form: Category lists the two new choices, Colour is a text box. API: "Casual dress" and "Other" with typed colours 200; 1-character colour 422; unknown category 422; no token 401. Temporary user and listing deleted, test files removed. TypeScript check passes.
**Next:** commit together with the uncommitted Module 8 work.

### 2026-12-08 (PKT) · Khadija Rafique · Listing handover is now pickup or delivery (not committed)

**Asked:** in "List an outfit", Pickup and Delivery must not both be selectable.
**Decision (`docs/DECISIONS.md`, 8 Dec 2026):** a listing offers one handover option only; no schema change.
**Changed:** `ChipGroup` got a `single` option, used by `PricingBox`; `ListingIn` rejects more than one handover option.
**Verified:** Playwright at 1280 and 390 px on the edit form: only one chip on at a time, delivery fee field shows only with Delivery. API: both options 422 "Choose either pickup or delivery", one option 200, no token 401. No saved listing had both options. Temporary user and listing deleted, test files removed. TypeScript check passes.
**Next:** commit together with the uncommitted Module 8 work.

### 2026-12-07 (PKT) · Khadija Rafique · Module 8 built: F15 notifications, F16 reviews (not committed)

**Asked:** build proposal Module 8 (reviews with a photo, outfit and owner ratings, booking and reminder notifications, rental history) = plan F15 and F16.
**Decisions (`docs/DECISIONS.md`, 7 Dec 2026):** D16 built-in 15-minute timer for reminders; `Notification.bookingId` added (approved SRDS change); D15 one review photo; one rating per review (provider rating = average over their outfits' reviews).
**Backend:** migration `0005_reviews_notifications` (`notification`, `review`); `notification_service` (events created in the same transaction as each booking, payment, rental and damage step; admins get new damage reports), `reminder_service` (pickup and return reminders the day before, once per person, timer started in `main.py` lifespan), `review_service`, `ratings`; routes `notifications.py` (list by tab, read one, read all), `reviews.py` (post a review with a photo, outfit reviews, provider profile, review photo); ratings on outfit cards, outfit page, provider card, My listings and bookings; review text 20 to 1000 characters (#242).
**Frontend:** bell with the board's unread dot and dropdown (#234) in the top nav; "Notifications" with unread count in the provider and admin sidebars; `/notifications` for every role (#229 to #233: All, Unread, Bookings, Reminders, Today/Earlier, mark one or all read, all caught up); `/rentals/[id]/review` (#241 to #246); "Rate and review" and "Your review" in rental detail, "Write review" in My rentals; outfit page stars, real reviews with photos, provider card rating and "View storefront"; `/providers/[id]` (#253 to #256: Outfits, Reviews, Provider details). Files under `features/notifications/`, `features/reviews/`, `components/ui/Stars.tsx`, `lib/api/notifications.ts`, `styles/notifications.css`, `styles/reviews.css`.
**Left out:** "Rate the provider" second rating and up to 4 photos (decided), notifications for flagged/removed listings and suspended accounts (F20, F19), "verified", distance, map, "replies within", "lending since", sort menu on the provider profile, "Load older notifications" (the latest 50 are shown).
**Verified by Claude Code** (temporary `*.tmp@check.stylelease.example` accounts, listings, bookings, photos, notifications and reviews, all deleted; the only booking left is the user's own request #92 on listing 22; Playwright and scripts outside the repo, deleted): API 41/41, run twice (each event notifies the right person once, reminders created once with a stand-in clock, review only after completion and once, 403 for others, 415 fake photo, averages 3.0 from 2 reviews, provider profile 404 for unknown and non-providers, someone else's notification 404, read and read-all). Browser 25 checks plus 4 rechecked with waits (timing only), all passing: bell, dropdown, centre tabs, mark all read, all caught up, #246, #242, posted #245 with photo, review and rating on the outfit page, storefront tabs, posted review in rental detail, provider sidebar count and My listings rating, admin "New damage report", guest provider profile, guest sent to login, no sideways scroll at 390 px, no page errors. Fixed during checks: bell list title and time ran together; review and notification pages left-aligned like the other customer pages; bell uses the board's unread dot. `tsc`, `eslint`, `next build` (copy outside the repo, 28 routes), `compileall`, `alembic check`: clean.
**Plan check:** F15 and F16 criteria met except notifications for flagged/removed listings and suspended accounts (F20, F19).
**Git:** not committed. Sara must run `alembic upgrade head` after pulling.
**Next:** commit; then Module 9 of the proposal (admin portal, plan F17 to F22).


### 2026-12-07 (PKT) · Khadija Rafique · Request card without the booking code line (not committed)

**Asked:** remove the "Booking SL-…" line above "Review this request".
**Done:** `features/bookings/provider/RequestDetail.tsx`: the kicker line removed (also above "Booking details" on the later tabs). Recorded in `docs/DECISIONS.md` (UI polish).
**Verified by Claude Code** (temporary provider, customer, listing, photo and pending request, all deleted; Playwright outside the repo, deleted): Requests page at 1280 px shows the card without the line; no page errors. `tsc` and `eslint` clean.
**Git:** committed and pushed to main (6ffbcac, "Add Module 7 rentals, payments, disputes and UI polish").


### 2026-12-07 (PKT) · Khadija Rafique · Provider sidebar text larger again (not committed)

**Asked:** increase the text of the left menu in the clothing provider dashboard.
**Found:** the running server already showed 16 px links (earlier change).
**Done:** `styles/polish.css`: sidebar links 17 px (13 px vertical padding), group labels 13 px, "Clothing provider · name" line 14 px; applies to the provider and admin sidebars. Recorded in `docs/DECISIONS.md` (UI polish).
**Verified by Claude Code** (temporary provider, deleted; Playwright outside the repo, deleted): computed sizes 17 px and 13 px on My listings, Requests and Availability at 1280 px; screenshot checked.
**Git:** committed and pushed to main (6ffbcac, "Add Module 7 rentals, payments, disputes and UI polish").


### 2026-12-07 (PKT) · Khadija Rafique · Request page: summary card level with the dates box (not committed)

**Asked:** put the "Send rental request" box exactly parallel to the request box.
**Done:** `features/bookings/request/RequestPage.tsx`: "Request this outfit" and the date message moved above the two columns. Recorded in `docs/DECISIONS.md` (UI polish, 7 Dec 2026).
**Verified by Claude Code** (temporary customer, deleted; Playwright outside the repo, deleted): on listing 22 the dates box and the summary card both start at y = 316 at 1280 and 1536 px, and both at 382 with the "already booked" message shown; at 390 px the card stays under the form; no page errors. `tsc` and `eslint` clean.
**Git:** committed and pushed to main (6ffbcac, "Add Module 7 rentals, payments, disputes and UI polish").


### 2026-12-07 (PKT) · Khadija Rafique · Outfit photos a little smaller (not committed)

**Asked:** make the pictures a little smaller.
**Done:** `styles/browse.css`: outfit page photo column at most 640 px (was 820); outfit card grids on screens wider than 760 px fit as many cards of at least 210 px as possible. Recorded in `docs/DECISIONS.md` (UI polish, 7 Dec 2026).
**Verified by Claude Code** (temporary customer, deleted; Playwright outside the repo, deleted): card photo width 224 px at 1280 (was 286), 225 at 1536 (was 350), 211 at 1920; outfit page photo 564 px at 1280 (was 704) and 640 at 1536 and 1920; all still start at x = 32 (16 on mobile, unchanged at 390 px); no sideways scroll or page errors.
**Git:** committed and pushed to main (6ffbcac, "Add Module 7 rentals, payments, disputes and UI polish").


### 2026-12-07 (PKT) · Khadija Rafique · Content starts at the left edge on wide screens (not committed)

**Asked:** outfits still don't start from the left; remove the starting space.
**Found:** on wide screens the content sat in a centred 1240 px column while the top navigation starts at the left edge: at 1920 px the first outfit photo started at x = 372 (nav at 32), at 1536 px at 180.
**Done:** `styles/polish.css`: `.wrap` has no max width, so content starts at the nav's left edge (32 px; 16 px on mobile) on every page; `styles/browse.css`: on screens wider than 760 px the outfit page photo column is at most 820 px with the details right beside it. Recorded in `docs/DECISIONS.md` (UI polish, 7 Dec 2026).
**Verified by Claude Code** (temporary customer, deleted; Playwright outside the repo, deleted): photo starts at x = 32 at 1920, 1536 and 1280 px and at 16 at 390 px on Home, Browse and the outfit page; landing, login, register and browse as a guest have no sideways scroll at 1920, 1280 and 390 px; no page errors. `tsc` and `eslint` clean.
**Git:** committed and pushed to main (6ffbcac, "Add Module 7 rentals, payments, disputes and UI polish").


### 2026-12-07 (PKT) · Khadija Rafique · Left alignment of outfit cards and outfit page (not committed)

**Asked:** outfits still start a little to the right on the customer dashboard; the outfit page should also start from the left.
**Done:** `styles/browse.css`: outfit cards have no outer frame and the text has no side padding, so photo and text start at the headings' left edge; the outfit gallery shows the main photo first with the thumbnails in a row under it. `Gallery.tsx` comment updated. Recorded in `docs/DECISIONS.md` (UI polish, 7 Dec 2026).
**Verified by Claude Code** (temporary customer, deleted; Playwright outside the repo, deleted): measured at 1280 px, heading and photo both start at x = 52 on Home and Browse (was 52 and 69); outfit page main photo at x = 52 (was 136); 390 px screenshots of Home, Browse and the outfit page; no page errors. `tsc` and `eslint` clean.
**Git:** committed and pushed to main (6ffbcac, "Add Module 7 rentals, payments, disputes and UI polish").


### 2026-12-07 (PKT) · Khadija Rafique · Customer Home and Browse polish (not committed)

**Asked:** outfits now show for customers (Khadija published her listing); refine the customer dashboard: picture and text with a proper left alignment, "All outfits" and the search bar at the top.
**Done:** `HomePage.tsx` (title "Find your outfit" and search in one top row, tighter sections), `FinishProfile.tsx` (smaller gap), `BrowsePage.tsx` (title and search closer to the top), `OutfitCard.tsx` and `styles/browse.css` (card text left-aligned with the photo, name 16 px, hover colour). Recorded in `docs/DECISIONS.md` (UI polish, 7 Dec 2026).
**Verified by Claude Code** (temporary customer, deleted; Playwright outside the repo, deleted): before/after screenshots of Home and Browse at 1280 and 390 px, no page errors. `tsc` and `eslint` clean.
**Git:** committed and pushed to main (6ffbcac, "Add Module 7 rentals, payments, disputes and UI polish").


### 2026-12-07 (PKT) · Khadija Rafique · Profile: admin sidebar and framed tab box (not committed)

**Asked:** put Profile settings on the left side and give the Personal information box the login box frame.
**Done:** `ProfilePage.tsx`: the tab box uses `card card-pr` (all roles); administrators see Profile inside `AdminShell` with "Profile & password" active (`AdminShell.tsx` takes `active`). Recorded in `docs/DECISIONS.md` (UI polish, 7 Dec 2026).
**Verified by Claude Code** (temporary admin and customer, deleted; Playwright outside the repo, deleted): 4/4 at 1280 and 390 px (two framed cards, admin sidebar with Profile current on web, top nav on mobile, no page errors). `tsc` and `eslint` clean.
**Git:** committed and pushed to main (6ffbcac, "Add Module 7 rentals, payments, disputes and UI polish").


### 2026-12-07 (PKT) · Khadija Rafique · Dashboard UI polish (not committed)

**Asked:** larger sidebar menu text (admin, customer, provider), remove the "FR-051 …" line above Disputes, fill box outlines like the login box, left-align the profile information.
**Decisions:** main cards only get the filled frame; the profile card contents are left-aligned (recorded in `docs/DECISIONS.md`, 7 Dec 2026).
**Done:** `styles/polish.css` (sidebar 16 px, profile menu 16 px, padding inside framed cards); code lines removed from the Disputes, Requests, My listings, Availability and New listing headings and the FR tags inside boxes; `card-pr` on the main cards in `features/bookings`, `features/admin/disputes`, `features/listings` and `ProfileSidebar.tsx` (photo beside name and email).
**Verified by Claude Code** (temporary provider, customer and admin accounts, deleted; Playwright outside the repo, deleted): before/after screenshots at 1280 and 390 px of Profile (all three roles), Requests, My listings, My rentals and Disputes; login and sign-up boxes unchanged (their own padding). `tsc` and `eslint` clean.
**Git:** committed and pushed to main (6ffbcac, "Add Module 7 rentals, payments, disputes and UI polish").


### 2026-12-07 (PKT) · Khadija Rafique · Module 7 built: F10 to F14 (not committed)

**Asked:** build all of Module 7 of the proposal (requests and dates, availability, payment and deposit, pickup/delivery/return, status tracking, before/after photos, damage and admin disputes) with the same theme, in one go.
**Decisions (all in `docs/DECISIONS.md`, 7 Dec 2026):** D17 A (provider accepts/rejects; Khadija left it to the recommendation), rental length 3/5/7 days (rent = 3-day price ÷ 3 × days), D10 (customer note, reject and cancel reasons), delivery to the profile address (no preferred time), price lock while requests are open, D1 built-in test gateway (card and wallet test numbers), D11 success-only payments, Booked listings stay in Browse, D12 (claimAmount, response, providerAmount; before/after photos as evidence). SRDS changes added to the approved list (Booking 3 attributes, DamageReport 3 attributes, figure 5.5.8 accept/reject step).
**Backend:** migrations `0003_booking_requests`, `0004_module7_rentals` (`payment`, `condition_photo`, `damage_report`); `app/payments/` (adapter + `sandbox.py`); services `booking_service`, `booking_views`, `payment_service`, `rental_service`, `condition_photo_service`, `damage_service`; routes `bookings.py`, `rentals.py`, `admin_disputes.py`; `deps.current_customer`, `current_admin`; price lock in `listing_service.update`; locking reads against parallel requests (also in `availability_service`); Booked listings shown in Browse (`browse_service.SHOWN`).
**Frontend:** outfit page 3/5/7-day prices, "Choose dates to request" and login gate #434; `/outfits/[id]/request` (#177 to #181); `/rentals` My rentals (#199 to #203); `/rentals/[id]` rental detail with a panel per status (#209 to #218); `/rentals/[id]/pay` checkout (#187 to #192, leave dialog #444); `/provider/requests` (#307 to #318: accept/reject, handover photos, mark handed over, return photos, mark returned, compare, release deposit, damage report, respond); `/admin/disputes` and `/admin/disputes/[id]` (#353 to #366) in a new `AdminShell`; sidebar Rentals links with a new-request count; TopNav "My rentals" (customers) and "Disputes" (admins). Files under `features/bookings/`, `features/admin/disputes/`, `lib/api/{bookings,disputes}.ts`, `styles/bookings.css`.
**Left out (later features or not in the ERD):** notifications (F15; customers and providers see every change on their pages), reviews and "Write review" (F16), maps, distances, ratings "as a renter", preferred delivery time, payment window and 24 h auto-expiry, "Contact support", "Need more information", exact times other than the payment time.
**Verified by Claude Code** (temporary `*.tmp@check.stylelease.example` accounts, listings, bookings and generated photos in `stylelease_fyp`, all deleted afterwards; tables `booking`, `payment`, `condition_photo`, `damage_report` back to 0 rows; Khadija's listing 22 and its photo untouched): API F10 47/47 (run three times; parallel requests and parallel accepts leave exactly one) and F11 to F14 68/68 (decline, non-test card, forged and tampered receipts, amounts from the server, Booked/Active sync, cancel with refund, photo rules and privacy, steps out of order, report/respond/resolve, split above deposit, resolve twice, admin only). Browser 33/34 end to end at 1280 px with 390 px screenshots of request, My rentals, rental detail, provider requests and admin disputes (no sideways scroll); the one failure was a timing check, the screenshot shows all 6 photos. Compared with BookingRequest, ProvRequests, Checkout, MyRentals, RentalDetail, AdminDisputes, DisputeDetail and M7States. `tsc`, `eslint`, `next build` (copy outside the repo, 25 routes), `compileall`, `alembic check`: clean. Module 1 and 2 still work (login, profile, listings created and published through the API, guards).
**Found while checking:** Khadija's running frontend dev server (port 3000) stopped recompiling CSS at 19:34, so `bookings.css` does not reach the browser there. The browser check ran on a fresh copy (ports 3011/8011, stopped afterwards). **Restart the frontend dev server** (`npm run dev`) to see the new styles.
**Plan check:** F10 to F14 criteria met except FR-056 "customer is notified" (F15).
**Git:** committed and pushed to main (6ffbcac, "Add Module 7 rentals, payments, disputes and UI polish").
**Next:** Khadija restarts the dev server and tries Module 7; then commit; then Module 9 (F15 notifications, F16 reviews) or Module 8 (admin).


### 2026-12-07 (PKT) · Khadija Rafique · Module 2 re-check: F6, F7, F8 (not committed)

**Asked:** finish Module 2 of the proposal (photos and details; category, size, colour; occasion and price; availability and dates; add, update, remove) without breaking Module 1, with a consistent UI. Module 2 was already built on 6 Dec; code changed after its checks (F9, AuthProvider, provider sidebar), so it was re-checked end to end.
**Done:** `features/listings/my-listings/ListingTable.tsx` + `styles/listings.css`: the My listings column headings stay on one line, as on the ProvListings board (they wrapped with a real outfit name). No other code change was needed.
**Verified by Claude Code** (running servers on 3000 and 8000, `stylelease_fyp`, temporary `*.tmp@check.stylelease.example` accounts, listings, bookings and generated photos, all deleted; Khadija's listing 22 and its photo untouched; Playwright and scripts outside the repo, deleted): API 68/68 (401, 403 customer and other provider on every listing route, 404, 409 publish twice / booked / removed / too few photos / overlapping or booked dates, 413, 415 WebP / renamed / cut-off JPG, 422 for bad prices, unknown choices, short name, past and reversed dates, missing information; rollback keeps a live listing complete; photo key; drafts and removed listings hidden from customers). Browser 31/31: empty state, wizard Photos → Details → Price → missing deposit #284 → publish #286, tabs and counts, edit #287 with toast, block, booked-date conflict #301, unblock, remove refused while booked #394, save draft, remove #452 and undo #271, published outfit on /outfits and /browse for a customer, customer gets access denied on My listings, Module 1 smoke (landing, register, guard with `next`, provider login, customer login, profile, logout). Screenshots at 1280 and 390 px compared with ProvListings, AddListing, Availability and mobile #272, #288, #303: match (AI step, rental rules, dashboard/requests links left out as decided). No sideways scroll at 390 px. `tsc` and `eslint` clean.
**Decisions:** the Module 2 choices of 6 Dec accepted (recorded in `docs/DECISIONS.md`, 7 Dec 2026).
**Plan check:** F6, F7, F8 acceptance criteria all met.
**Note:** on mobile the My listings tabs sit tight and the last one is cut, exactly as on board #272; not changed (design is final).
**Git:** committed locally ("Add Module 2 listings and customer browse pages", together with F9 and the 6 Dec fixes), pushed to main (529cd80).
**Next:** Khadija commits Modules 2 and F9; then F10 (rental request, accept and reject), Module 7.


### 2026-12-06 (PKT) · Khadija Rafique · Home: greeting removed (not committed)

**Asked:** remove "Assalam o Alaikum, <name>" from the customer Home; it looks odd.
**Done:** `features/browse/home/HomePage.tsx`: the greeting heading and the city kicker above it are removed (a hidden "Home" heading stays for screen readers); the search box sits alone at the right. `FinishProfile.tsx`: 40 px space under the card so it no longer touches the "Shop by occasion" band when there are no outfits. Differs from the Home board (#97, #98), at Khadija's request.
**Verified by Claude Code** (temporary customer, deleted; Playwright outside the repo, deleted): at 1280 and 390 px the customer lands on /home, no greeting, search visible, Finish profile and Shop by occasion as before. `tsc` and `eslint` clean.
**Git:** not committed.


### 2026-12-06 (PKT) · Khadija Rafique · F9 customer home, browse and outfit detail (not committed)

**Asked:** build F9 with the plan agreed in this session (decisions recorded in `docs/DECISIONS.md`, 6 Dec 2026). Figures followed: UC-03, 5.5.4 (browse part only), 5.3/5.4 (ClothingListing, ListingImage, Availability, Booking), 5.6 (only Active listings shown).
**Backend:** `routes/outfits.py` (no login needed): `GET /outfits?search=&occasion=&page=` (Active listings of Active providers, newest first, 12 a page, name search, one occasion), `GET /outfits/popular` (#98, rentals starting this month then newest, 4), `GET /outfits/{id}` (public facts only; `unavailable` merges upcoming bookings and provider blocks without saying which; 404 `NOT_LISTED` for drafts, flagged, removed, suspended providers or unknown ids, #131), `GET /outfits/{id}/similar` (same category, 4). `services/browse_service.py`, `schemas/outfit.py`; `listing_service.image_url` shared.
**Frontend:** `/home` (customers only: greeting, search, Finish your profile #98 shown only while preferences or measurements are empty, Most rented this month, Shop by occasion), `/browse` (results, count, chips with clear, pager, loading, no results, failed with Try again, guest note #108), `/outfits/[id]` (gallery with thumbnails and viewer #449, price and deposit, size, month calendar with booked days and month arrows, handover, guest note #128, about and details, reviews empty state #130, provider card, similar outfits, #131). Nav: occasion links Mehndi, Baraat, Valima, Eid for guests and signed-in users; footer "Browse outfits". Login: customers land on `/home` (`homePath`), providers and admins on `/profile`. Files under `features/browse/`, `components/layout/{OccasionLinks,SiteHeader}.tsx`, `lib/api/outfits.ts`, `styles/browse.css` (Product board styles).
**Left out (8th semester or later features):** filters, sort, distance, map, AI Studio, match %, colours, try-on, "Detected by AI", 5- and 7-day prices (D5), size chart, "joined" and "replies within" (D9), rating and storefront (F16), request button and #434 (F10), rental cards on Home (F10/F12), "Wedding season" banner.
**Verified by Claude Code** (temporary `*.tmp@check.stylelease.example` accounts, 18 listings with generated test photos, 1 blocked range and 2 bookings in `stylelease_fyp`; all rows and the 53 test photo files deleted afterwards, Khadija's draft listing 22 and its photo untouched; Playwright outside the repo, deleted): API 32/32 (only Active of Active providers; draft, removed, flagged, suspended never listed and 404 `NOT_LISTED`; paging 12 + 2; search case-insensitive and `%` literal; occasion matches one of several values; 422 for unknown occasion, page 0, long search, non-number id; detail has no email, phone, address or customer names; unavailable dates include the booking and the block; photos load for guests; similar and popular order). Browser 37/37 at 1280 px plus 390 px screenshots of Browse, Outfit, Home: guest browse, pager, nav occasion links, search, no results, outfit page from a card, guest note, no request button, booked and blocked days in the calendar, viewer (open, next, Escape), similar, reviews empty, #131 for removed and suspended, guest /home sent to login, customer lands on /home, Finish profile, Most rented order, occasion tiles, breadcrumb and logo to /home, provider still lands on Profile and gets 403 on /home, provider My listings photos still load, login `next` back to an outfit. No page errors (only the expected 401 session check for guests and 404 for the removed outfit). `tsc`, `eslint`, `next build` (copy outside the repo, 18 routes, `/outfits/[id]` partial prerender), `compileall`: clean.
**Note for Khadija:** your listing 22 ("Eid") is still a Draft with 1 photo, so customers do not see it. It needs 3 photos and Publish.
**Git:** not committed.


### 2026-12-06 (PKT) · Khadija Rafique · AuthProvider fix for dynamic routes; F9 decisions (not committed)

**Asked:** fix AuthProvider minimally so `/outfits/:id` works, without breaking Module 1 login; test login, logout and protected routes; then show the F9 plan. F9 itself not started.
**Cause:** `AuthProvider` (root layout) called `usePathname()` outside a Suspense boundary; with `cacheComponents` on, `next build` refuses to prerender any route with a dynamic segment (reproduced with a test `/outfits/[id]` page: "blocking-prerender-client-hook").
**Done:** new `frontend/src/lib/auth/PathTracker.tsx` reads the path inside `<Suspense>` and reports it to `AuthProvider.tsx`, which keeps the same logout and idle-timeout logic using that path. F9 decisions recorded in `docs/DECISIONS.md` (6 Dec 2026).
**Verified by Claude Code** (a copy of the frontend outside the repo with a test `/outfits/[id]` page, deleted afterwards): `next build` passes with the dynamic route (16 routes; `/outfits/[id]` partial prerender); before the fix the same build failed. Browser on Khadija's dev server with temporary customer and provider accounts (deleted): guest on /profile and /provider/listings sent to login with `next`; login returns to the `next` page; session survives reload; customer on a provider page sees "You don't have access"; logout (top nav and provider sidebar) goes to `/login?reason=logged-out` without bouncing to `?next=`; Back to /profile after logout sends to login; provider login lands on Profile, opens My listings, and returns to Availability through `next`; no page errors. `tsc` and `eslint` clean. Not checked: the 30-minute idle logout (same code, only the path source changed).
**Git:** not committed.


### 2026-12-06 (PKT) · Khadija Rafique · Profile: tab box no longer pushed to one side (not committed)

**Asked:** on Profile and settings, the Personal information box sits off to one side; centre it.
**Cause:** the grid used `repeat(auto-fit,minmax(260px,1fr))` (as in the Profile board HTML). On content wider than about 1150 px it made four columns: card in one, box in two, the fourth empty, so the box ended short of the right edge. It hit customers at 1280 px and providers (wider area since the sidebar change) at laptop widths.
**Done:** `features/accounts/profile/ProfilePage.tsx`: fixed grid, a 340 px card column (the card's own width) and the tab box filling the rest; one column on mobile.
**Verified by Claude Code** (temporary provider and customer in `stylelease_fyp`, deleted; Playwright outside the repo, deleted): at 1280 and 1536 px the box now ends exactly at the right edge of the page heading row for both roles, with a 28 px gap after the card; at 390 px card and box are full width, one under the other. `tsc` and `eslint` clean.
**Git:** not committed.


### 2026-12-06 (PKT) · Khadija Rafique · My listings: price and deposit under their headings (not committed)

**Asked:** on My listings, show the deposit amount right under "Deposit", and align the price the same way.
**Done:** `features/listings/my-listings/ListingRow.tsx`: the price and deposit cells are left-aligned like their headings (they were right-aligned with the `n` class, as on the ProvListings board); amounts still do not wrap.
**Verified by Claude Code** (temporary provider and draft listing in `stylelease_fyp`, deleted afterwards; Playwright outside the repo, deleted): at 1280 px the text of "PKR 5,500" and "PKR 12,000" starts at the same x as the "Price / 3 days" and "Deposit" headings (681 and 778 px). `tsc` and `eslint` clean.
**Git:** not committed.


### 2026-12-06 (PKT) · Khadija Rafique · Provider profile in the sidebar; availability check (not committed)

**Asked:** dashboards look too simple, add dummy photos; rental availability is not showing; as a provider, Add listing cannot be found from Profile.
**Found:** availability works, but Khadija's database has no listings yet (`clothing_listing` and `availability` empty), so the calendar shows "No outfits listed yet"; customers see availability only once F9 (outfit page) is built. The dashboards (F9 Home, F17 ProvDash) are not built yet, which is why every role lands on Profile. Dummy photos were not added (CLAUDE.md section 4 forbids stock or sample photos); Khadija has not chosen yet whether F9 or F17 comes next.
**Done:** decision recorded in `docs/DECISIONS.md` (6 Dec 2026, option B): for a clothing provider, `/profile` is shown inside the provider sidebar (`ProviderShell` with `active="prof"`; new optional `mobileNav` prop keeps the top nav on mobile, where the sidebar is hidden). Files: `components/layout/ProviderShell.tsx`, `ProviderSidebar.tsx`, `features/accounts/profile/ProfilePage.tsx`.
**Verified by Claude Code** (temporary `prov.tmp@check.stylelease.example` provider in `stylelease_fyp`, deleted afterwards; Playwright outside the repo, files deleted): login lands on Profile with "Profile & settings" active in the sidebar; sidebar links to Add listing, Availability, My listings and back to Profile all open; 390 px shows the top nav, no sidebar, one stripe. `tsc` and `eslint` clean. Customer and admin Profile not re-opened in the browser (their code path is unchanged).
**Git:** not committed.


### 2026-12-06 (PKT) · Khadija Rafique · Module 2 built: F6, F7, F8 (not committed)

**Asked:** build Module 2 (listings: photos, details, category/size/colour, occasion and price, availability, add/edit/remove, provider-only ownership) without breaking Module 1; test everything; no commit. Decisions taken ("sab recommended"), recorded in `docs/DECISIONS.md` (6 Dec 2026): D5 smallest set (name, description, listing_status, handover_options, delivery_fee; one 3-day price), colour on Details, several occasions in `occasion`, choice lists, no rental rules panel, `booking` table now, D2 extended to listing photos, D21 codes from IDs.
**Database:** migration `0002_module2_listings` adds `clothing_listing`, `listing_image`, `availability`, `booking` to `stylelease_fyp` (Module 1 tables untouched; `alembic check` clean). Old `stylelease` database not accessed. The administrator account already exists (seeded by Khadija).
**Backend:** models `clothing_listing.py`, `listing_image.py`, `availability.py`, `booking.py`; `schemas/listing.py`; services `listing_service.py` (create, edit, publish with figure 5.5.3 missing-information check, remove refused with an active booking, undo), `listing_image_service.py` (3 to 8 photos, JPG/PNG, 8 MB, checked by content and full decode), `availability_service.py` (blocked ranges, booked-date conflict, row lock); `routes/listings.py` (`POST /listings`, `GET /provider/listings?status=&search=`, `GET/PATCH /listings/{id}`, `POST /listings/{id}/publish`, `DELETE /listings/{id}`, `POST /listings/{id}/restore` (new, for #271 undo), `POST /listings/{id}/images`, `DELETE /listings/{id}/images/{no}`, `GET /listings/{id}/images/{no}?k=` (photo file, the random file name is the key), `GET/PUT /listings/{id}/availability`); `deps.current_provider`; `storage/photos.py` takes a per-kind rule (profile photos keep their 5 MB JPG/PNG/WebP rule).
**Frontend:** provider shell and sidebar (Side board; unbuilt links hidden), `/provider/listings` (#267 to #276), `/provider/listings/new` and `/provider/listings/edit?listing=` (#277 to #298 without the AI step), `/provider/availability?listing=` (#299 to #306); `lib/api/listings.ts`, `lib/format.ts`, listing choices in `lib/options.ts`, board-local styles in `styles/listings.css`. TopNav: a provider's avatar now links to My listings (Nav board); customers unchanged.
**Choices made while building (tell Khadija, easy to change):** the edit page uses `?listing=` instead of `[id]` because the root layout's AuthProvider reads the path outside Suspense, which makes `next build` fail for any dynamic segment (F9 `outfits/[id]` will hit the same; fixing AuthProvider then is the real cure). "View listing" on #286 and the toast is replaced by "My listings" until the outfit page (F9) exists. Description is required to publish. The private "reason" select of #300 is left out (no column). "Save draft" is hidden when editing a live listing. Undo trusts the status the screen sends (Draft, Active only when complete, Flagged), so a removed flagged listing could be restored as Active within the 30 s; revisit at F20. Wizard and calendar reset on each fresh visit (Next.js keeps visited pages alive; keyed on `bfcacheId`).
**Verified by Claude Code** (test copies on ports 8011 and 3011 outside the repo, real MySQL, temporary `@check.stylelease.example` accounts and listings, all deleted; tables back to 0 rows, no files left in `uploads/listing`): Module 2 API 52/52 (401, 403 customer and other provider on every route, 404, 409 publish twice / booked / removed / too many or too few photos / overlapping or booked dates, 413, 415 renamed file / WebP / cut-off JPG, 422 negative, zero, fractional prices, unknown choices, past and reversed dates, missing information); browser 45/45 at 1280 px plus 390 px screenshots compared with ProvListings, AddListing, Availability and the mobile boards (#270, #277, #278, #282 to #287, #299 to #302, #452, #455, toasts #387 to #395 without the AI ones); Module 1 API 26/26 with a stand-in mail server (register, verify code, login, profile, location, preferences, measurements, photo, change password, forgot/reset, refresh, logout, provider boutique) and Module 1 browser 15/15 (guest pages, login error, guard, profile tabs, measurements save, admin login and 403 on provider pages, mobile). `tsc`, `eslint`, `next build` (14 routes), `compileall`, `alembic check`: clean. Screenshots deleted.
**Not checked:** real Gmail sending (stand-in server used). Khadija's running backend on port 8000 must be restarted to load the new routes.
**Git:** not committed (Khadija will test first).


### 2026-12-05 (PKT) · Khadija Rafique · Email confirmed working

**Asked:** none; Khadija reported that sign-up emails now arrive.
**Done:** removed the "real Gmail test" open question. Real Gmail sending of the verification code is confirmed by Khadija on her own laptop (not observed by Claude Code). Still open for Module 1: the admin seed (`ADMIN_*` in `backend/.env`, password must meet the new rule) and the role-based landing after login (waits for F9/F17/F18).
**Git:** committed and pushed to main ("Note email confirmed in progress log").

### 2026-12-05 (PKT) · Khadija Rafique · Login box, light photos, email diagnosis

**Asked:** put the login form in a proper box, taller so it does not look empty, and use light-coloured photos instead of the red ones; earlier: find why sign-up step 3 says "We couldn't send the email".
**Done:**
- `LoginPage.tsx`: the form sits in a `.card card-pr` box (max 560 px wide, centred, same brown filled frame as the Create account box); the jaali pattern on light beige now covers the whole login page, behind the photos and the box; the register page (steps 1 and 2) and the verify-email page have the same jaali background below the header, and the verify and "Email confirmed" boxes the same brown filled frame (`RegisterPage.tsx`, `VerifyEmailPage.tsx`); photo sizes kept as the original layout (Khadija asked to undo the smaller versions). `LoginPhotos.tsx`: white floral kurta, pale yellow suit and lilac lehenga instead of the red bridal photos; the "Why rent" card under the photos was removed; the unused `bridal.jpg` and `portrait.jpg` were removed.
- Account pages: `AuthHeader.tsx` centres the logo with the link at the right end (logo left on mobile; styles in `polish.css`); register step 2 (`DetailsForm.tsx`) sits in a `.card` box, "Change role" aligned with the heading, "Create account" centred (280 px), the "stored with secure hashing" note removed, and the box 640 px wide, centred, framed like the button: the strip between its two lines filled with the button brown and a gold inner line, inside white (`.card-pr` in `polish.css`).
- Verify email (step 3): six one-digit boxes (`components/ui/CodeBoxes.tsx`: typing moves on, Backspace goes back, paste and phone autofill fill all six; red on a wrong code, cleared when editing), then the full-width "Verify email" button, then "Didn't get the code? Resend code" (countdown while waiting), in a centred box 580 px wide; the "Wrong email?" line was removed. Browser checks 9/9 plus the error message seen in the screenshot (1280 and 390 px).
- Stronger password rule (DECISIONS): 8+ characters with capital, small letter, number and symbol, in `backend/app/core/passwords.py` and `frontend/src/lib/validation.ts`; one short red line under the field ("Needs: …"), green "Strong password" when met, no strength bar (`PasswordField.tsx`). API checked: weak passwords refused with 422 on register and reset-password; browser: message and colours checked while typing. Note: `ADMIN_PASSWORD` in `.env` must also meet the new rule before the admin seed runs.
- City is a free text box in sign-up and Profile > Personal information (DECISIONS); backend `clean_city` and frontend `cityError` accept any city name (letters, spaces, . - ', 2 to 60). Checked: API accepts "Multan", refuses "123"; browser shows the text box, empty-city message, no error after typing. The Profile tab was type-checked but not opened in the browser this time.
- `backend/app/services/email_service.py`: the failure log now names the step (`connect`, `starttls`, `login`, `send`) and the error type only; no credentials or addresses are logged.
**Email diagnosis so far:** from Claude Code's process, Gmail connection, STARTTLS (genuine Google certificate), login (AUTH PLAIN and AUTH LOGIN both 235), MAIL FROM and RCPT TO all succeed (stopped before DATA; nothing sent). A stale backend worker from Claude Code's earlier run (PID 9816) was holding port 8000 and was stopped. Khadija's own backend still logs `SMTPServerDisconnected`; the step-level log is in place, waiting for her next try to show which step fails.
**Verified by Claude Code:** login page at 1280 and 390 px and the empty-fields state (screenshots checked); `tsc`, `eslint`: clean. Screenshots deleted.
**Git:** committed locally ("Add landing page and polish account screens"), not pushed.

### 2026-12-05 (PKT) · Khadija Rafique · Sign-up error fix and landing hero change

**Asked:** "Create account" showed "We couldn't reach StyleLease"; landing hero should fill the side space with photos, drop the Mehndi/Baraat/Valima/Eid labels and show all kinds of dresses (casual, formal), not only bridal.
**Found:** MySQL (XAMPP) was not running. Every database call crashed with a bare 500 that has no CORS headers, so the browser could not read it and the page showed "couldn't reach". Restarted MySQL.
**Done:**
- `backend/app/core/errors.py`: a database connection error now returns 503 `DATABASE_UNAVAILABLE` ("The database is not running. Start MySQL in XAMPP and try again.") in the normal error shape, with CORS headers.
- 11 more Unsplash photos (kurtas, co-ords, lawn, formal suits, sharara) in `public/images/looks/`; `lib/looks.ts` has a mixed `RUNWAY` list.
- `LookRunway.tsx` rewritten: no rail and no labels; 13 photo slots across the full screen width (smaller and softer at the edges), auto-advance every 4 s (pauses on hover/focus, off with reduced motion), previous/next buttons beside the two buttons. `landing.css` updated. Wording widened: hero "for every occasion", announcement bar, footer, lend banner.
**Verified by Claude Code:** API: empty sign-up 422 with CORS; full sign-up with the database down → now 503 with CORS (was bare 500); with the database up → 503 `EMAIL_SEND_FAILED` shown on the page, no account row left behind. Browser: hero at 1920, 1280 and 390 px (screenshots checked), auto-advance, next button, no occasion labels, row reaches the screen edge (12/12). `tsc`, `eslint`, `next build`, `compileall`: clean. Test scripts and screenshots deleted.
**Not checked / open:** Gmail sending. From Claude Code's tools the connection to smtp.gmail.com closes right after STARTTLS (ports 587 and 25), before login; this may be the tool sandbox's network, not the laptop. Needs a check with the backend started from a normal terminal.
**Git:** committed locally ("Add landing page and polish account screens"), not pushed.

### 2026-12-05 (PKT) · Khadija Rafique · Photos and landing page (F1 part, Module 1 screens)

**Asked:** make the UI look modern with dummy pictures, and get Module 1 fully ready and running. Answers: decorative stock photos only (option A) and Module 1 screens plus the landing page (option B), recorded in `docs/DECISIONS.md`.
**Done:**
- 10 free Unsplash photos in `frontend/public/images/looks/`, listed in `src/lib/looks.ts`; `components/ui/LookPhoto.tsx` shows one inside the designed `.ph` frame with the gold inner line (`polish.css`).
- Photos added to the login panel (`LoginPhotos.tsx`), the register role cards (`RoleStep.tsx`) and onboarding "all set" (`AllSetStep.tsx`).
- Landing page at `/` (was a redirect to login): `features/landing/LandingPage.tsx`, `LookRunway.tsx` (occasion rail, runway with blurred neighbours, previous/next), `LandingSections.tsx` (five steps, "Every rental is protected", "For women and boutiques"); `components/layout/PublicNav.tsx`, `SiteFooter.tsx`; board styles in `styles/landing.css`. Signed-in users see the signed-in nav and links to their profile (#76).
**Verified by Claude Code** (dev servers on 3000 and 8000, local MySQL; one temporary account `landing.temp@check.stylelease.example` created in the database and deleted afterwards; no email sent): screenshots of landing (guest and signed in), login, register and "all set" at 1280 and 390 px compared with the Landing, Login, Register and Onboarding boards; browser checks 25/25 plus one recheck: occasion rail and previous/next change the look, every landing link returns 200, "Lend your outfits" opens sign-up with the provider role chosen, signed-in landing shows "Open my profile" and hides sign-up, onboarding skips through to "all set", all 8 landing photos load (the first run failed only because the lower photos load lazily; passed after scrolling). `tsc`, `eslint`, `next build` (10 routes): clean. Test scripts and screenshots deleted. No backend, database or API change.
**Plan check (F1):** landing #75/#76 without map and AI Studio done; public nav and footer done; help/FAQ/terms/privacy pages, become-a-provider page and the toast/dialog Escape checks are still open.
**Git:** committed locally ("Add landing page and polish account screens"), not pushed.
**Still open for Module 1:** admin seed (`ADMIN_EMAIL` in `backend/.env` still looks like a placeholder) and one real Gmail send to an approved address.

### 2026-12-05 (PKT) · Khadija Rafique · UI polish for Module 1 screens

**Asked:** refine the Module 1 frontend to look premium while keeping the colours, the brand, the backend and all features. Decisions (recorded in `docs/DECISIONS.md`): polish within the boards, keep Playfair Display + Jost, photos only in the login panel frames, commit Module 1 first (done: `99d7f37`, local only).
**Changed (frontend only):** new `styles/polish.css` (loaded from `globals.css` after `stylelease.css`): focused fields as the boards' `.in.foc` (brown line, soft beige ring; red ring on fields with an error), hover on fields, role cards, chips, provider-type switch and profile menu, a pressed state for buttons, a "not allowed" cursor on disabled buttons, one 180 ms transition everywhere (off with reduced motion), placeholder colour from the tokens, square Leaflet zoom buttons. Fixes: "WHY RENT" overlapped its text on the login panel (`LoginPhotos.tsx`); "Use my current location" is full width on onboarding as on #49 (`LocationFields.tsx`); the profile side card was narrower than the form below it on mobile (`ProfileSidebar.tsx`, menu styles moved to classes).
**Verified by Claude Code** (running dev server on 3000 with backend 8000, two temporary `@check.stylelease.example` accounts created in `stylelease_fyp` and deleted afterwards): screenshots at 1280 and 390 px of login, register, verify, forgot password, onboarding (all 4 steps) and every profile tab for customer and provider, compared with Login, Register, Onboarding, Profile and M1States boards; browser checks of focus, error focus, role card hover and select, button hover, menu current/hover/click, chip hover and press, location button width (12/12 passed). `tsc --noEmit`, `eslint`, `next build` (10 routes): clean. No backend, database or API change.
**Still open:** the login panel photo. No generated fashion image was found on this laptop (searched Desktop, Downloads, Pictures, Documents); the frames stay as the designed placeholder until the team supplies the photo file(s).

### 2026-12-04 (PKT) · Khadija Rafique · Module 1 recheck and one fix (not committed)

**Asked:** finish and recheck Module 1 from the current state; check routes, models against `stylelease_fyp`, environment settings, builds; fix errors; no schema or design changes.
**Checked:** all 19 `/api` routes registered; models match the live tables column by column (keys, foreign keys, unique email and phone; `alembic check` clean, revision `0001_module1_accounts`); frontend `NEXT_PUBLIC_API_URL=http://localhost:8000/api` matches backend `FRONTEND_ORIGIN=http://localhost:3000`.
**Fixed:** onboarding measurements, onboarding preferences and the profile Measurements tab loaded saved values after the fields appeared, so a value typed in the first moment (for example the height) was overwritten and lost. The fields now appear only after the saved values arrive (`MeasurementsStep.tsx`, `PreferencesStep.tsx`, `MeasurementsTab.tsx`, `TabActions.tsx`).
**Verified by Claude Code** (test copy of the backend on 8001 and frontend on 3001, real MySQL, stand-in mail server, `@check.stylelease.example` accounts deleted afterwards, tables back to 0 rows): API flows 32/32 (customer and provider registration, verification, login/logout/refresh, forgot/reset, profile, boutique details, location, photo, preferences, measurements, change password, error cases); browser flows 15/15 through the real website. `tsc`, `eslint`, `next build` (10 routes), `compileall`, `alembic check`: clean.
**Still open:** real Gmail sending (SMTP values in `.env` are placeholders; needs an approved recipient) and the admin seed (`ADMIN_*` placeholders). Module 1 is not marked Done until both are checked.


### 2026-12-04 (PKT) · Khadija Rafique · Module 1 built: F2, F3, F4, F5 (not committed)

**Asked:** complete Module 1 end to end (backend, frontend, MySQL), test it, no mock data, no real email without an approved recipient, do not touch the old `stylelease` database.
**Database:** `stylelease_fyp` with user `stylelease_app` (grants checked: only `stylelease_fyp.*`). Alembic was already at `0001_module1_accounts` (head); `alembic check` finds no difference between models and tables. No new migration was needed. The old `stylelease` database was not accessed.
**Backend added:** `app/core/security.py` (JWT, keyed hashes), `app/api/deps.py`, `app/api/session.py`, `app/api/routes/auth.py`, `app/api/routes/users.py`, `app/schemas/{rules,auth,user}.py`, `app/services/{account_service,otp_service,email_service,login_guard,profile_service}.py`, `app/storage/photos.py`; changed `config.py` (SMTP_STARTTLS, email check), `errors.py` (extra numbers, camelCase field names), `main.py` (routers), `.env.example`.
**Endpoints:** `POST /api/auth/register | verify-email | resend-code | login | refresh | logout | forgot-password | reset-password`; `GET/PATCH /api/users/me`; `PUT /api/users/me/location`; `GET/PUT /api/users/me/preferences`; `GET/PUT /api/users/me/measurements`; `POST /api/users/me/photo`; `GET /api/users/{id}/photo`; `POST /api/users/me/password`. New beyond the plan's table (needed by D2, D3): `resend-code` and the two photo routes.
**Frontend added:** pages `/login`, `/register`, `/register/verify`, `/forgot-password`, `/reset-password`, `/onboarding` (customers), `/profile` (tabs per role), `/profile/password`; `lib/api` client with in-memory access token and one refresh on 401; `lib/auth` (session restore, 30-minute idle logout with warning, guard, #465); UI pieces (toast, dialog, fields with show/hide password, chips, switch, Leaflet map); `globals.css` glue (link underline, select height, field alignment).
**Rules as built:** 6-digit code, 10 min, 5 wrong tries, resend after 60 s, 5 sends an hour; reset link single-use, 30 min; login lock 5 failures → 15 min (kept in server memory, cleared on restart); access token 15 min; refresh cookie httpOnly on `/api`, 30 days with "Keep me logged in", otherwise browser session with 30-minute idle logout; changing or resetting the password ends all other sessions.
**Verified by Claude Code** (test backend on port 8001 and frontend on 3001, real MySQL `stylelease_fyp`, emails to a local stand-in mail server; accounts `@check.stylelease.example`, all deleted afterwards; tables back to 0 rows):
- API: 95/95 checks: validation messages, admin role refused at sign-up, bcrypt hash and hashed OTP in the DB, duplicate email/phone 409, unverified login 403, wrong/expired/too many codes, resend limits, wrong password countdown and lock (429), remember-me cookie, refresh, 401 without or with forged token, own profile only, email/role cannot be changed, provider-only fields 403, location rounding, preferences and measurements ranges, delete measurements keeps preferences, photo PNG ok / fake image 415 / over 5 MB 413 / unknown 404, change password ends other sessions, forgot-password same reply for unknown email, reset link reuse and expiry refused, suspended user's open session 403, admin login, 404/405 shape, CORS only for the frontend origin.
- Browser (Playwright, 1280 px and 390 px screenshots compared with the boards): 53/53 checks covering #1 to #8, #17 to #24, #33 to #40, #49 to #53, #59 to #66, #384, #431, #432, #433, #436, #437, #465, toasts #380 to #386. Fixed during checks: empty sign-up was accepted (defaults now validated), lost click on "Save and continue" during the address lookup, log out going to `?next=` instead of #8, map crash when leaving the step, toasts covering the log-out button, input names including help text, select height, field alignment, link underline.
- `npx tsc --noEmit`, `npx eslint`, `npx next build` (10 routes), `python -m compileall`, `alembic check`: all clean.
**Not checked:** real Gmail delivery (no approved recipient yet); the admin seed script (ADMIN_* still placeholders).
**Next:** the open questions above; then commit Module 1 when Khadija is satisfied.


### 2026-12-04 (PKT) · Khadija Rafique · F0 backend environment (no database)

**Asked:** use Python 3.13; prepare (not run) the `stylelease_fyp` creation steps; create the venv, install requirements, check imports and the health endpoint without any database; no migrations, no seed; Module 1 only; do not commit.
**Done:**
- Python 3.13 recorded in `docs/DECISIONS.md` and updated in `CLAUDE.md` section 9, `README.md`, `docs/CONVENTIONS.md` (version only; stack unchanged).
- `backend/.venv` created with Python 3.13.3 (git-ignored); `requirements.txt` installed unchanged.
- `app/core/errors.py`: unknown routes and wrong methods now use the one error shape (`{"detail", "code"}`).
**Verified by Claude Code** (with throwaway settings in the process environment pointing at an unreachable address; no `.env` file, no database reached):
- `pip install -r requirements.txt` exit 0 on 3.13, no compatibility problems.
- Imports OK: FastAPI 0.128.0, SQLAlchemy 2.0.45, Alembic 1.17.2, Pydantic 2.14.4, PyMySQL 1.1.2, PyJWT 2.10.1, bcrypt 5.0.0, Pillow 12.1.0, Uvicorn 0.40.0; all app modules; metadata holds only `app_user`, `body_measurement`, `email_otp`; bcrypt hash and verify work.
- `alembic history`: one revision `0001_module1_accounts` (head). `alembic upgrade head --sql` (offline, prints SQL only) matches the approved schema.
- Uvicorn started; `GET /api/health` 200 `{"status":"ok"}`; unknown route 404 and wrong method 405 in the error shape; CORS allows only `http://localhost:3000`. Server stopped, temporary logs deleted.
- Not run: database creation, migration, admin seed (waiting for approval).
**Decisions:** Python 3.13 (Khadija, 4 Dec 2026).
**Plan check:** F0 still open: database connected, migration applied, seed run twice, tables checked against figure 5.4.
**Git:** not committed.
**Next:** Khadija approves and runs the `stylelease_fyp` steps and fills `backend/.env`; then `alembic upgrade head`, seed twice, health check with the real settings; then stage 2 (registration and email OTP, F2).

### 2026-12-04 (PKT) · Khadija Rafique · F0 foundation checks

**Asked:** pause; clean up the database decision; check the frontend and backend foundation and report, without any database work. Scope for now is Module 1 only (F0 setup parts, F2 to F5); no other module is started unless Khadija asks.
**Done:**
- `docs/DECISIONS.md`: one active entry, "ACTIVE DATABASE DECISION: MySQL only, database `stylelease_fyp`"; the duplicate MySQL lines are merged into it; the 1 Dec Supabase decision and the original A4 are kept, struck through, as superseded history.
- Removed the starter template's Next.js favicon (`src/app/favicon.ico`), the last template leftover. `layout.tsx` checked: only Playfair Display and Jost, no Geist imports, no duplicate JSX.
**Verified by Claude Code:** `npx tsc --noEmit` exit 0; `npm run lint` no problems; clean `npm run build` exit 0 (routes `/`, `/_not-found`); built CSS contains the board classes, tokens, font variables and the mobile container rules; `docs/design` unchanged in git and the copied CSS files are byte-identical to the originals; backend `compileall` exit 0. Not checked: backend imports and startup (packages are not installed yet because the venv waits for the Python version decision); database, migration, seed and health check (waiting for approval).
**Decisions:** active database decision wording (Khadija, 4 Dec 2026); Module 1 only for now.
**Plan check:** F0 items still open (database, migration, seed, health check).
**Git:** not committed.
**Next:** Khadija answers the Python version question and approves the database steps; then venv, `pip install`, import check, and only after approval `alembic upgrade head`.

### 2026-12-04 (PKT) · Khadija Rafique · F0 (Module 1 setup)

**Asked:** build Module 1 (registration with email OTP, login and roles, passwords, profile) on MySQL, step by step; stage 1 = minimum infrastructure.
**Done:**
- Recorded the 4 Dec decisions in `docs/DECISIONS.md` (MySQL final, database `stylelease_fyp`, old Supabase decision and A4 marked superseded, A1 to A4 confirmed, D2, D3 with OTP, D4, D6, D7, D8, D20, temporary landing) and the approved SRDS changes (new `EmailOtp` entity, `PENDING_VERIFICATION`, unique phone, nine new `User` attributes). Replaced Supabase wording in `CLAUDE.md`, `README.md`, `docs/CONVENTIONS.md`, `docs/PHASE-1-PLAN.md`, `.claude/commands/wrap-up.md`.
- `frontend/`: Next.js 16.5 (App Router, TypeScript, Tailwind 4), `lucide-react`, `leaflet`; design tokens and board classes copied unchanged to `src/styles/`, tokens mapped into the Tailwind theme, Playfair Display and Jost via `next/font/google`. `/` redirects to `/login` until F1.
- `backend/`: FastAPI app with `GET /api/health`, settings from `.env`, CORS, one error shape; SQLAlchemy models `User` (`app_user`), `BodyMeasurement`, `EmailOtp`; Alembic with migration `0001_module1_accounts` (Module 1 tables only; later modules add theirs); bcrypt helpers; `seed_admin.py`.
- The older database `stylelease` on this laptop (earlier work, 26 tables) is not used. Only its table list was read once, nothing changed.
**Verified by Claude Code:** frontend production build passes; backend files compile. Database, migration, seed and API not run yet (database not created, Python 3.12 not installed).
**Decisions:** see `docs/DECISIONS.md`, "Decisions for Module 1, 4 Dec 2026".
**Plan check:** F0 items still open until the database exists.
**Git:** not committed.
**Next:** Khadija creates `stylelease_fyp` and fills `backend/.env`; then create the venv, `pip install`, `alembic upgrade head`, run the seed twice, check `/api/health`; then stage 2 (registration and email OTP).

<!--
Copy this block for each new entry, newest first.

### YYYY-MM-DD HH:MM (time zone) · <team member> · <feature IDs>

**Asked:** what the user asked for, in one line.
**Done:**
- what was built or changed, with the main files
**Verified by Claude Code:** the screens and flows (compared with which PNGs) and endpoints checked, including access-denied cases. Say what passed, what failed and what was not checked. Keep screenshots out of the repository.
**Decisions:** any decision the user made (also recorded in docs/DECISIONS.md), or "none".
**Plan check:** acceptance criteria ticked; criteria still open.
**Git:** "not committed", "committed <short hash>: <message>", or "committed and pushed to <branch>".
**Next:** the very next step, so a new session can start from it.
-->

### 2026-12-01 (PKT) · Starter kit added · none

**Asked:** set up the project rules, progress log and Phase 1 plan for Claude Code, with the SRDS, every SRDS diagram, the design system and all screen designs.
**Done:**
- Added `CLAUDE.md`, `.claude/` (settings and the `/start` and `/wrap-up` commands), this file, `.gitignore`, `README.md`, and `docs/`: plan, decisions, conventions, screen index, the SRDS and proposal (PDF and text), all 19 SRDS diagrams as PNG with an index, the design system (tokens, component and screen CSS, guidelines, component previews) and all 50 design boards (PNG, static HTML, source).
- Phase 1 = Modules 1, 2, 7, 8, 9 (team decision, 1 Dec 2026). Stack: Next.js + TypeScript + Tailwind, FastAPI, Supabase (team decision, 1 Dec 2026).
**Verified by Claude Code:** nothing to check (no code). Cross-checked screen numbers, FR and UC numbers and figure references between the plan, screen index, diagram index and SRDS.
**Decisions:** see `docs/DECISIONS.md` ("Team decisions, 1 Dec 2026"). Assumptions A1 to A4 are waiting for confirmation. D1 to D21 are open.
**Plan check:** no features started.
**Git:** not committed (the kit is not a repository yet; see `README.md`).
**Next:** create the GitHub repository from this folder (README "Getting started"), run `/start`, confirm A1 to A4 and D20, then build F0.
