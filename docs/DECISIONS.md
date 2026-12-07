# StyleLease decisions

This file records what the team has decided and what is still open. Where a decision differs from the SRDS, the decision wins (see `CLAUDE.md` section 2).

**Rule for Claude Code:** never choose an open decision yourself. When a task depends on one, ask the user, show the options and the recommendation below, then record the answer here (date and who decided) and move it to "Decided". Ask only when the feature that needs it is being built.

## Decided

### Module 2 choices made while building, 7 Dec 2026
Accepted by Khadija Rafique on 7 Dec 2026 ("accept all"): the edit page stays at `/provider/listings/edit?listing=<id>`; a description is required to publish; blocking dates has no private reason (the ERD has no column for it); "Save draft" is hidden when editing a live listing. The undo of a removed flagged listing is revisited at F20 (nothing sets `FLAGGED` before moderation exists).

### F9 customer pages, 6 Dec 2026
Decided by Khadija Rafique on 6 Dec 2026, before F9 is built:
- **Outfit page address:** `/outfits/[id]`. AuthProvider no longer reads the path itself; a small `PathTracker` inside its own Suspense boundary reports it, so pages with a dynamic segment build (done and checked 6 Dec 2026).
- **Similar outfits** on the outfit page: other active outfits of the same category, newest first, at most 4 (no AI ranking).
- **"Choose dates to request"** stays hidden until F10; the outfit page shows the availability calendar only. The guest login gate (#434) comes with F10.
- **Landing after login:** customers go to the new Home page once F9 is built; providers and administrators keep Profile. This replaces the 4 Dec 2026 "every role lands on Profile" rule for customers only.

### Provider profile inside the provider sidebar, 6 Dec 2026
Decided by Khadija Rafique on 6 Dec 2026 (option B of three; the others were "provider lands on My listings" and "build F17 first"). Providers still land on Profile after login, but for a clothing provider the Profile page now sits inside the provider sidebar (Side board, "Profile & settings" active), so My listings, Add listing and Availability are one click away. On mobile the sidebar is hidden as on the boards and the normal top nav shows instead. Customers and administrators keep the top-nav Profile page. Dummy or stock photos stay out of the frontend (CLAUDE.md section 4).

### Module 2 listings (D5, D21, D2 extended), 6 Dec 2026
Decided by Khadija Rafique on 6 Dec 2026 ("sab recommended"). Khadija builds F6 to F8 in this session, although D20 lists Sara as the suggested owner.

- **D5, listing fields (option A, smallest set):** `ClothingListing` gets `name` (outfit name), `description`, `listingStatus` (`DRAFT`, `ACTIVE`, `BOOKED`, `FLAGGED`, `REMOVED`, figure 5.6), `handoverOptions` (`PICKUP`, `DELIVERY`) and `deliveryFee` (whole rupees, needed when delivery is offered). There is **one** `rentalPrice`, the price for 3 days (the 5- and 7-day prices of #283 are left out). Fabric and "Pieces included" are left out; providers write them in the description.
- **Colour:** the Details step (#282) gets a Colour dropdown, since the AI step (#281) that filled it is 8th semester (FR-013).
- **Occasions:** a listing can have several occasions, stored comma-separated in the ERD's single `occasion` column (no SRDS change).
- **Choice lists:** category Lehenga, Gharara, Sharara, Saree, Maxi, Anarkali, Formal suit, Kurta set; size XS, S, M, L, XL; colour Red, Maroon, Pink, Peach, Mustard, Gold, Green, Blue, Purple, Black, White, Beige, Silver, Multi; occasion Mehndi, Dholki, Nikkah, Baraat, Valima, Eid, Party, Formal, Casual.
- **Rental rules panel (#299) left out** (no minimum rental, gap or "days ahead" columns). The Availability page keeps the calendar and "Bookings this month".
- **`booking` table created now** with exactly the ERD columns (`booking_id`, `customer_id`, `listing_id`, `start_date`, `end_date`, `handover_option`, `booking_status`), so the listing rules that depend on bookings (remove refused, booked days, edit notice) are real. Rows are created from F10 on.
- **D2 extended:** listing photos are stored like profile photos in `backend/uploads/` (random names, checked by content), served only through the API.
- **D21:** display codes (`SL-L-0012`) are formatted from the numeric IDs, not stored.

### City typed freely, 5 Dec 2026
Decided by Khadija Rafique on 5 Dec 2026. Replaces the fixed list (Wah Cantt, Islamabad, Rawalpindi, Lahore).

- Sign-up and Profile > Personal information use a text box for the city instead of a dropdown. Any city is accepted: letters with spaces, dots, hyphens or apostrophes, 2 to 60 characters (`clean_city` in `backend/app/schemas/rules.py`, `cityError` in `frontend/src/lib/validation.ts`). Extra spaces are removed before saving. No schema change (`city` stays `VARCHAR(60)`).

### Stronger password rule, 5 Dec 2026
Decided by Khadija Rafique on 5 Dec 2026. Replaces the earlier rule "8+ characters with a number".

- Every new password (sign-up, reset, change password, admin seed) needs 8+ characters with a capital letter, a small letter, a number and a symbol. Checked in `backend/app/core/passwords.py`; the frontend repeats the same checks in `frontend/src/lib/validation.ts`.
- Under the password field the screen shows one short line, red until the password is strong, naming what is missing (for example "Needs: capital letter, symbol"), then green "Strong password". No strength bar. Logging in is not affected: older passwords still work.

### Decorative photos and landing page, 5 Dec 2026 (later the same day)
Decided by Khadija Rafique on 5 Dec 2026. Widens the photo exception below.

- **Decorative stock photos allowed (option A):** free photos under the Unsplash License, stored in `frontend/public/images/looks/` and listed in `frontend/src/lib/looks.ts`. They may appear only in decorative frames: the login panel (#1), the register role cards (#17), onboarding "all set" (#53) and the landing page (#75, #76). They show occasions, never outfits for rent, so they carry no price, provider or distance. Profile photos, avatars and every outfit, condition and review photo still come only from users' uploads.
- **Hero runway changed (Khadija, same day):** the occasion rail and the Mehndi/Baraat/Valima/Eid labels are removed; the photo row spans the full screen width and moves on by itself; the photos mix everyday, formal and festive wear, not only bridal. Wedding-only wording on the landing page, announcement bar and footer is widened to "every occasion".
- **Landing page built now (option B):** `/` shows the landing page instead of redirecting to login. It follows #75 without the search bar, the hyperlocal map and AI Studio (8th semester). The AI Studio band holds a "Every rental is protected" section about Phase 1 features (deposit, condition photos, reviews). Links go only to pages that exist; the other links of the Nav and Foot boards are added with their features.

### UI refinement, 5 Dec 2026
Decided by Khadija Rafique on 5 Dec 2026.

- **Polish within the boards:** each screen keeps its board's layout and text. The refinement fixes places where the app differs from the PNGs and adds the interaction states the static boards cannot show (hover, focus, pressed, disabled, short transitions). These live in `frontend/src/styles/polish.css`; `stylelease.css` stays an unedited copy of the boards' styles.
- **Fonts unchanged:** Playfair Display (headings) and Jost (text).
- **Photos, one exception to CLAUDE.md section 4:** fashion photos may be shown in the decorative photo frames of the login panel (#1) only. Profile photos, avatars and every outfit photo still come only from users' uploads. The photo file itself is still to be supplied by the team.

### Decisions for Module 1, 4 Dec 2026
Decided by Khadija Rafique on 4 Dec 2026. These replace any earlier decision they conflict with.

- **ACTIVE DATABASE DECISION: MySQL only, database `stylelease_fyp`.** This is the only active database decision in this file. Each team member runs a local XAMPP MySQL server on their own laptop (XAMPP ships MariaDB 10.4, which is MySQL-compatible); Sara configures her own local database separately, and data is not shared between the laptops. MySQL is used only as the database: login, passwords and roles are done in FastAPI (JWT and bcrypt), so the code matches the SRDS diagrams (`User.login()`, `register()`, role-based access). Tables are created only through Alembic migrations. Supabase and PostgreSQL are not used anywhere. The older database named `stylelease` on Khadija's laptop belongs to earlier work and must never be accessed, queried, inspected, changed or deleted. This supersedes the 1 Dec Supabase decision and the original A4 (both kept below as history).
- **Assumptions A1, A2 and A3 confirmed.** A4 is replaced by the active database decision above.
- **D20 ownership:** keep the proposal split (the plan's suggested owners). Module ownership does not change.
- **D3 email (option A, with codes):** Gmail SMTP, configured only through `backend/.env`. Email verification uses a **six-digit code** (OTP) instead of the designed link: screen #24 is adapted to a six-digit input with countdown, resend and error messages, and success uses the #38 card style. Codes are stored hashed in a new `email_otp` table with expiry, attempt and resend limits. Accounts start as `PENDING_VERIFICATION` and become `ACTIVE` after verification. Real test emails only go to a recipient address the user has given and approved.
- **Password reset:** the email link as designed (#33 to #38), single-use, valid for 30 minutes, stored hashed in the same `email_otp` table.
- **D4 login extras:** build "Keep me logged in" and a 15-minute lock after five failed login attempts (#5). Device management and delete account are left out for now.
- **D2 images (profile photo for now):** local backend storage in `backend/uploads/` (not in git), with type and size checks, served only through the API.
- **D6 and D8 profile fields:** `User` gets `city`, `profile_photo`, `provider_type`, `boutique_name`, `about`, `pickup_address`, `handover_options`, `latitude`, `longitude`; `phone` becomes unique.
- **D7 preferences:** stored as JSON inside `BodyMeasurement.preferredStyle`. The shoulder measurement (#52, #62) is left out.
- **Python version:** 3.13 for the backend (decided by Khadija, 4 Dec 2026; Sara needs Python 3.13 on her laptop as well). Only the version changes; the stack stays FastAPI, SQLAlchemy 2, Alembic, Pydantic v2.
- **Landing after login (temporary):** customers and providers go to their Profile page until the customer home (F9) and provider dashboard (F17) exist. Features that are not built yet are hidden.

### Team decisions, 1 Dec 2026
Decided by the team (Sara Tariq and Khadija Rafique) on 1 Dec 2026. These replace any earlier decision they conflict with.

- **Phase 1 scope (7th semester):** Modules 1, 2, 7, 8 and 9 of the proposal. That is: User Registration and Profile Management (FR-001 to FR-010), Clothing Listing and Management (FR-011 to FR-018), Rental Booking and Handover Management (FR-041 to FR-051), Reviews and Notifications (FR-052 to FR-058), and Admin Management and Reports (FR-059 to FR-065). Use cases UC-01, UC-02, UC-07, UC-08 and UC-09.
- **Not in Phase 1:** Modules 3 (except what A2 below allows), 4, 5, 6 and 10: search filters and the nearby map, AI clothing attribute detection, style match, skin undertone, virtual try-on (FR-019 to FR-023, FR-025 to FR-040, FR-066 to FR-070; UC-03, UC-04, UC-05, UC-06, UC-10).
- **Stack:** Next.js (React, App Router) with TypeScript and Tailwind CSS for the frontend, exactly as SRDS sections 2.5 and 3.3.3 and the deployment diagram (figure 5.2) say. Python with FastAPI for the backend.
- ~~**Database: Supabase** (hosted PostgreSQL). The SRDS says "MySQL or PostgreSQL", so Supabase needs no SRDS change. This replaces the earlier "MySQL only" decision.~~ **SUPERSEDED on 4 Dec 2026 (history only). Active: "ACTIVE DATABASE DECISION" above.**
- **No Docker,** containers or Compose files anywhere in the project.
- **Roles:** one role per account, using the SRDS names: Customer, Clothing Provider, Administrator. Users pick Customer or Clothing Provider at registration (FR-002). Administrator accounts are never created through sign-up; the setup creates the first one from `.env`.
- **Payments:** sandbox (test) mode only. Rent and the refundable security deposit are paid together online; the platform holds the deposit until the return is checked ("deposit settled" in figure 5.6). Which gateway: D1.
- **Notifications:** in-app only (notification list and bell). Email for notifications is not used. Email for account messages (verification, password reset) is D3.
- **Location:** OpenStreetMap (Leaflet map, Nominatim geocoding). In Phase 1 location is only entered and saved (FR-007); nearby search is 8th semester.
- **Accessory recommendations (FR-036):** recommended to drop from the SRDS. Not in Phase 1 either way.

### Assumptions made by Claude, 1 Dec 2026 (confirmed by Khadija Rafique, 4 Dec 2026)

- **A1 Testing:** Claude Code verifies everything itself and no test files are kept in the project (the same rule as the MCDSS starter kit this kit is modelled on). Details: `docs/CONVENTIONS.md` section 3. The user is never given test steps.
- **A2 Browsing in Phase 1:** customers need a way to reach an outfit, and search is Module 3. Phase 1 therefore builds a simple browse page (all active outfits, newest first, with paging and a text search on the outfit name) and the outfit detail page, from the designed boards. The filter panel, sorting by distance, the map, match scores and every AI element stay out until the 8th semester. Exact parts: F9 in `docs/PHASE-1-PLAN.md`.
- **A3 Styling:** Tailwind CSS is set up as the SRDS says. The design tokens are put into the Tailwind theme, and the designed screen classes (`docs/design/stylelease-screens.css`, the same file the boards use) are copied once into the frontend as a global stylesheet. Screens are built with those classes so they match the boards exactly; Tailwind utilities are used only for small layout glue. No other UI or component library.
- ~~**A4 Supabase use:** Supabase is used only as the hosted PostgreSQL database (and possibly for file storage, D2). Login, passwords and roles are done in FastAPI (JWT and bcrypt), not with Supabase Auth, so the code matches the SRDS diagrams (`User.login()`, `register()`, role-based access).~~ **SUPERSEDED on 4 Dec 2026 (history only). Active: "ACTIVE DATABASE DECISION" above.**

### How Claude Code plans to apply these decisions
These details follow from the decisions above. The user has not confirmed them separately; say so when they first matter.

- **Tables follow the ERD (figure 5.4)** in snake_case. `User` becomes the table `app_user`, because `user` is a keyword in MySQL. The ERD's `Password` attribute is stored as `password_hash` (FR-010).
- **Derived attributes are not stored:** `ClothingListing./avgRating` (average of the listing's review ratings) and `Booking./totalAmount` (rent plus deposit, plus any agreed extras) are calculated when read, because the class diagram marks them derived with `/`.
- **Weak entities** use composite keys as drawn: `body_measurement (user_id, measurement_no)`, `listing_image (listing_id, image_no)`, `clothing_attribute (listing_id, attribute_no)`, `availability (listing_id, slot_no)`, `condition_photo (booking_id, photo_no)`, `skin_analysis (user_id, analysis_no)`.
- **Status values** are stored in UPPER_SNAKE_CASE and come only from figure 5.6:
  - booking: `PENDING_APPROVAL`, `ACCEPTED`, `PAYMENT_PENDING`, `CONFIRMED`, `RENTAL_ACTIVE`, `RETURNED`, `DAMAGE_REPORTED`, `DISPUTE_UNDER_REVIEW`, `DISPUTE_RESOLVED`, `COMPLETED`, `REVIEW_SUBMITTED`, `REJECTED`, `CANCELLED`. "Rental Requested" in figure 5.6 is the moment the request is checked; if the outfit is unavailable nothing is saved and the customer sees "Item unavailable" (figure 5.5.8, UC-07 alternative flow). Figure 5.6 draws this as Rental Requested → Rejected; confirm with the user at F10 that not saving the refused request is acceptable.
  - listing (`listing_status`, D5): `DRAFT`, `ACTIVE`, `BOOKED`, `FLAGGED`, `REMOVED`.
  - account: `PENDING_VERIFICATION`, `ACTIVE`, `SUSPENDED`.
  - role: `CUSTOMER`, `CLOTHING_PROVIDER`, `ADMINISTRATOR`.
  - handover option: `PICKUP`, `DELIVERY`. Condition photo type: `BEFORE`, `AFTER`.
- **Display codes** in the designs (`SL-L-2287` for a listing, `SL-B-1093` for a booking, `D-031` for a dispute) are formatted from the numeric IDs, not stored (D21, confirmed 6 Dec 2026).
- **Deletes:** a provider "removing" a listing sets its status to `REMOVED` (figure 5.6 has a Removed state, and #452 says past bookings and reviews are kept). Nothing that has bookings is hard-deleted.
- **Auth:** short-lived access token plus a refresh token in an httpOnly cookie, both issued by FastAPI. Session expires after 30 minutes without activity, with the warning toast #384 two minutes before (designs #7, #384, #432). The backend checks role, ownership and account status on every protected route.
- **Setup:** Python 3.13, SQLAlchemy 2 and Alembic against local MySQL (PyMySQL driver), Pydantic v2, PyJWT, bcrypt. Node.js 20 or later, Next.js App Router, TypeScript, Tailwind CSS, `lucide-react` icons, fonts Playfair Display and Jost through `next/font/google`.

## Open decisions (ask before building anything that depends on them)

"SRDS impact" says whether an option needs the SRDS to change. The team wants as few SRDS changes as possible, so options with no impact are preferred where they work. Where an option needs a new attribute, it is the smallest addition that keeps the designed screen working; the team then adds it to the class diagram (5.3) and ERD (5.4).

| ID | Question | Options | Recommendation | SRDS impact | Needed by |
| --- | --- | --- | --- | --- | --- |
| D1 | Which sandbox payment gateway? The designs show card (#187) and mobile wallet (#188). | Safepay sandbox (Pakistani, card), JazzCash or Easypaisa sandbox (wallet), Stripe test mode (card only, account must be in a supported country) | Safepay sandbox behind one small adapter in `backend/app/payments/`, so it can be swapped. Keys in the server `.env` only. If wallet sandbox access is not available, show the mobile wallet option as disabled with "Coming soon", after asking. | None (FR-045 and the deployment diagram already name a payment gateway) | F11 |
| D9 | Timestamps the designs rely on but the ERD lacks: when a user registered ("New customer registered", #319), when a listing was created, when a booking was requested (24-hour reply limit, #307), when it was accepted (12-hour payment window, #191, #450), when it was returned (24-hour return check, #310). | Add a created time to each table that needs it, or derive from other records, or drop the time rules | Try deriving first (for example, payment time from `Payment.paymentDate`). Ask for each one that cannot be derived. | New attributes if added | F2, F10, F11, F13 |
| D10 | Booking request extras: customer note (#307), reject reason shared with the customer (#451), cancel reason (#443), the 24-hour auto-expiry of unanswered requests and the 12-hour payment window. | Store them (new attributes), or leave them out | Ask. The reject reason is the most useful to the customer. | New attributes if added | F10, F11, F12 |
| D11 | Payment details the ERD's `Payment` lacks: a payment status (succeeded or failed) and the gateway's transaction reference; deposit status values. | Add `paymentStatus` and a transaction reference, or keep only a `Payment` row for a successful payment (failure leaves the booking in `PAYMENT_PENDING`) | Keep a `Payment` row only for success and keep failures out (no SRDS change), unless the gateway needs its reference stored to process refunds; ask at F11 once the gateway is chosen. Deposit status values: `HELD`, `REFUNDED`, `PARTLY_REFUNDED`. | None, or new attributes | F11, F14 |
| D12 | Damage and dispute extras: amount claimed from the deposit (#311), damage photo (#311, #446), the customer's response (#447, #359), the admin's split of the deposit (#360, #459). The ERD's `DamageReport` has description, status, resolution, reportedBy, resolvedBy. | Store them (new attributes), or put the amounts and response inside `description`/`resolution` text | Ask. The claimed amount and the split decide how much of the deposit is refunded, so storing them as numbers is safer. | New attributes if stored | F14 |
| D13 | "Report this listing" (#448) and the admin's reported-listings queue (#335 to #339): who reported, why, when. The ERD has no place for a listing report. | A small new entity (listing report), or reuse `Notification` sent to admins, or only let admins flag listings themselves | Ask. FR-063 ("reported or inappropriate listings") and figure 5.6 ("Listing reported" → Flagged) need some record of the report. | New entity, or none | F20 |
| D14 | Platform activity feed and activity log (#319, #370), FR-062. The ERD has no activity table. | Derive the feed from existing records (bookings, payments, listings, damage reports), or add an activity log entity | Derive, if D9 gives the needed timestamps; ask first. | None if derived | F18, F22 |
| D15 | Review photos: the designs allow several photos (#241); the ERD has one `reviewImage`. Provider rating (#253, FR-055) is not stored anywhere. | One photo only (matches the ERD), or several photos (new entity or JSON list) | One photo (no SRDS change). Provider rating is calculated from the reviews of that provider's listings. | None for one photo | F16 |
| D16 | How are rental and return reminders sent (FR-057, #231)? | A scheduled job inside the FastAPI process (APScheduler) that creates `Notification` rows, or create them when the user next opens the app | Scheduled job, running every 15 minutes. | None | F15 |
| D17 | Figure 5.5.8 (sequence for rental booking) goes straight from `requestBooking` to `processPayment` with no provider decision, but UC-07 (step 5), FR-044, figure 5.6 (Pending Approval → Accepted) and figure 5.7 (Provider Accepts?) all include the provider accepting or rejecting first. | A: build the provider decision (UC-07, figures 5.6 and 5.7), and the team adds the accept/reject step to figure 5.5.8. B: follow figure 5.5.8 as drawn. | A: three documents agree on it and the designs (#307, #450, #451) are built for it. | A: figure 5.5.8 needs the accept/reject step | F10 |
| D18 | Admin suspend (#328, #457): the designs ask for a reason ("logged, sent to user") and hide the suspended provider's listings. | Store the reason (new attribute) or send it only as a notification; hide listings by query or by status | Send the reason as a `Notification` to the user (no new attribute); hide a suspended provider's listings in every customer query. | None | F19 |
| D19 | Public site contact form (#81 to #83). No FR or ERD entity covers it. | Leave it out of Phase 1, or send the message by email (needs D3) | Leave it out; keep the help, FAQ, terms and privacy pages (static text). | None | F1 |

## SRDS changes (kept to the minimum)

The team wants to change the SRDS as little as possible. Claude Code keeps this list current and never adds to it without the team's approval (see `CLAUDE.md` section 2). Editing the SRDS itself is the team's job.

### Already covered by the SRDS (no change needed)
- **The database choice:** sections 2.5 and 3.3.3 allow "MySQL or PostgreSQL", so the active MySQL decision needs no SRDS change.
- **Next.js, TypeScript, Tailwind CSS, FastAPI:** sections 2.5, 3.3.3 and figure 5.2.
- **Admin accounts not created through sign-up:** FR-002 only offers Customer or Clothing Provider.
- **Provider removes a listing but its bookings and reviews stay:** figure 5.6 (Removed state).
- **Foreign keys** `Booking.Customer_ID`, `Booking.Listing_ID`, `ClothingListing.Provider_ID`: drawn in the ERD (figure 5.4). The class diagram (5.3) shows them as associations, which is normal for a class diagram.

### Changes the SRDS does need (only if the matching decision chooses them)
1. **Figure 5.5.8:** add the provider accept/reject step (D17, option A).
2. **New attributes or entities** chosen in D5, D9, D10, D11, D12, D13 and D14. Each is added to this list, with the exact attribute names, when the team decides it.

### SRDS changes approved (add to figures 5.3 and 5.4)
Approved by Khadija Rafique, 4 Dec 2026, for Module 1:
- **New entity `EmailOtp`** (table `email_otp`): `otpId` (PK), `userId` (FK to User; a User has 0..* EmailOtp), `purpose` (`VERIFY_EMAIL` or `RESET_PASSWORD`), `codeHash`, `expiresAt`, `attempts`, `sendCount`, `lastSentAt`, `usedAt`. Holds email verification codes and password reset links, hashed, with expiry and attempt limits.
- **`User.accountStatus`:** new value `PENDING_VERIFICATION` (D3).
- **`User.phone`:** unique.
- **New `User` attributes:** `city`, `profilePhoto`, `providerType` (`INDIVIDUAL` or `BOUTIQUE`), `boutiqueName`, `about`, `pickupAddress`, `handoverOptions`, `latitude`, `longitude` (D6, D8).

Approved by Khadija Rafique, 6 Dec 2026, for Module 2 (D5):
- **New `ClothingListing` attributes:** `name`, `description`, `listingStatus` (`DRAFT`, `ACTIVE`, `BOOKED`, `FLAGGED`, `REMOVED`), `handoverOptions` (`PICKUP`, `DELIVERY`), `deliveryFee`. `rentalPrice` is the price for 3 days; `occasion` may hold several occasions.

### Known SRDS issues to fix (not caused by Phase 1)
- **Section 3.3.1 User Interfaces** still has the template "TO DO" text.
- **Figure numbering:** the sequence diagrams are under section headings 5.4.1 to 5.4.10 but captioned Figure 5.5.1 to 5.5.11; the state machine is under section 5.5 but captioned Figure 5.6; the activity diagram is under 5.6.1 and captioned Figure 5.7. The list of figures uses the captions. This kit uses the captions.
- **Section 2.3 and UC-10** say try-on uses body measurements; IDM-VTON works from images. Clarify the role of measurements before the 8th semester.
- **FR-036** (accessories): recommended to drop.
