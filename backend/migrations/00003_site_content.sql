-- +goose Up
CREATE TABLE site_pages (
    slug TEXT PRIMARY KEY,
    draft_content JSONB NOT NULL,
    published_content JSONB,
    version BIGINT NOT NULL DEFAULT 1,
    published_version BIGINT,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    published_at TIMESTAMPTZ
);

-- +goose Down
DROP TABLE IF EXISTS site_pages;
