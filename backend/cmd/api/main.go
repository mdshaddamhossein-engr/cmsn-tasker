package main

import (
	"context"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/cmsn-tasker/backend/internal/admin"
	"github.com/cmsn-tasker/backend/internal/auth"
	"github.com/cmsn-tasker/backend/internal/site"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

func main() {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		panic("DATABASE_URL is required")
	}
	db, err := pgxpool.New(context.Background(), dsn)
	if err != nil {
		panic(err)
	}
	defer db.Close()
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	if err := db.Ping(ctx); err != nil {
		cancel()
		panic(err)
	}
	cancel()

	router := gin.Default()
	router.Use(corsMiddleware())
	router.GET("/health", func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 2*time.Second)
		defer cancel()
		if err := db.Ping(ctx); err != nil {
			c.JSON(http.StatusServiceUnavailable, gin.H{"status": "unavailable", "service": "cmsn-tasker-api"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"status": "ok", "service": "cmsn-tasker-api"})
	})

	v1 := router.Group("/api/v1")
	authHandler := auth.NewHandler(db, os.Getenv("APP_ENV") == "production")
	authHandler.RegisterRoutes(v1)
	admin.NewHandler(db).RegisterRoutes(v1, authHandler.RequireSession())
	siteHandler := site.NewHandler(db)
	siteHandler.RegisterPublicRoutes(v1)
	siteHandler.RegisterAdminRoutes(v1, authHandler.RequireSession())

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	_ = router.Run(":" + port)
}

func corsMiddleware() gin.HandlerFunc {
	allowedOrigin := os.Getenv("FRONTEND_ORIGIN")
	if allowedOrigin == "" {
		allowedOrigin = "http://localhost:3000"
	}
	allowedOrigin = strings.TrimRight(allowedOrigin, "/")
	return func(c *gin.Context) {
		origin := strings.TrimRight(c.GetHeader("Origin"), "/")
		if origin != "" && origin == allowedOrigin {
			c.Header("Access-Control-Allow-Origin", origin)
			c.Header("Access-Control-Allow-Credentials", "true")
			c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS")
			c.Header("Access-Control-Allow-Headers", "Content-Type")
			c.Header("Vary", "Origin")
		}
		if c.Request.Method == http.MethodOptions {
			if origin != allowedOrigin {
				c.AbortWithStatus(http.StatusForbidden)
				return
			}
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	}
}
