# Task Management System

A Kanban-style task manager built with **Next.js (App Router) + Tailwind CSS** on the
frontend and **NestJS + TypeORM** on the backend, per the assessment brief and the
provided Figma design.

**Live demo:** [ your Vercel URL here ]
**API:** [ your Render URL here ]

---

## Stack

| Layer      | Tech                                                            |
|------------|-------------------------------------------------------------------|
| Frontend   | Next.js 14 (App Router), TypeScript, Tailwind CSS, lucide-react   |
| Backend    | NestJS 10, TypeORM, class-validator                               |
| Database   | SQLite locally / Postgres in production (same entities, either DB) |
| Auth       | JWT in an httpOnly cookie, issued on Guest login or Google Sign-In |
| Deploy     | Vercel (frontend) + Render (backend) + a free hosted Postgres      |

## Project structure

```
task-management-system/
├── backend/     # NestJS API (auth, tasks, projects)
├── frontend/    # Next.js app (login, board & list views, task detail, settings)
└── render.yaml  # Render deployment config for the backend
```

---

## Local development

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
npm run seed        # populates demo tasks/projects
npm run start:dev   # http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev          # http://localhost:3000
```

Open `http://localhost:3000` → click **Continue as Guest**. No credentials needed.

---

## Deploying it live

This needs three pieces: a hosted Postgres database, the backend on Render, and the
frontend on Vercel. All three have free tiers with no credit card required.

### Step 1 — Hosted Postgres

SQLite works locally, but most free hosts wipe local disk on every restart or
redeploy, which would silently reset the demo data. Use a free hosted Postgres
instead — [Neon](https://neon.tech) or [Supabase](https://supabase.com) both work,
or Render's own free Postgres.

1. Create a free Postgres database with any of the above.
2. Copy its connection string (looks like `postgresql://user:pass@host/dbname`).

### Step 2 — Backend on Render

1. Push this repo to GitHub (see below).
2. In [Render](https://render.com), **New → Blueprint**, point it at your repo —
   it'll pick up `render.yaml` automatically. Or create a Web Service manually with:
   - Root directory: `backend`
   - Build command: `npm install && npm run build`
   - Start command: `npm run start:prod`
3. Set these environment variables on the Render service:
   - `DATABASE_URL` — the Postgres connection string from Step 1
   - `JWT_SECRET` — any random string (Render can auto-generate this)
   - `JWT_EXPIRES_IN` — `7d`
   - `NODE_ENV` — `production`
   - `CORS_ORIGIN` — your Vercel URL (add this **after** Step 3, then redeploy)
4. Once it's live, seed the production database once from your machine:
   ```bash
   cd backend
   DATABASE_URL="<paste the same connection string>" npx ts-node -T src/seed.ts
   ```

### Step 3 — Frontend on Vercel

1. In [Vercel](https://vercel.com), **New Project**, import the same repo.
2. Set **Root Directory** to `frontend` in the project settings.
3. Add an environment variable: `NEXT_PUBLIC_API_URL` = your Render backend URL
   (e.g. `https://task-management-backend.onrender.com`).
4. Deploy. Then go back to Render and set `CORS_ORIGIN` to this Vercel URL, and
   redeploy the backend so it accepts requests from it.

### The one gotcha that will bite you if skipped

Once frontend and backend live on **different domains**, the login cookie becomes a
cross-site cookie from the browser's point of view. It needs `SameSite=None` +
`Secure` to survive that, or the browser silently drops it and every request looks
logged-out. This is already handled in `backend/src/auth/auth.controller.ts` — the
cookie flags switch automatically based on `NODE_ENV`, so locally (same-origin,
plain http) it uses `Lax`/non-secure, and in production it uses `None`/`Secure`. If
you copy this pattern elsewhere, don't forget that half.

### Render free tier note

Render's free web services spin down after ~15 minutes of inactivity and take
10–30 seconds to wake back up on the next request — the first login after a period
of idle time will be slow, not broken. This is expected on the free tier.

---

## Features implemented

- **Guest login** — one click, no config, issues a signed JWT session cookie.
- **Google login** — endpoint + UI in place; needs a `GOOGLE_CLIENT_ID` to fully
  activate (see `.env.example`). Without it, the button shows a friendly inline
  message and Guest login still works.
- **Board view** — 4 columns (To Do / Doing / Completed / On Hold), drag-and-drop
  cards between columns, inline "Add Task" per column.
- **List view** — tasks grouped by status with a configurable column set via the
  **Fields** dropdown, which also toggles between List/Board.
- **Task detail page** (`/tasks/[id]`) — properties/labels/resources editing, a
  subtasks table, a comment thread, and an editable Details panel (Status, Priority,
  Members, Dates, Reporter) plus an auto-generated Updates feed.
- **Projects** (`/projects`) — a project list (Priority / Lead / Due Date), drilling
  into `/projects/[id]` with a `Projects > ProjectName` breadcrumb.
- **Nested Filter dropdown** — filter tasks by Status, Priority, Members, Due Date,
  or Labels.
- **Search** — with a `⌘F` / `Ctrl+F` shortcut.
- **Sidebar profile menu** — Change Theme (Light/Dark) and Color Mode (6 accent
  colors), persisted to `localStorage`.
- **Settings page** (`/settings`) — Profile, Theme, and Color tabs.
- **Responsive layout** — collapsible sidebar drawer on mobile/tablet.
- **Clean NestJS API** — modular (`auth`, `users`, `projects`, `tasks`), DTOs with
  `class-validator`, a `JwtAuthGuard` on all data routes, TypeORM entities with
  relations (subtasks, comments/activity, project leads, task members).

## Documented deviations from the Figma design

- Avatars are generated (colored initials), since no photo assets were provided.
- "Login with Google" renders exactly as designed but needs a `GOOGLE_CLIENT_ID` to
  fully activate — see above.
- The Projects list "+ Add Task" action from the screenshot is labeled
  "+ Add Project" here for semantic clarity.
- The Settings page (Profile/Theme/Color layout) was built to match a separate
  reference screenshot provided mid-project, not the original Figma file.

## API overview

```
POST   /auth/guest              → create a guest session
POST   /auth/google              → { idToken } → verified Google session
POST   /auth/logout
GET    /auth/me                  → current user (requires auth cookie)

GET    /users                    → list users (for assignee/member/reporter pickers)
PATCH  /users/me                 → update own profile (name/title/username)

GET    /projects
GET    /projects/:id
POST   /projects
PATCH  /projects/:id
DELETE /projects/:id

GET    /tasks              ?projectId=&status=
GET    /tasks/board         → tasks grouped by status
GET    /tasks/:id           → includes subtasks
POST   /tasks
POST   /tasks/:id/subtasks
PATCH  /tasks/:id           → status/priority changes auto-log an "update" activity
PATCH  /tasks/:id/reorder   → { status, position } (drag-and-drop)
DELETE /tasks/:id
GET    /tasks/:id/activity  → comments + auto-logged updates
POST   /tasks/:id/comments
```

All `/tasks`, `/projects`, and `/users` routes require the `access_token` httpOnly
cookie set by `/auth/guest` or `/auth/google`.

---

## Part 2 — Product Understanding

See [`docs/AbleSpace-Take-Data-Walkthrough.pdf`](./docs/AbleSpace-Take-Data-Walkthrough.pdf)
(or the `.docx` source in the same folder) for the AbleSpace Take Data screen
walkthrough and UX/UI improvement writeup.
