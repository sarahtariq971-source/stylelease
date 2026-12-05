# StyleLease progress log

Claude Code updates this file at the end of every prompt that changes code or docs. Anyone starting a new session pulls the repository and reads it first.

The team works one person at a time. This file is committed together with the code it describes, so after `git pull` the next person (and their Claude Code) continues exactly where the last one stopped.

- Newest entry goes **at the top** of the log.
- Keep each entry short and factual. Link files and summarise what was verified; do not paste code.
- The status table below is kept current (update it in the same edit).

## Current status

| # | Phase 1 feature (see docs/PHASE-1-PLAN.md) | Suggested owner | Status | Last touched |
| --- | --- | --- | --- | --- |
| F0 | Project setup and tooling | Both | In progress (Module 1 tables migrated; admin seed not run yet) | 2026-12-04 |
| F1 | App shell, public pages and design base | Both | In progress (landing page, public nav, footer done; help pages and become-a-provider page not started) | 2026-12-05 |
| F2 | Registration with role | Khadija | In progress (built and checked; see open questions) | 2026-12-04 |
| F3 | Log in, log out, sessions and role-based access | Khadija | In progress (built and checked; see open questions) | 2026-12-04 |
| F4 | Password change and recovery | Khadija | In progress (built and checked; see open questions) | 2026-12-04 |
| F5 | Onboarding and profile | Khadija | In progress (built and checked; see open questions) | 2026-12-04 |
| F6 | Add and edit a listing | Sara | Not started | |
| F7 | My listings, remove and ownership | Sara | Not started | |
| F8 | Availability calendar | Sara | Not started | |
| F9 | Customer home, browse and outfit detail | Khadija | Not started | |
| F10 | Rental request, accept and reject | Sara | Not started | |
| F11 | Payment and security deposit (sandbox) | Sara | Not started | |
| F12 | My rentals, rental detail, cancel and history | Sara | Not started | |
| F13 | Handover and return with condition photos | Sara | Not started | |
| F14 | Damage reports and disputes | Sara | Not started | |
| F15 | Notifications and reminders | Khadija | Not started | |
| F16 | Reviews, ratings and provider profile | Khadija | Not started | |
| F17 | Provider dashboard | Sara | Not started | |
| F18 | Admin dashboard and platform activity | Sara | Not started | |
| F19 | Admin users and roles | Sara | Not started | |
| F20 | Listing reports and moderation | Sara | Not started | |
| F21 | Admin booking monitor | Sara | Not started | |
| F22 | Admin reports | Sara | Not started | |
| F23 | Global states, hardening and demo | Both | Not started | |

Status values: Not started, In progress, Blocked (say on what), Done (all acceptance criteria met and verified by Claude Code).

## Open questions waiting for the team

List anything Claude Code asked that has not been answered yet. Remove it once the answer is in `docs/DECISIONS.md`.

- Khadija: fill in `ADMIN_*` in `backend/.env` so the admin seed can be run and checked twice (F0).
- Khadija: confirm the choices Claude made where the documents give no values (all easy to change): measurement ranges (height 120 to 200 cm; bust 26 to 56, waist 20 to 50, hips 28 to 60 in); sizes XS to XL; budgets (under 3,000 / 3,000 to 8,000 / 8,000 to 15,000 / over 15,000 PKR).
- Khadija: confirm the copy changes that remove 8th-semester wording (AI studio, try-on, distances, "16 outfits within 5 km", undertone note) and two small changes: the reset page says "8 characters, with a number" (the board says "and a capital letter", which the agreed rule does not require), and Security shows "Changing it logs you out of other devices" instead of "Last changed 3 months ago" (the ERD has no date for that).
- Khadija: the OpenStreetMap map tiles show some place names in Urdu script (OSM's local names). CLAUDE.md says no Urdu text in the UI. Options: keep OSM tiles (they are map data, not our text), or switch to an English-label tile style (needs another tile provider; ask before choosing one).
- Khadija: F3 "Role detection" and the login gate #434 wait for F9/F17/F18 and F10. Until then every role lands on Profile (decision of 4 Dec 2026).

## Log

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
