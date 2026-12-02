"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import styles from "./login.module.css";

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch(`${apiBase}/api/v1/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(result.error ?? "Could not sign in. Please try again.");
        return;
      }
      window.location.assign("/admin");
    } catch {
      setError("Could not reach the CMSN Tasker API. Check that the API and database are running.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={styles.page}>
      <a className={styles.brand} href="/" aria-label="CMSN Tasker home">
        <span className={styles.brandMark}>c</span> cmsn<span className={styles.brandLight}>tasker</span>
      </a>
      <section className={styles.card} aria-labelledby="login-title">
        <div className={styles.eyebrow}>ADMINISTRATION</div>
        <h1 id="login-title">Welcome back.</h1>
        <p className={styles.intro}>Sign in to manage the CMSN Tasker marketplace.</p>
        <form onSubmit={handleSubmit} className={styles.form}>
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@example.com" />
          <label htmlFor="password">Password</label>
          <div className={styles.passwordField}>
            <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
            <button className={styles.passwordToggle} type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>
              {showPassword ? (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0112 5c5.2 0 8.8 4.4 10 7-.5 1.1-1.4 2.4-2.6 3.5M6.2 6.2C3.9 7.6 2.5 9.7 2 12c1.2 2.6 4.8 7 10 7 1.3 0 2.5-.3 3.6-.8"/></svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>
              )}
            </button>
          </div>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <button className={styles.submit} type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in to admin"}<span aria-hidden="true">→</span>
          </button>
        </form>
        <p className={styles.secure}><span aria-hidden="true">●</span> Protected Super Admin access</p>
      </section>
      <p className={styles.back}><a href="/">← Back to CMSN Tasker</a></p>
    </main>
  );
}
