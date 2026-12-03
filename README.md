# CMSN Tasker

CMSN Tasker is an Australian local task marketplace. Customers can explore service categories and sample tasks, while Taskers can discover opportunities to offer their skills. The repository contains a Next.js public website and admin dashboard, a Go API, and a PostgreSQL database.

## Project structure

| Path | Purpose |
| --- | --- |
| `frontend/` | Next.js App Router website and admin interface |
| `frontend/app/` | Public pages, category routes, login, and admin pages |
| `frontend/content/home.json` | Default public site content used when the API is unavailable |
| `frontend/lib/` | Shared content loading and category URL helpers |
| `backend/` | Go API service, admin authentication, and content handlers |
| `backend/migrations/` | Versioned PostgreSQL schema migrations |
| `backend/cmd/` | API, migration, and initial account/content commands |
| `docs/` | Product requirements, system design, data model, schedule, and stack references |
| `docker-compose.yml` | Local PostgreSQL service |

## Technology stack

The approved stack and architecture baseline is documented in [Technology Stack Baseline v1.1](docs/Australian_Tasker_Marketplace_Technology_Stack_v1.pdf). The table below pairs its versions with the versions pinned in this repository.

| Area | Approved baseline | Pinned in this project |
| --- | --- | --- |
| JavaScript runtime | Node.js 24.22.3 LTS | 24.22.3 (`frontend/package.json`) |
| Frontend framework | Next.js 16.4.6 | 16.4.6 |
| UI library | React 19.3.0 | 19.3.0 (`react` and `react-dom`) |
| Language | TypeScript 5.9.3 | 5.9.3, strict type checking enabled |
| CSS framework | Tailwind CSS 4.3.3 | 4.3.3 |
| Backend language | Go 1.26.11 | Go 1.26.11 toolchain (`backend/go.mod`) |
| Backend framework | Gin 1.11.x | 1.11.0 |
| PostgreSQL driver | pgx/v5 | pgx/v5 5.7.6 |
| Database | PostgreSQL 18.7 | 18.7 in Docker Compose |
| Database migrations | Goose or golang-migrate | Goose 3.26.0 |

### Architecture and supporting services

- **Architecture:** modular monolith for the MVP, organized around business domains.
- **Database access:** pgx/v5, parameterized SQL, explicit transactions, and versioned migrations; no ORM.
- **Authentication baseline:** the reference recommends JWT and bcrypt. The current admin implementation uses bcrypt password hashes and opaque, database-backed sessions in HttpOnly cookies; it does not issue JWTs.
- **Redis:** optional later for cache, rate limiting, or background-job coordination. It is not part of the current Compose stack.
- **Elasticsearch:** optional later for advanced full-text search and relevance ranking. PostgreSQL remains the source of truth; Elasticsearch is not currently deployed.
- **Other documented options:** shadcn/ui, React Hook Form with Zod, and OpenAPI 3.1 may be introduced when needed; they are not current project dependencies.

The PDF is the approved project baseline. The rightmost column reflects the dependencies currently pinned in the repository, so planned services and options are not presented as implemented components.

## Prerequisites

- Node.js 24.22.3 LTS
- npm
- Go 1.26.11 (the root API scripts select this toolchain)
- Docker Desktop with Docker Compose, or a compatible local PostgreSQL server

## Run locally

### 1. Install dependencies and start the database

From the repository root:

```powershell
npm install
cd frontend
npm install
cd ..
docker compose up -d postgres
```

### 2. Configure and migrate the database

In PowerShell, set the local database URL and run the migrations:

```powershell
$env:DATABASE_URL = "postgres://cmsn_tasker:local_dev_only@localhost:5434/cmsn_tasker?sslmode=disable"
cd backend
go run ./cmd/migrate up
go run ./cmd/seed-site-content
cd ..
```

The Compose configuration publishes this project's PostgreSQL on port `5434` and creates the local database `cmsn_tasker`. Its Compose-managed data volume is scoped to this project, keeping it separate from a copied Task Finder project.

### 3. Create the first Super Admin

Set account details for this PowerShell session, then run the seeder from the backend directory:

```powershell
$env:SUPERADMIN_EMAIL = "admin@cmsntasker.com"
$env:SUPERADMIN_NAME = "CMSN Super Admin"
$env:SUPERADMIN_PASSWORD = "use-a-unique-local-password"
cd backend
go run ./cmd/seed-admin
cd ..
```

The seeder stores a bcrypt password hash and does not replace an existing account's password or grant an admin role to a non-admin account.

### 4. Start the frontend and API

Open separate terminals at the repository root:

```powershell
cd frontend
npm run dev
```

```powershell
npm run dev:api
```

The public site is available at [http://localhost:3000](http://localhost:3000), the admin login at [http://localhost:3000/login](http://localhost:3000/login), and the API health endpoint at [http://localhost:8080/health](http://localhost:8080/health). The root `npm run dev:api` script supplies this project's default `DATABASE_URL` on port `5434`; PostgreSQL and migrations must be available before it starts.

## Public site and content

- The homepage presents task discovery, category links, task examples, product information, and customer/Tasker calls to action.
- Categories appear in the navigation menu on hover or keyboard focus. Selecting a category opens `/categories/<category-slug>`; the global header and footer remain shared across pages.
- The full category directory is available at `/categories`.
- Public content is fetched from `GET /api/v1/site/home`. If the API is unavailable, the frontend uses `frontend/content/home.json`.
- Sign in at `/login` with the seeded Super Admin account to open the PostgreSQL-backed dashboard at `/admin`. Use **Site content** to edit the homepage draft and publish it.

## Current product scope

The current UI/API starter includes public task discovery, category browsing, sample task cards, Customer and Tasker entry points, admin authentication, and editable homepage content. Paid Quotes, shortlist ranking, per-task opt-in auto-assignment, provider payments, commission, and payouts are planned workflows and are not implemented in this starter.

## Local development notes

- Compose credentials are for local development only. Do not reuse them in shared or production environments.
- The frontend defaults to the API at `http://localhost:8080`. Set `NEXT_PUBLIC_API_URL` when the API is hosted elsewhere.
- Root scripts: `npm run dev:api` starts the API and `npm run build:api` builds it.
- Frontend scripts are defined in `frontend/package.json`, including `dev`, `build`, `start`, and `lint`.
