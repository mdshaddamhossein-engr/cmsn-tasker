# CMSN Tasker

Australian task marketplace. Source documents and product scope are in `docs/`.

## Workspace structure

- `frontend/` Ã¢â‚¬â€ Next.js App Router, TypeScript and Tailwind
- `backend/` Ã¢â‚¬â€ Go modular monolith API (Gin), PostgreSQL driver (pgx) and Goose migrations
- `backend/migrations/` Ã¢â‚¬â€ versioned PostgreSQL schema
- `docs/` Ã¢â‚¬â€ approved SRS, PRD, ERD, timeline and stack baseline

## Prerequisites

- Node.js 24.22.3 LTS
- Go 1.26.11 (pinned by `backend/go.mod`; the API npm script selects this toolchain)
- PostgreSQL 18.7 (or start the local container with Docker Compose)

## Start the frontend

```bash
cd frontend
npm run dev
```

Open http://localhost:3000. Dependencies are pinned and `frontend/package-lock.json` is committed.

## Start PostgreSQL, apply migrations, and create the first Super Admin

Start the local PostgreSQL 18.7 container:

```powershell
docker compose up -d postgres
```

Set the local database connection and apply migrations from the backend folder:

```powershell
$env:DATABASE_URL = "postgres://cmsn_tasker:local_dev_only@localhost:5433/cmsn_tasker?sslmode=disable"
cd backend
go run ./cmd/migrate up
go run ./cmd/seed-site-content
```

Set the first admin account details in the current PowerShell session, then create the account. Use a unique local password with at least 12 characters; the seeder stores only its bcrypt hash.

```powershell
$env:SUPERADMIN_EMAIL = "admin@cmsntasker.com"
$env:SUPERADMIN_NAME = "CMSN Super Admin"
$env:SUPERADMIN_PASSWORD = "use-a-unique-local-password"
go run ./cmd/seed-admin
```

The seeder does not replace a password or grant the Super Admin role to an existing non-admin account.

## Start the API

Return to the repository root in the same PowerShell session, then start the API:

```bash
cd ..
npm run dev:api
```

API health check: http://localhost:8080/health. The API needs PostgreSQL and the migrations to be available before it starts.

The Super Admin login is at http://localhost:3000/login. After creating the admin account and starting the API, sign in there to open the PostgreSQL-backed dashboard at `/admin`. The dashboard session is held in an HttpOnly cookie and is validated by the Go API. Use the Site content menu to edit the homepage draft and publish it; the public landing page loads the published version from the API.

Local development credentials are in `docker-compose.yml` and are for local use only. Never use them outside local development.

## MVP UI currently represented

Public task discovery, category browsing, sample task cards, Customer and Tasker entry points, a task posting CTA, and product copy about local task matching. Paid Quotes, explained shortlist rankings, per-task opt-in auto-assignment, provider payments, commission and payout are planned workflows; they are not live in this starter UI/API yet.


