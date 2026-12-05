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
| F1 | App shell, public pages and design base | Both | Not started | |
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

- Khadija: real Gmail test. Add the Gmail address and App Password to `backend/.env`, and give an email address you approve as the test recipient. Until then, sign-up and "Forgot password" were only checked against a local stand-in mail server (no real email was sent).
- Khadija: fill in `ADMIN_*` in `backend/.env` so the admin seed can be run and checked twice (F0).
- Khadija: confirm the choices Claude made where the documents give no values (all easy to change): cities (Wah Cantt, Islamabad, Rawalpindi, Lahore, as on #18); measurement ranges (height 120 to 200 cm; bust 26 to 56, waist 20 to 50, hips 28 to 60 in); sizes XS to XL; budgets (under 3,000 / 3,000 to 8,000 / 8,000 to 15,000 / over 15,000 PKR).
- Khadija: confirm the copy changes that remove 8th-semester wording (AI studio, try-on, distances, "16 outfits within 5 km", undertone note) and two small changes: the reset page says "8 characters, with a number" (the board says "and a capital letter", which the agreed rule does not require), and Security shows "Changing it logs you out of other devices" instead of "Last changed 3 months ago" (the ERD has no date for that).
- Khadija: the OpenStreetMap map tiles show some place names in Urdu script (OSM's local names). CLAUDE.md says no Urdu text in the UI. Options: keep OSM tiles (they are map data, not our text), or switch to an English-label tile style (needs another tile provider; ask before choosing one).
- Khadija: supply the fashion photo file(s) for the three login panel frames (bridal lehenga, gharara, Eid suit on the board). Approved on 5 Dec 2026, but no image was found on the laptop.
- Khadija: F3 "Role detection" and the login gate #434 wait for F9/F17/F18 and F10. Until then every role lands on Profile (decision of 4 Dec 2026).

## Log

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
