"use client";

import { useEffect, useState } from "react";
import styles from "./admin.module.css";

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
type Stats = { total_users: number; open_tasks: number; completed_tasks: number; active_categories: number };

export default function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${apiBase}/api/v1/admin/dashboard/stats`, { credentials: "include", cache: "no-store" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (response.status === 401) { window.location.replace("/login"); return; }
        if (!response.ok || !data.stats) throw new Error(data.error ?? "Could not load dashboard data.");
        setStats(data.stats as Stats);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not connect to the API."));
  }, []);

  return <>
    <div className={styles.headingRow}>
      <div><div className={styles.kicker}>ADMIN WORKSPACE</div><h1>Marketplace overview.</h1><p>Here is a clear view of your marketplace at a glance.</p></div>
      <span className={styles.dateLabel}>SUPER ADMIN</span>
    </div>
    {error ? <div className={styles.error} role="alert">{error}</div> : null}
    <section className={styles.stats} aria-label="Marketplace statistics">
      <article className={styles.statCard}><div className={styles.statTop}><span>Total accounts</span><span className={styles.statIcon}>♙</span></div><strong>{stats?.total_users ?? "—"}</strong><small>Registered marketplace users</small></article>
      <article className={styles.statCard}><div className={styles.statTop}><span>Open tasks</span><span className={styles.statIcon}>◷</span></div><strong>{stats?.open_tasks ?? "—"}</strong><small>Published, assigned or in progress</small></article>
      <article className={styles.statCard}><div className={styles.statTop}><span>Completed tasks</span><span className={styles.statIcon}>✓</span></div><strong>{stats?.completed_tasks ?? "—"}</strong><small>Marked complete in the marketplace</small></article>
      <article className={styles.statCard}><div className={styles.statTop}><span>Active categories</span><span className={styles.statIcon}>⌂</span></div><strong>{stats?.active_categories ?? "—"}</strong><small>Available for task discovery</small></article>
    </section>
    <section className={styles.welcome}>
      <div className={styles.welcomeCopy}><div className={styles.kicker}>YOUR WORKSPACE</div><h2>Make the marketplace yours.</h2><p>Manage marketplace activity and keep your public website content up to date from one place.</p><a className={styles.primaryLink} href="/admin/site-content">Edit site content <span>→</span></a></div>
      <div className={styles.welcomeArt} aria-hidden="true"><span>c</span><i /></div>
    </section>
    <section className={styles.activity}>
      <div className={styles.activityHead}><div><div className={styles.kicker}>SYSTEM STATUS</div><h2>Everything in one place.</h2></div><span className={styles.live}><i className={stats ? styles.online : styles.offline} />{stats ? "Live connection" : "Waiting for API"}</span></div>
      <div className={styles.activityRow}><span className={styles.activityIcon}>▤</span><div><b>PostgreSQL database</b><small>Marketplace data and admin sessions</small></div><span className={stats ? styles.connected : styles.disconnected}>{stats ? "Connected" : "Unavailable"}</span></div>
    </section>
    <footer className={styles.footer}>CMSN Tasker Admin <span>Secure workspace · v1</span></footer>
  </>;
}
