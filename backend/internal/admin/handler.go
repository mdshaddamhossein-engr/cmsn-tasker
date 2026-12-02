package admin

import (
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Handler struct {
	db *pgxpool.Pool
}

func NewHandler(db *pgxpool.Pool) *Handler {
	return &Handler{db: db}
}

func (h *Handler) RegisterRoutes(router gin.IRouter, requireSession gin.HandlerFunc) {
	admin := router.Group("/admin")
	admin.Use(requireSession)
	admin.GET("/dashboard/stats", h.DashboardStats)
	admin.GET("/tasks", h.Tasks)
	admin.GET("/people", h.People)
}

type dashboardStats struct {
	TotalUsers       int64 `json:"total_users"`
	OpenTasks        int64 `json:"open_tasks"`
	CompletedTasks   int64 `json:"completed_tasks"`
	ActiveCategories int64 `json:"active_categories"`
}

func (h *Handler) DashboardStats(c *gin.Context) {
	var stats dashboardStats
	err := h.db.QueryRow(c.Request.Context(), `
		SELECT
			(SELECT count(*) FROM users),
			(SELECT count(*) FROM tasks WHERE status IN ('published', 'assigned', 'in_progress')),
			(SELECT count(*) FROM tasks WHERE status = 'completed'),
			(SELECT count(*) FROM categories WHERE is_active = true)
	`).Scan(&stats.TotalUsers, &stats.OpenTasks, &stats.CompletedTasks, &stats.ActiveCategories)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not load dashboard statistics."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"stats": stats})
}

type taskRow struct {
	ID             string    `json:"id"`
	Title          string    `json:"title"`
	Category       string    `json:"category"`
	Customer       string    `json:"customer"`
	Suburb         string    `json:"suburb"`
	Status         string    `json:"status"`
	BudgetMinCents *int64    `json:"budget_min_cents"`
	BudgetMaxCents *int64    `json:"budget_max_cents"`
	Currency       string    `json:"currency"`
	CreatedAt      time.Time `json:"created_at"`
}

func (h *Handler) Tasks(c *gin.Context) {
	rows, err := h.db.Query(c.Request.Context(), `
		SELECT t.id::text, t.title, COALESCE(cat.name, ''), u.display_name,
		       COALESCE(t.suburb, ''), t.status, t.budget_min_cents,
		       t.budget_max_cents, t.currency, t.created_at
		FROM tasks t
		JOIN users u ON u.id = t.poster_id
		LEFT JOIN categories cat ON cat.id = t.category_id
		ORDER BY t.created_at DESC
		LIMIT 100
	`)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not load tasks."})
		return
	}
	defer rows.Close()
	tasks := make([]taskRow, 0)
	for rows.Next() {
		var task taskRow
		if err := rows.Scan(&task.ID, &task.Title, &task.Category, &task.Customer, &task.Suburb, &task.Status, &task.BudgetMinCents, &task.BudgetMaxCents, &task.Currency, &task.CreatedAt); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not read tasks."})
			return
		}
		tasks = append(tasks, task)
	}
	if err := rows.Err(); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not read tasks."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"tasks": tasks})
}

type personRow struct {
	ID          string    `json:"id"`
	Email       string    `json:"email"`
	DisplayName string    `json:"display_name"`
	IsActive    bool      `json:"is_active"`
	Roles       []string  `json:"roles"`
	CreatedAt   time.Time `json:"created_at"`
}

func (h *Handler) People(c *gin.Context) {
	rows, err := h.db.Query(c.Request.Context(), `
		SELECT u.id::text, u.email, u.display_name, u.is_active,
		       COALESCE(string_agg(ur.role_code, ',' ORDER BY ur.role_code), ''), u.created_at
		FROM users u
		LEFT JOIN user_roles ur ON ur.user_id = u.id
		GROUP BY u.id
		ORDER BY u.created_at DESC
		LIMIT 100
	`)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not load people."})
		return
	}
	defer rows.Close()
	people := make([]personRow, 0)
	for rows.Next() {
		var person personRow
		var roleList string
		if err := rows.Scan(&person.ID, &person.Email, &person.DisplayName, &person.IsActive, &roleList, &person.CreatedAt); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not read people."})
			return
		}
		if roleList != "" {
			person.Roles = strings.Split(roleList, ",")
		} else {
			person.Roles = []string{}
		}
		people = append(people, person)
	}
	if err := rows.Err(); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not read people."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"people": people})
}
