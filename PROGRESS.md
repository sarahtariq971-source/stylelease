# StyleLease progress log

Claude Code updates this file at the end of every prompt that changes code or docs. Anyone starting a new session pulls the repository and reads it first.

The team works one person at a time. This file is committed together with the code it describes, so after `git pull` the next person (and their Claude Code) continues exactly where the last one stopped.

- Newest entry goes **at the top** of the log.
- Keep each entry short and factual. Link files and summarise what was verified; do not paste code.
- The status table below is kept current (update it in the same edit).

## Current status

| # | Phase 1 feature (see docs/PHASE-1-PLAN.md) | Suggested owner | Status | Last touched |
| --- | --- | --- | --- | --- |
| F0 | Project setup and tooling | Both | Not started | |
| F1 | App shell, public pages and design base | Both | Not started | |
| F2 | Registration with role | Khadija | Not started | |
| F3 | Log in, log out, sessions and role-based access | Khadija | Not started | |
| F4 | Password change and recovery | Khadija | Not started | |
| F5 | Onboarding and profile | Khadija | Not started | |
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

- Confirm assumptions A1 (testing), A2 (simple browse), A3 (styling) and A4 (Supabase as database only) in `docs/DECISIONS.md`.
- D20: confirm who builds what (the suggested owners above follow the proposal split and are uneven).
- F0 needs the user's clear go-ahead, the Supabase connection string, and the first administrator's name, email and password for `.env`. Other open decisions are asked when their feature is built.

## Log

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
