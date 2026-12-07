# StyleLease code conventions

How code is organised, written and checked. `CLAUDE.md` has the short version; this file has the detail. The tools follow `docs/DECISIONS.md`.

## 1. Repository layout

One repository with the frontend and backend side by side. It contains no test files, fixtures, test scripts or test runner setup (section 3).

```
stylelease/
├── CLAUDE.md                 rules for Claude Code
├── PROGRESS.md               progress log, updated every prompt
├── README.md                 how to install and run
├── docs/                     plan, decisions, SRDS, design (this folder)
├── frontend/
└── backend/
```

### Frontend (Next.js App Router, TypeScript, Tailwind CSS)

```
frontend/
├── package.json
├── next.config.ts
├── tsconfig.json
├── .env.example              NEXT_PUBLIC_API_URL
├── public/                   favicon only (no outfit or sample photos, ever)
└── src/
    ├── app/                  routes (App Router)
    │   ├── layout.tsx        fonts, global CSS, providers
    │   ├── (public)/         landing, how-it-works, become-a-provider, terms, privacy, browse, outfits/[id], providers/[id]
    │   ├── (auth)/           login, register, forgot-password, reset-password
    │   ├── (customer)/       home, onboarding, rentals, rentals/[id], notifications, profile
    │   ├── (provider)/       provider/dashboard, provider/listings, provider/listings/new, provider/listings/edit (?listing=, see PROGRESS 6 Dec 2026), provider/availability, provider/requests
    │   ├── (admin)/          admin, admin/users, admin/listings, admin/bookings, admin/disputes, admin/reports
    │   └── not-found.tsx, error.tsx, global-error.tsx
    ├── lib/
    │   ├── api/              one file per backend resource: auth.ts, listings.ts, bookings.ts ...
    │   │   └── client.ts     fetch wrapper: base URL, access token, refresh, error shape
    │   ├── auth/             auth context, session timer, useAuth hook, role guard
    │   ├── format.ts         dates, PKR prices, display codes (SL-L-, SL-B-, D-)
    │   └── validation.ts     shared form rules (phone, password, dates)
    ├── components/
    │   ├── ui/               design-system pieces: Button, Input, Chip, Badge, Dialog, Toast, Ornaments, PhotoFrame ...
    │   └── layout/           TopNav, Footer, Sidebar, AuthLayout, DashboardLayout
    ├── features/             one folder per area, holding its page sections and pieces
    │   ├── accounts/         register, login, onboarding, profile
    │   ├── listings/         wizard, my-listings, availability
    │   ├── browse/           home, browse, outfit-detail
    │   ├── bookings/         request, checkout, rentals, rental-detail, handover, damage
    │   ├── reviews/
    │   ├── notifications/
    │   └── admin/            dashboard, users, listings, bookings, disputes, reports
    └── styles/
        ├── globals.css       Tailwind import, @theme tokens, imports the two files below
        ├── tokens.css        copy of docs/design/tokens.css
        └── stylelease.css    copy of docs/design/stylelease-screens.css (the boards' classes)
```

- `app/` files stay thin: they read route params and render a feature component.
- Name components after the design: `LoginPage` (#1), `RentalDetail` (#209 to #218). Put the screen numbers in a comment at the top of the file.
- Server data is fetched from FastAPI only. Next.js route handlers and server actions are not used for business logic, so all rules stay in the backend (figure 5.2: the browser talks to the Application Server).
- Styling (assumption A3): build screens with the classes from `stylelease.css` so they match the boards; use Tailwind utilities only for small layout glue; colours, fonts and spacing come from tokens, never hard-coded values. No other CSS framework, CSS-in-JS or UI component library.
- Icons: `lucide-react`, outline, stroke width 1.5, 20 px in navigation and 24 px in feature rows, colour `primary` (design guidelines). A liked heart is filled `pop-red`.

### Backend (FastAPI, Python 3.13)

```
backend/
├── pyproject.toml            or requirements.txt (ask at F0)
├── .env.example
├── alembic.ini
├── alembic/versions/         one migration per schema change
└── app/
    ├── main.py               creates the app, mounts routers under /api, CORS, error handlers
    ├── core/                 config.py (settings from .env), security.py (JWT, bcrypt), errors.py
    ├── db/                   session.py, base.py
    ├── models/               SQLAlchemy models following the ERD: app_user.py, clothing_listing.py, booking.py ...
    ├── schemas/              Pydantic request and response models, one file per resource
    ├── api/
    │   ├── deps.py           current_user, require_role, require_owner
    │   └── routes/           auth.py, users.py, listings.py, bookings.py, payments.py, reviews.py, notifications.py, admin_*.py
    ├── services/             business rules: account_service.py, listing_service.py, availability_service.py, booking_service.py, payment_service.py, handover_service.py, dispute_service.py, review_service.py, notification_service.py, report_service.py
    ├── payments/             sandbox gateway adapter (D1)
    ├── storage/              image storage adapter (D2)
    ├── jobs/                 reminder job (D16)
    └── scripts/              seed_admin.py, seed_demo.py
```

- Routes stay thin: parse input, call a service, return a schema. Rules (ownership, status transitions, availability, amounts) live in services.
- Status changes go through one function per entity (for example `booking_service.change_status(booking, new_status)`) that only allows the transitions drawn in figure 5.6.
- Money is stored and calculated in whole rupees (integers), never floats, even though the class diagram says `float`. Amounts always come from the database, never from the browser.
- Class and method names follow the class diagram where one exists (`submit_request`, `accept`, `reject`, `calculate_total`, `process_payment`, `hold_deposit`, `refund_deposit`, `is_available_for`).

## 2. Writing code

- **Small files.** Aim for 100 to 200 lines; split anything that passes about 250. One React component per file. One router per resource.
- **Minimal.** Build what the plan asks for, nothing more. No speculative options, wrappers or helpers used once. No dead code, commented-out code or leftover `console.log`/`print`.
- **Names** say what things are: `acceptBooking`, `release_deposit`, `ListingWizard`. SRDS names for domain objects (`ClothingListing`, `Booking`, `ConditionPhoto`, `DamageReport`).
- **TypeScript** is strict; no `any`. API response types live next to the API client file.
- **Comments** explain why. Each file starts with one or two lines saying what it is for and which FR, UC, figure or screen it serves. Cite the source of a rule: `# FR-018: providers manage only their own listings`, `// #301 booked-date conflict`.
- **Errors.** The API returns `{ "detail": "...", "code": "..." }` with the right HTTP status. The UI shows the exact messages from the designs.
- **Security** (SRDS 4.2). Hash passwords with bcrypt. Short-lived access token plus refresh token. Check role, ownership and account status on every protected route. Validate every input with Pydantic and every upload by real file type, size and decoding. Store uploads privately with random names (D2). Never log passwords, tokens, payment data or images. Card details never reach the server.
- **Text and formats** follow `docs/design/design-guidelines.md`: sentence case headings, uppercase buttons, prices as `PKR 4,500 / 3 days`, dates as `12 Dec 2026`, times as `4 pm` or `16:00` as the screen shows, no emoji, no Urdu text in the UI.
- **Formatting:** keep the style consistent. ESLint (Next.js default) may stay; do not add Prettier, ruff or other tools without asking.

## 3. Testing (assumption A1)

Claude Code checks everything itself after each task. The user does not test in the browser and is never given test steps.

| Area | How Claude Code checks it | What to cover |
| --- | --- | --- |
| Screens | Playwright screenshots at 1280 px and 390 px compared with `docs/design/screens/png/` | Layout, text, colours, spacing and every state built |
| User flows | Playwright with the real frontend and backend | Forms, validation messages, route guards, every flow built, for each role |
| Backend endpoints | Requests to the running API | Success, validation errors, 401 not signed in, 403 wrong role or not the owner, 404, 409 conflicts |
| Backend rules | Requests to the API, or temporary scripts outside the repository | Status transitions (figure 5.6), availability and double booking, amounts, review and dispute rules |

- If a check fails or a screen does not match, fix it and run the check again before reporting.
- **No test files go in the project folder:** no `tests/` or `e2e/` folders, `*.test.ts(x)` or `test_*.py` files, fixtures, test scripts in `package.json`, or test runner setup (including test dependencies). Nothing related to testing is ever committed.
- Install Playwright, write temporary scripts and save screenshots in a temporary folder outside the repository. Delete the scripts after checking, and the screenshots after reporting.
- When images are needed (listing photos, condition photos, review photos), generate them in that temporary folder (valid JPG and PNG, too large, corrupt, wrong type with a renamed extension). Delete them after checking and never commit them.
- Each team member has their own local MySQL database (XAMPP). Still use clearly named temporary records (for example emails ending in `@check.stylelease.example`; the email check refuses the reserved `.test` domain), and afterwards delete only the records and files you created.
- Use the payment gateway's sandbox only. Do not send real email during checks; use a temporary stand-in outside the repository and say what was not checked with the real service.
- Report honestly: what was checked, what passed and what failed, with screenshots where useful.

## 4. Git and GitHub

The two team members work one at a time on the same GitHub repository.

1. **Start:** `git status`, then `git pull` (ask first if there are local changes). Read `PROGRESS.md`.
2. **Work:** build, verify (section 3), update `PROGRESS.md` after every prompt.
3. **Finish:** when the user is satisfied, commit the code, `PROGRESS.md` and any changed `docs/` together. Never include test files.
4. **Hand over:** ask the user before pushing. After the push, the other member pulls and continues from `PROGRESS.md`.

Commit messages:
- One line, imperative, under about 60 characters: `Add listing wizard photo step`, `Fix overlapping booking check`.
- A short body only when the reason is not obvious.
- No "Co-Authored-By", no "Generated with Claude Code", no AI mentions, no emoji. `.claude/settings.json` turns the automatic attribution lines off.

Pushing and pull requests:
- Never push, open or merge a pull request, force-push, or create or delete a remote branch without asking the user in the terminal first. `.claude/settings.json` makes Claude Code ask for these commands.
- If the team decides to use branches and pull requests, record that in `docs/DECISIONS.md` and follow it.

Never commit anything related to testing, `.env` files, uploaded images, `node_modules`, `.next`, build output or virtual environments. If a pull brings conflicts, stop and ask.
