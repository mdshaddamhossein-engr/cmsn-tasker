package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"os"
	"path/filepath"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func main() {
	ctx := context.Background()
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		log.Fatal("DATABASE_URL is required")
	}
	contentPath := os.Getenv("SITE_CONTENT_FILE")
	if contentPath == "" {
		contentPath = filepath.Join("..", "frontend", "content", "home.json")
	}
	content, err := os.ReadFile(contentPath)
	if err != nil {
		log.Fatal(err)
	}
	var object map[string]json.RawMessage
	if err := json.Unmarshal(content, &object); err != nil || object == nil {
		log.Fatal("homepage content file must contain a JSON object")
	}

	db, err := pgxpool.New(ctx, dsn)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()
	if err := db.Ping(ctx); err != nil {
		log.Fatal(err)
	}
	var slug string
	err = db.QueryRow(ctx, `
		INSERT INTO site_pages (slug, draft_content, published_content, version, published_version, published_at)
		VALUES ('home', $1::jsonb, $1::jsonb, 1, 1, now())
		ON CONFLICT (slug) DO NOTHING
		RETURNING slug
	`, content).Scan(&slug)
	if errors.Is(err, pgx.ErrNoRows) {
		fmt.Println("Homepage content already exists; left it unchanged.")
		return
	}
	if err != nil {
		log.Fatal(err)
	}
	fmt.Printf("Initialized and published the homepage content from %s.\n", contentPath)
}
