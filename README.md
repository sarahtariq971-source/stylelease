# StyleLease

**An intelligent women's clothing rental platform for Pakistan.**

StyleLease connects women who want to rent outfits for mehndi, baraat, valima, Eid and parties with individual women and boutiques who rent out their clothes. Customers find an outfit, request their dates, pay the rent and a refundable security deposit online, and return it after the event. Providers list outfits, manage availability and approve requests. Administrators manage users, listings, bookings and disputes.

Final Year Project, BS Software Engineering, COMSATS University Islamabad, Wah Campus.

| | |
| --- | --- |
| **Team** | Sara Tariq (FA23-BSE-012), Khadija Rafique (FA23-BSE-044) |
| **Supervisor** | Ma'am Maira Afzal |
| **Status** | Phase 1 (7th semester) in development. See `PROGRESS.md`. |

## Features

**Phase 1 (7th semester)**
- Registration with role (Customer or Clothing Provider), login, role-based access, profile, location and clothing preferences
- Clothing listings: photos, details, rental price, security deposit, availability calendar
- Browse outfits and view outfit details
- Rental booking: date selection with availability check, provider accept or reject, pickup or delivery
- Online payment and refundable security deposit (sandbox)
- Handover and return with before and after condition photos, damage reports and dispute resolution
- Ratings and reviews with photos, in-app notifications and reminders, rental history
- Admin portal: users and roles, listing moderation, booking monitor, disputes, reports

**Phase 2 (8th semester)**
- Search filters and hyperlocal discovery on a map
- AI clothing attribute detection from listing photos
- AI-powered personalised styling and matching
- Skin undertone detection with personalised colour suggestions
- AI virtual try-on

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js (React), TypeScript, Tailwind CSS |
| Backend | Python, FastAPI, SQLAlchemy, Alembic |
| Database | Supabase (PostgreSQL) |
| Auth | JWT, bcrypt, role-based access control |
| Maps | OpenStreetMap (Leaflet, Nominatim) |
| AI (Phase 2) | Python, PyTorch, OpenCV |

## Repository structure

```
stylelease/
├── frontend/        Next.js app
├── backend/         FastAPI app
├── docs/            plan, decisions, SRDS, diagrams, design system, screen designs
├── CLAUDE.md        development rules for Claude Code
└── PROGRESS.md      progress log
```

Start with `docs/README.md` for the plan, the SRDS and the designs.

## Getting started

### First time (one team member)

This folder is not a git repository yet. Create an empty **private** repository named `stylelease` on GitHub (no README, no .gitignore, no licence), then run this inside the folder:

```
git init
git add .
git commit -m "Add project docs and Claude Code rules"
git branch -M main
git remote add origin https://github.com/<your-account>/stylelease.git
git push -u origin main
```

Add the other team member as a collaborator (Settings > Collaborators). They run:

```
git clone https://github.com/<your-account>/stylelease.git
```

### Every work session

1. Open the folder in VS Code and start Claude Code.
2. Type `/start`. Claude Code pulls the latest work, reads `PROGRESS.md` and proposes the next step.
3. Answer its questions and give a clear go-ahead.
4. When the work is done, type `/wrap-up`. Claude Code checks the work, updates `PROGRESS.md`, and asks before committing and pushing.
5. Push before you stop, so your partner can continue.

## Install and run

Feature F0 (project setup) adds the exact commands here: Python virtual environment and dependencies, database migrations on Supabase, the first administrator, and running the frontend and backend.

You will need Python 3.12, Node.js 20 or later, Git, a Supabase project, and later the payment gateway's sandbox keys.

## Documents

- Software Requirements and Design Specification (SRDS): `docs/reference/StyleLease-SRDS.pdf`
- Project proposal: `docs/reference/StyleLease-Proposal.pdf`
- SRDS diagrams: `docs/reference/diagrams/`
- Screen designs: `docs/design/screens/`
