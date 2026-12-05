# StyleLease

An intelligent women's clothing rental platform for Pakistan. Final-year project, COMSATS University Islamabad, Wah Campus. Team: Sara Tariq and Khadija Rafique. Supervisor: Ma'am Maira Afzal.

- **Frontend:** Next.js (React) with TypeScript and Tailwind CSS (`frontend/`)
- **Backend:** Python with FastAPI (`backend/`)
- **Database:** MYSQL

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

You will need: Python 3.13, Node.js 20 or later, Git, XAMPP (MySQL), and later the payment gateway's sandbox keys (decision D1). Each team member runs their own local database.

### 1. Create the database (once, in phpMyAdmin)

1. Open the XAMPP Control Panel and start **MySQL** (and **Apache**, which phpMyAdmin needs).
2. Open http://localhost/phpmyadmin, click the **SQL** tab, paste the lines below, change `choose-a-password` to your own password, and click **Go**:

```sql
CREATE DATABASE stylelease_fyp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'stylelease_app'@'localhost' IDENTIFIED BY 'choose-a-password';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES
  ON stylelease_fyp.* TO 'stylelease_app'@'localhost';
FLUSH PRIVILEGES;
```

This makes an empty database and a user that can only reach `stylelease_fyp`. Check with `SHOW GRANTS FOR 'stylelease_app'@'localhost';` (two lines: `USAGE ON *.*` and the list above on `stylelease_fyp.*`). Use only letters and numbers in the password, because it goes inside `DATABASE_URL`. Do not create tables by hand: Alembic creates them (step 2).

### 2. Backend (from the `backend` folder)

```
copy .env.example .env          (macOS/Linux: cp .env.example .env)
```

Fill in `.env`: the database password in `DATABASE_URL`, a long random `JWT_SECRET`, the Gmail address and App Password, and the first administrator's details. Then:

```
py -3.13 -m venv .venv          (macOS/Linux: python3.13 -m venv .venv)
.venv\Scripts\activate           (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
alembic upgrade head
python -m app.scripts.seed_admin
uvicorn app.main:app --reload --port 8000
```

Check: http://localhost:8000/api/health shows `{"status":"ok"}`, and http://localhost:8000/docs opens the API documentation (Swagger).

Start the backend from inside the `backend` folder, so it finds `.env`, and from a new terminal, so old `$env:` values do not override it.

**Email (needed for sign-up and password reset).** Registration emails a six-digit code, and "Forgot password" emails a link. Both use Gmail SMTP:
1. On the Gmail account: Google Account → Security → turn on 2-Step Verification → App passwords → create one for "StyleLease".
2. In `backend/.env`: `SMTP_USER=` the Gmail address, `SMTP_PASSWORD=` the 16-character App Password (not the normal Gmail password). Leave `SMTP_HOST=smtp.gmail.com` and `SMTP_PORT=587`.
3. Restart the backend.

Without these, sign-up and "Forgot password" stop with the message "Email is not set up on the server yet" and nothing is saved.

**First administrator.** Fill in `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PHONE` (11 digits starting with 03) and `ADMIN_PASSWORD` (8+ characters with a number), then run `python -m app.scripts.seed_admin`. Running it again changes nothing.

### 3. Frontend (from the `frontend` folder)

```
copy .env.example .env.local    (macOS/Linux: cp .env.example .env.local)
npm install
npm run dev
```

Open http://localhost:3000. It opens the login page. "Create an account" starts registration.
