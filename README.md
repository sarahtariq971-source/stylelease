# StyleLease

An intelligent women's clothing rental platform for Pakistan. Final-year project, COMSATS University Islamabad, Wah Campus. Team: Sara Tariq and Khadija Rafique. Supervisor: Ma'am Maira Afzal.

- **Frontend:** Next.js (React) with TypeScript and Tailwind CSS (`frontend/`)
- **Backend:** Python with FastAPI (`backend/`)
- **Database:** Supabase (hosted PostgreSQL)

This repository is built with Claude Code. The rules it follows are in `CLAUDE.md`; the plan, decisions, SRDS and designs are in `docs/` (start with `docs/README.md`). Progress is in `PROGRESS.md`.

## Getting started (once, by one team member)

The kit is not a git repository yet. In a terminal, inside this folder:

```
git init
git add .
git commit -m "Add project docs and Claude Code rules"
git branch -M main
git remote add origin https://github.com/<your-account>/stylelease.git
git push -u origin main
```

Create the empty `stylelease` repository on GitHub first (no README, no .gitignore), and add the other team member as a collaborator. The other member then runs `git clone https://github.com/<your-account>/stylelease.git`.

## Every work session

1. Open this folder in VS Code and start Claude Code.
2. Type `/start`. Claude Code pulls the latest work, reads `PROGRESS.md` and proposes the next step.
3. Answer its questions and give a clear go-ahead.
4. When the piece of work is done, type `/wrap-up`. Claude Code checks the work, updates `PROGRESS.md`, and asks before committing and before pushing.
5. Push before you stop, so your partner can continue.

## Install and run

Feature F0 (project setup) adds the exact install and run commands here: Python 3.12 virtual environment and `pip install`, Alembic migrations against Supabase, the first administrator seed script, `npm install` and `npm run dev` for the frontend, and the `.env` variables.

You will need: Python 3.12, Node.js 20 or later, Git, a Supabase project (its connection string), and later the payment gateway's sandbox keys (decision D1).
