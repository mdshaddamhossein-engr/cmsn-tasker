package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"os"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/crypto/bcrypt"
)

func main() {
	ctx := context.Background()
	dsn := os.Getenv("DATABASE_URL")
	email := strings.ToLower(strings.TrimSpace(os.Getenv("SUPERADMIN_EMAIL")))
	password := os.Getenv("SUPERADMIN_PASSWORD")
	displayName := strings.TrimSpace(os.Getenv("SUPERADMIN_NAME"))
	if dsn == "" || email == "" || password == "" {
		log.Fatal("DATABASE_URL, SUPERADMIN_EMAIL, and SUPERADMIN_PASSWORD are required")
	}
	if len(password) < 12 {
		log.Fatal("SUPERADMIN_PASSWORD must be at least 12 characters")
	}
	if displayName == "" {
		displayName = "Super Admin"
	}

	db, err := pgxpool.New(ctx, dsn)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()
	if err := db.Ping(ctx); err != nil {
		log.Fatal(err)
	}

	var existingRole string
	err = db.QueryRow(ctx, `
		SELECT ur.role_code
		FROM users u JOIN user_roles ur ON ur.user_id = u.id
		WHERE lower(u.email) = $1 AND ur.role_code = 'super_admin'
	`, email).Scan(&existingRole)
	if err == nil {
		fmt.Printf("Super Admin %s already exists; password was left unchanged.\n", email)
		return
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		log.Fatal(err)
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		log.Fatal(err)
	}
	tx, err := db.Begin(ctx)
	if err != nil {
		log.Fatal(err)
	}
	defer func() { _ = tx.Rollback(ctx) }()

	var userID string
	err = tx.QueryRow(ctx, `
		INSERT INTO users (email, display_name, password_hash)
		VALUES ($1, $2, $3)
		ON CONFLICT (email) DO NOTHING
		RETURNING id::text
	`, email, displayName, string(hash)).Scan(&userID)
	if errors.Is(err, pgx.ErrNoRows) {
		log.Fatalf("email %s already belongs to a user; refusing to grant Super Admin access", email)
	}
	if err != nil {
		log.Fatal(err)
	}
	if _, err := tx.Exec(ctx, `INSERT INTO user_roles (user_id, role_code) VALUES ($1, 'super_admin')`, userID); err != nil {
		log.Fatal(err)
	}
	if err := tx.Commit(ctx); err != nil {
		log.Fatal(err)
	}
	fmt.Printf("Created Super Admin account for %s.\n", email)
}
