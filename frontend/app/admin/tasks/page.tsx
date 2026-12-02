"use client";

import { useEffect, useState } from "react";
import styles from "../admin.module.css";

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
type Task = { id: string; title: string; category: string; customer: string; suburb: string; status: string; budget_min_cents: number | null; budget_max_cents: number | null; currency: string; created_at: string };

function money(task: Task) {
  if (task.budget_min_cents == null && task.budget_max_cents == null) return "Not set";
  const format = (value: number) => new Intl.NumberFormat("en-AU", { style: "currency", currency: task.currency || "AUD", maximumFractionDigits: 0 }).format(value / 100);
  if (task.budget_min_cents != null && task.budget_max_cents != null) return `${format(task.budget_min_cents)}–${format(task.budget_max_cents)}`;
  return format(task.budget_min_cents ?? task.budget_max_cents ?? 0);
}

export default function AdminTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${apiBase}/api/v1/admin/tasks`, { credentials: "include", cache: "no-store" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (response.status === 401) { window.location.replace("/login"); return; }
        if (!response.ok) throw new Error(data.error ?? "Could not load tasks.");
        setTasks(data.tasks ?? []);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load tasks."))
      .finally(() => setLoading(false));
  }, []);

  return <>
    <div className={styles.headingRow}><div><div className={styles.kicker}>MARKETPLACE</div><h1>Tasks</h1><p>Review task posts stored in the marketplace database.</p></div><span className={styles.dateLabel}>LATEST 100</span></div>
    {error && <div className={styles.error} role="alert">{error}</div>}
    <section className={styles.tableCard}>
      <div className={styles.tableHeader}><div><h2>Task posts</h2><p>{loading ? "Loading records…" : `${tasks.length} task${tasks.length === 1 ? "" : "s"} shown`}</p></div></div>
      <div className={styles.tableScroll}><table className={styles.dataTable}><thead><tr><th>Task</th><th>Customer</th><th>Location</th><th>Budget</th><th>Status</th><th>Created</th></tr></thead><tbody>
        {!loading && tasks.map((task) => <tr key={task.id}><td><b>{task.title}</b><small>{task.category || "Uncategorised"}</small></td><td>{task.customer}</td><td>{task.suburb || "—"}</td><td>{money(task)}</td><td><span className={`${styles.statusPill} ${styles[`status_${task.status}`] ?? ""}`}>{task.status.replaceAll("_", " ")}</span></td><td>{new Date(task.created_at).toLocaleDateString("en-AU")}</td></tr>)}
        {!loading && tasks.length === 0 && <tr><td colSpan={6} className={styles.emptyCell}>No task posts yet. Published task posts will appear here.</td></tr>}
      </tbody></table></div>
    </section>
  </>;
}
