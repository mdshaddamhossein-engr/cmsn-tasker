# Backend

Go 1.26.11 API service using Gin. From this folder:

```bash
go run ./cmd/api
```

The API health endpoint is `GET /health`.

## Database migrations

Set `DATABASE_URL` using `.env.example` and start PostgreSQL first. Then, from this folder, run:

```bash
go run ./cmd/migrate up
```
