# StyleLease: rules for Claude Code

StyleLease ("An Intelligent Women's Clothing Rental Platform") is a final-year project at COMSATS University Islamabad, Wah Campus. Team: Sara Tariq (FA23-BSE-012) and Khadija Rafique (FA23-BSE-044). Supervisor: Ma'am Maira Afzal. It is a web platform for women in Pakistan to rent outfits from individual women and boutiques. Roles: Customer, Clothing Provider, Administrator. The evaluations check the running system against the SRDS and its diagrams, so the code must match the documents.

We are building **Phase 1** (7th semester): Modules 1, 2, 7, 8 and 9 of the proposal: registration and profiles, clothing listings, rental booking with payment, deposit, handover and return, damage and disputes, reviews and in-app notifications, and the admin portal, plus a simple browse page and the outfit detail page so customers can reach an outfit. There is **no AI** in Phase 1.

Two team members work on this repository **one at a time**. Whoever works pulls first and commits when done, so the other person's Claude Code continues from the same `PROGRESS.md`. See section 7.

## 1. Start of every session

Do these in order before writing any code:

1. Run `git status` and `git pull` (ask the user first if there are local changes). The other team member may have pushed new work and an updated `PROGRESS.md`.
2. Read `PROGRESS.md`. The newest entry says where the last session stopped, who ran it, and what comes next. Do not redo work it marks as done.
3. Read `docs/PHASE-1-PLAN.md` and find the next unfinished feature (or the one the user names).
4. Read `docs/DECISIONS.md`. If the feature depends on an **open** decision, ask the user before building it. If the assumptions A1 to A4 are not yet confirmed, ask about them first.
5. For any screen you will build, open its PNG and HTML in `docs/design/screens/` (index: `docs/SCREENS.md`). For any flow, open the matching SRDS diagram in `docs/reference/diagrams/` (index: `docs/reference/diagrams/README.md`).
6. Tell the user in a few lines: what was done last time, what you plan to do now, and any question you need answered. Wait for their go-ahead before large work.

The command `/start` runs these steps. `/wrap-up` runs sections 6 and 7.

## 2. Sources of truth (in this order)

1. **What the user says in this session.**
2. `docs/DECISIONS.md`: the team's decisions. Where they differ from the SRDS, the decision wins.
3. `docs/reference/StyleLease-SRDS.pdf` (text copy `StyleLease-SRDS.txt`): requirements FR-001 to FR-070, use cases UC-01 to UC-10, non-functional requirements (section 4), stack.
4. **The SRDS diagrams** in `docs/reference/diagrams/` (index with figure numbers, pages and Phase 1 scope: `docs/reference/diagrams/README.md`). They are part of the SRDS and carry the same weight as its text. Code must follow them:
   - **Class diagram (5.3) and ERD (5.4):** entity, attribute and relationship names, multiplicities and the database schema. Every model and migration must trace back to these. Tables come from the ERD (it has the foreign keys); method names come from the class diagram.
   - **Use case diagram (3.1) and use case tables UC-01 to UC-10:** which actor can do what, main and alternative flows. Permissions come from here.
   - **Sequence diagrams (5.5.1 to 5.5.11):** the order of steps in each flow and the success and error outcomes. Build routes, services and screens to follow the same order and messages.
   - **State machine (5.6):** the allowed booking, listing and account states and transitions. Do not add states or transitions that are not drawn.
   - **Activity diagram (5.7):** the overall flow and decision points for all three roles.
   - **Package (5.1), deployment (5.2) and system design (2.1):** module boundaries and how browser, application server, database, image storage and external services connect.
   - Before building any feature, open its diagrams (use case and sequence at minimum, plus class/ERD if it touches data, plus 5.6 if it changes a status) and say in your plan which figures you followed. Build only the parts marked Phase 1.
   - If the plan differs from the ERD, follow the ERD unless `docs/DECISIONS.md` says otherwise.
   - If a PNG is unclear, check the PDF page. If a diagram disagrees with the SRDS text or with another diagram, stop and ask; do not pick one yourself (the known case is D17).
5. `docs/reference/StyleLease-Proposal.pdf`: modules and team split.
6. `docs/design/`: the design system and the final screen designs.

Use the SRDS names in code: `User` (table `app_user`), `BodyMeasurement`, `Notification`, `ClothingListing`, `ListingImage`, `Availability`, `Booking`, `Payment`, `ConditionPhoto`, `Review`, `DamageReport`, `Report`, and their attribute names (`rentalPrice`, `securityDeposit`, `bookingStatus`, `handoverOption`, `depositStatus`, `photoType` ...). In Python and SQL use the snake_case form (`clothing_listing`, `rental_price`); in TypeScript use camelCase. Do not invent entities, fields, screens or features that are not in these documents.

**Keep SRDS changes to the minimum.** The team wants to change the SRDS as little as possible. Use the current diagrams as they are, with their existing classes, attributes and relationships. Do not add implementation columns or tables the ERD does not need. Only if a designed feature would lose functionality without a change, stop and ask, and explain the smallest SRDS change that would cover it. The open cases are already listed in `docs/DECISIONS.md` (D3 to D15); the agreed list is "SRDS changes" in that file; keep it current and never grow it without approval.

## 3. Never decide alone

You are working for the person running this session. **Do not make choices for them.**

- Ask only what is needed to build the current feature. Leave questions about later features until they are being built, and skip optional recommendations.
- Wait for a clear go-ahead before writing code. Answering questions is not a go-ahead.
- If something is ambiguous, missing, or contradicts another document, stop and ask. Give 2 or 3 options and say which one you recommend and why.
- If you believe a change to the documents or the design is needed (an extra field, a different flow, a new library, a different validation rule), explain why and **wait for approval**. Do not build it first.
- Open decisions are listed in `docs/DECISIONS.md`. Never pick one of them yourself, even if a default seems obvious.
- When the user answers, record the answer in `docs/DECISIONS.md` (who decided, date) and in `PROGRESS.md`.
- Adding a dependency, changing the folder structure, changing the database schema or an API contract all count as choices: ask first.

## 4. UI must match the design exactly

- The screens in `docs/design/screens/` are **final**. Build each screen to match its PNG: same layout, text, order, spacing, colours and states, at 1280 px and at 390 px (the mobile states).
- Styling (assumption A3): Tailwind CSS is installed as the SRDS says. Put the tokens from `docs/design/tokens.css` into the Tailwind theme, copy `docs/design/stylelease-screens.css` (the classes the boards use) into `frontend/src/styles/stylelease.css`, and build screens with those classes. Use Tailwind utilities only for small layout glue. Do not hard-code colours, sizes or fonts that exist as tokens. No other CSS framework, CSS-in-JS or UI component library.
- Read `docs/design/design-guidelines.md` and `docs/design/implementation.md` before the first UI task.
- Fonts: Playfair Display (headings) and Jost (everything else), through `next/font/google`. The PNGs use stand-in fonts; see `docs/SCREENS.md`.
- Icons: `lucide-react`, outline, stroke width 1.5. The logo is the text wordmark "Style*Lease*" (class `.logo`); there are no logo image files.
- Square corners everywhere (`radius-none`), thin double frames instead of drop shadows, gold inner line on photos, ajrak bands, gota lace and floral dividers exactly where the boards show them. No gradients, glows, purple, emoji, rounded "AI-looking" cards, or Urdu text.
- **No stock, sample or AI-generated photos in the frontend or in `public/`.** Outfit, profile, condition and review photos only ever come from users' uploads, served by the backend. Where no photo exists, show the designed placeholder frame.
- Parts of a board that belong to the 8th semester (AI Studio, match %, undertone colours, "Detected by AI", try-on, maps, distances, filters, radius) are left out; close the gap so the layout still looks finished. `docs/PHASE-1-PLAN.md` lists them per feature.
- Every interactive element must work. No button, link or form that only looks functional.
- If a screen you need has no design, or a design conflicts with the documents, ask. Do not improvise a new look.

## 5. Code quality

Full rules: `docs/CONVENTIONS.md`. The short version:

- Clean, minimal, readable code. No dead code, no commented-out code, no placeholder `TODO`s left behind, no unused imports, no "just in case" abstractions, no dummy data where the database should be used.
- **Files stay small: aim for 100 to 200 lines, never more than about 250.** Split by responsibility when a file grows.
- Follow the folder structure in `docs/CONVENTIONS.md`. One component per file, one router per resource, business rules in backend services, not in routes or components.
- Comments explain **why**, not what. Add a short header comment to each module, and comments where the rule comes from a document (for example `# FR-043: verify availability before accepting`).
- Enforce permissions on the **backend** (role, ownership, account status); the frontend only hides what the user cannot do.
- Money in whole rupees, never floats. Status changes only along figure 5.6.
- No secrets in code or git. Use `.env` files (with `.env.example` committed).
- **No test files in the project folder:** no `tests/` or `e2e/` folders, `*.test.ts(x)` or `test_*.py` files, fixtures, test scripts in `package.json`, or test runner setup (including test dependencies). See section 6.

## 6. Verify everything yourself, then record it

The user does not test in the browser. Never give them test steps. After every task, before you tell the user it is done:

1. **Check the frontend.** Use Playwright to open every screen and flow you built, take screenshots at 1280 px and 390 px, and compare them with the PNGs in `docs/design/screens/png/` (layout, text, colours, spacing, states).
2. **Check the backend.** Call the endpoints you built or changed. Cover success, invalid input, not signed in (401), access denied (403: wrong role or not the owner), not found (404) and conflicts (409).
3. **Fix and check again.** If something does not match or fails, fix it and repeat the check before reporting. Never skip or weaken a check to get a pass.
4. **Keep all testing outside the repository.** Put Playwright, temporary scripts, generated images and screenshots in a temporary folder outside the project. Delete the scripts and images after checking, and the screenshots after reporting. Nothing related to testing is ever committed. In the local MySQL database, create clearly named temporary records and delete only what you created.
5. **Report honestly:** what you checked, what passed and what failed, with screenshots where useful. If you could not check something (for example, real email), say so.
6. **Check against the plan:** go through the feature's "Claude Code verifies" line in `docs/PHASE-1-PLAN.md`, tick the acceptance criteria you met, and say which are still open.
7. **Update `PROGRESS.md`** (newest entry at the top, format inside the file). Do this at the end of **every** prompt that changed code or docs, not only at the end of the session, so the next person can pick up from it even if the session ends suddenly.

## 7. Git and GitHub (two people, one at a time)

- **Commit when the user is satisfied.** When the user confirms a piece of work is done (your checks pass, and they are happy with the result), propose a commit. Each commit includes the code and the updated `PROGRESS.md` and `docs/` files, so whoever pulls next sees the same state.
- **Commit messages are short and clean:** one line, imperative, under about 60 characters, saying what changed. For example `Add rental request and accept flow` or `Fix overlapping booking check`. Add a short body only if the reason is not obvious.
- **No attribution of any kind** in commits or pull requests: no "Co-Authored-By", no "Generated with Claude Code", no AI mentions, no emoji. (`.claude/settings.json` turns the automatic lines off; do not add them by hand either.)
- **Never push, open a pull request, merge, force-push or create or delete a remote branch without asking the user in the terminal first**, every time. Show what will be pushed (branch and commits) and wait for a clear yes. Committing locally is fine once the user has agreed the work is done.
- Before ending a session, make sure the user knows whether their work is committed and pushed. Unpushed work blocks the other team member.
- Never commit anything related to testing (section 6). Before each commit, check that no test files, test setup, screenshots or test images are included.
- Never commit `.env` files, uploads, `node_modules`, `.next`, build output or virtual environments. The kit's `.gitignore` covers these; ask before changing it.
- If `git pull` brings in conflicts, stop and ask; do not resolve them by discarding someone's work.

## 8. Scope guard

Not in Phase 1 (do not build, even partly): AI clothing attribute detection (Module 4, FR-025 to FR-029, UC-04), style match and recommendations (Module 5, FR-030 to FR-036, UC-05), skin undertone (Module 6, FR-037 to FR-040, UC-06), virtual try-on (Module 10, FR-066 to FR-070, UC-10), the tables `clothing_attribute`, `recommendation`, `skin_analysis`, `virtual_try_on`, search filters, sorting by distance, the nearby map and distance display (FR-019 to FR-023, UC-03 beyond browsing), email notifications, and the contact form (D19). If a task seems to need one of these, ask.

## 9. Stack (from the SRDS and `docs/DECISIONS.md`)

- Frontend: Next.js (React, App Router) with TypeScript and Tailwind CSS (SRDS 2.5, 3.3.3, figure 5.2).
- Backend: Python 3.13, FastAPI, SQLAlchemy 2, Alembic migrations, Pydantic v2.
- Database: MySQL (XAMPP on each laptop; XAMPP ships MariaDB, which is MySQL-compatible), used as a database only (A4). Each team member runs their own local database; no Docker or containers.
- Auth: JWT (access and refresh tokens) and bcrypt password hashing in FastAPI; role-based access control (Customer, Clothing Provider, Administrator).
- Images: Pillow for checking uploads; stored on the backend's local disk in `backend/uploads/` (D2), never in git.
- Maps and location: OpenStreetMap (Leaflet, Nominatim) for entering a location only.
- Payments: sandbox gateway (D1), called from the backend only.
- REST over HTTPS with JSON.

Testing tools such as Playwright stay outside the repository (section 6). Ask before adding any other tool.

## 10. How to talk to the user

- The team are students: use plain, simple English, short messages, and explain any new term in one line.
- Lead with what you did or what you need.
- When you need a decision, ask one clear question with options and your recommendation.
- Never claim something works without having run it.
