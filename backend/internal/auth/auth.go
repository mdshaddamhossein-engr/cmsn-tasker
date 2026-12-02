package auth

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/crypto/bcrypt"
)

const (
	CookieName = "cmsn_admin_session"
	sessionTTL = 12 * time.Hour
)

type User struct {
	ID          string `json:"id"`
	Email       string `json:"email"`
	DisplayName string `json:"display_name"`
}

type Handler struct {
	db           *pgxpool.Pool
	secureCookie bool
}

func NewHandler(db *pgxpool.Pool, secureCookie bool) *Handler {
	return &Handler{db: db, secureCookie: secureCookie}
}

func (h *Handler) RegisterRoutes(router gin.IRouter) {
	authRoutes := router.Group("/auth")
	authRoutes.POST("/login", h.Login)
	authRoutes.GET("/me", h.RequireSession(), h.Me)
	authRoutes.POST("/logout", h.RequireSession(), h.Logout)
}

func (h *Handler) Login(c *gin.Context) {
	var input struct {
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		writeError(c, http.StatusBadRequest, "Enter a valid email and password.")
		return
	}

	email := strings.ToLower(strings.TrimSpace(input.Email))
	var user User
	var passwordHash string
	var isActive bool
	err := h.db.QueryRow(c.Request.Context(), `
		SELECT u.id::text, u.email, u.display_name, COALESCE(u.password_hash, ''), u.is_active
		FROM users u
		JOIN user_roles ur ON ur.user_id = u.id AND ur.role_code = 'super_admin'
		WHERE lower(u.email) = $1
	`, email).Scan(&user.ID, &user.Email, &user.DisplayName, &passwordHash, &isActive)
	if err != nil || !isActive || passwordHash == "" || bcrypt.CompareHashAndPassword([]byte(passwordHash), []byte(input.Password)) != nil {
		writeError(c, http.StatusUnauthorized, "Email or password is incorrect.")
		return
	}

	rawToken := make([]byte, 32)
	if _, err := rand.Read(rawToken); err != nil {
		writeError(c, http.StatusInternalServerError, "Could not start a session.")
		return
	}
	token := base64.RawURLEncoding.EncodeToString(rawToken)
	tokenHash := sha256.Sum256([]byte(token))
	_, err = h.db.Exec(c.Request.Context(), `
		INSERT INTO auth_sessions (user_id, token_hash, expires_at, user_agent, ip_address)
		VALUES ($1, $2, $3, $4, NULLIF($5, '')::inet)
	`, user.ID, tokenHash[:], time.Now().Add(sessionTTL), c.Request.UserAgent(), c.ClientIP())
	if err != nil {
		writeError(c, http.StatusInternalServerError, "Could not start a session.")
		return
	}

	http.SetCookie(c.Writer, &http.Cookie{
		Name: CookieName, Value: token, Path: "/", HttpOnly: true,
		Secure: h.secureCookie, SameSite: http.SameSiteStrictMode,
		Expires: time.Now().Add(sessionTTL), MaxAge: int(sessionTTL.Seconds()),
	})
	c.JSON(http.StatusOK, gin.H{"user": user})
}

func (h *Handler) RequireSession() gin.HandlerFunc {
	return func(c *gin.Context) {
		cookie, err := c.Cookie(CookieName)
		if err != nil || cookie == "" {
			writeError(c, http.StatusUnauthorized, "Sign in to continue.")
			c.Abort()
			return
		}

		hash := sha256.Sum256([]byte(cookie))
		var user User
		err = h.db.QueryRow(c.Request.Context(), `
			SELECT u.id::text, u.email, u.display_name
			FROM auth_sessions s
			JOIN users u ON u.id = s.user_id
			JOIN user_roles ur ON ur.user_id = u.id AND ur.role_code = 'super_admin'
			WHERE s.token_hash = $1 AND s.revoked_at IS NULL
			  AND s.expires_at > now() AND u.is_active = true
		`, hash[:]).Scan(&user.ID, &user.Email, &user.DisplayName)
		if err != nil {
			clearCookie(c, h.secureCookie)
			writeError(c, http.StatusUnauthorized, "Your session has expired. Sign in again.")
			c.Abort()
			return
		}
		c.Set("auth_user", user)
		c.Next()
	}
}

func (h *Handler) Me(c *gin.Context) {
	user, ok := currentUser(c)
	if !ok {
		writeError(c, http.StatusUnauthorized, "Sign in to continue.")
		return
	}
	c.JSON(http.StatusOK, gin.H{"user": user})
}

func (h *Handler) Logout(c *gin.Context) {
	cookie, err := c.Cookie(CookieName)
	if err == nil && cookie != "" {
		hash := sha256.Sum256([]byte(cookie))
		_, _ = h.db.Exec(c.Request.Context(), `UPDATE auth_sessions SET revoked_at = now() WHERE token_hash = $1 AND revoked_at IS NULL`, hash[:])
	}
	clearCookie(c, h.secureCookie)
	c.Status(http.StatusNoContent)
}

func currentUser(c *gin.Context) (User, bool) {
	value, exists := c.Get("auth_user")
	if !exists {
		return User{}, false
	}
	user, ok := value.(User)
	return user, ok
}

func clearCookie(c *gin.Context, secure bool) {
	http.SetCookie(c.Writer, &http.Cookie{
		Name: CookieName, Value: "", Path: "/", HttpOnly: true,
		Secure: secure, SameSite: http.SameSiteStrictMode,
		Expires: time.Unix(0, 0), MaxAge: -1,
	})
}

func writeError(c *gin.Context, status int, message string) {
	c.JSON(status, gin.H{"error": message})
}
