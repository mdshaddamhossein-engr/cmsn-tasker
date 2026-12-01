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

## Start the API

From the repository root:

```bash
npm run dev:api
```

API health check: http://localhost:8080/health

## Start PostgreSQL (optional for the current health-only API)

```bash
docker compose up -d postgres
```

Local development credentials are in `docker-compose.yml` and are for local use only. Set `DATABASE_URL` from `backend/.env.example`, then apply the initial schema with `cd backend` and `go run ./cmd/migrate up`. The API health endpoint is not database-dependent yet.

## MVP UI currently represented

Public task discovery, category browsing, sample task cards, Customer and Tasker entry points, a task posting CTA, and product copy about local task matching. Paid Quotes, explained shortlist rankings, per-task opt-in auto-assignment, provider payments, commission and payout are planned workflows; they are not live in this starter UI/API yet.


