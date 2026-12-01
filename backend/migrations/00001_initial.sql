-- +goose Up
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID REFERENCES categories(id),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    poster_id UUID NOT NULL REFERENCES users(id),
    category_id UUID REFERENCES categories(id),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    suburb TEXT,
    state_code CHAR(3),
    scheduled_at TIMESTAMPTZ,
    timezone TEXT NOT NULL DEFAULT 'Australia/Sydney',
    budget_min_cents BIGINT CHECK (budget_min_cents >= 0),
    budget_max_cents BIGINT CHECK (budget_max_cents >= 0),
    currency CHAR(3) NOT NULL DEFAULT 'AUD',
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','assigned','in_progress','completed','cancelled','closed')),
    auto_assign_consent_at TIMESTAMPTZ,
    quote_window_closes_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (budget_min_cents IS NULL OR budget_max_cents IS NULL OR budget_min_cents <= budget_max_cents)
);
CREATE INDEX tasks_feed_idx ON tasks (status, category_id, created_at DESC);
CREATE INDEX tasks_poster_idx ON tasks (poster_id, created_at DESC);

-- +goose Down
DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;
