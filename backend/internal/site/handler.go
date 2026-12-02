package site

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"time"

	"github.com/cmsn-tasker/backend/internal/auth"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Handler struct {
	db *pgxpool.Pool
}

func NewHandler(db *pgxpool.Pool) *Handler {
	return &Handler{db: db}
}

func (h *Handler) RegisterPublicRoutes(router gin.IRouter) {
	router.GET("/site/home", h.PublicHome)
}

func (h *Handler) RegisterAdminRoutes(router gin.IRouter, requireSession gin.HandlerFunc) {
	admin := router.Group("/admin/site-content")
	admin.Use(requireSession)
	admin.GET("/home", h.AdminHome)
	admin.PUT("/home", h.SaveDraft)
	admin.POST("/home/publish", h.Publish)
}

func (h *Handler) PublicHome(c *gin.Context) {
	var content []byte
	err := h.db.QueryRow(c.Request.Context(), `
		SELECT published_content FROM site_pages
		WHERE slug = 'home' AND published_content IS NOT NULL
	`).Scan(&content)
	if errors.Is(err, pgx.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "Published home page content was not found."})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not load the public home page."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"content": json.RawMessage(content)})
}

func (h *Handler) AdminHome(c *gin.Context) {
	var draft []byte
	var published []byte
	var version int64
	var publishedVersion *int64
	var updatedAt time.Time
	var publishedAt *time.Time
	err := h.db.QueryRow(c.Request.Context(), `
		SELECT draft_content, published_content, version, published_version, updated_at, published_at
		FROM site_pages WHERE slug = 'home'
	`).Scan(&draft, &published, &version, &publishedVersion, &updatedAt, &publishedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "Home page content has not been initialized."})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not load site content."})
		return
	}
	var publishedValue json.RawMessage
	if published != nil {
		publishedValue = json.RawMessage(published)
	}
	c.JSON(http.StatusOK, gin.H{
		"draft": json.RawMessage(draft), "published": publishedValue, "version": version,
		"published_version": publishedVersion, "updated_at": updatedAt, "published_at": publishedAt,
		"is_published": published != nil,
	})
}

func (h *Handler) SaveDraft(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 1<<20)
	var input struct {
		Content json.RawMessage `json:"content" binding:"required"`
	}
	if err := c.ShouldBindJSON(&input); err != nil || len(input.Content) == 0 || !json.Valid(input.Content) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Provide valid homepage content JSON."})
		return
	}
	var fields map[string]json.RawMessage
	if err := json.Unmarshal(input.Content, &fields); err != nil || fields == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Homepage content must be a JSON object."})
		return
	}
	for _, key := range []string{"seo", "brand", "navigation", "hero", "categories", "tasksSection", "how", "audiences", "safety", "faq", "callToAction", "footer"} {
		if _, exists := fields[key]; !exists {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Homepage content is missing the " + key + " section."})
			return
		}
	}

	var updatedAt time.Time
	var version int64
	var updatedBy any
	if value, exists := c.Get("auth_user"); exists {
		if user, ok := value.(auth.User); ok {
			updatedBy = user.ID
		}
	}
	err := h.db.QueryRow(c.Request.Context(), `
		INSERT INTO site_pages (slug, draft_content, updated_by)
		VALUES ('home', $1::jsonb, $2)
		ON CONFLICT (slug) DO UPDATE SET
			draft_content = EXCLUDED.draft_content,
			updated_by = EXCLUDED.updated_by,
			version = site_pages.version + 1,
			updated_at = now()
		RETURNING updated_at, version
	`, []byte(input.Content), updatedBy).Scan(&updatedAt, &version)
	if err != nil {
		log.Printf("site content draft save failed: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not save the draft."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Draft saved.", "version": version, "updated_at": updatedAt})
}

func (h *Handler) Publish(c *gin.Context) {
	var publishedAt time.Time
	var publishedVersion int64
	err := h.db.QueryRow(c.Request.Context(), `
		UPDATE site_pages SET
			published_content = draft_content,
			published_version = version,
			published_at = now(),
			updated_at = now()
		WHERE slug = 'home'
		RETURNING published_at, published_version
	`).Scan(&publishedAt, &publishedVersion)
	if errors.Is(err, pgx.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "Save a homepage draft before publishing."})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not publish homepage content."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Homepage published.", "published_version": publishedVersion, "published_at": publishedAt})
}
