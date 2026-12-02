"use client";

import { useEffect, useState } from "react";
import styles from "../admin.module.css";

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
type Person = { id: string; email: string; display_name: string; is_active: boolean; roles: string[]; created_at: string };

export default function AdminPeoplePage() {
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${apiBase}/api/v1/admin/people`, { credentials: "include", cache: "no-store" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (response.status === 401) { window.location.replace("/login"); return; }
        if (!response.ok) throw new Error(data.error ?? "Could not load people.");
        setPeople(data.people ?? []);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load people."))
      .finally(() => setLoading(false));
  }, []);

  return <>
    <div className={styles.headingRow}><div><div className={styles.kicker}>MARKETPLACE</div><h1>People</h1><p>Review customer, tasker and admin accounts.</p></div><span className={styles.dateLabel}>LATEST 100</span></div>
    {error && <div className={styles.error} role="alert">{error}</div>}
    <section className={styles.tableCard}>
      <div className={styles.tableHeader}><div><h2>Accounts</h2><p>{loading ? "Loading records…" : `${people.length} account${people.length === 1 ? "" : "s"} shown`}</p></div></div>
      <div className={styles.tableScroll}><table className={styles.dataTable}><thead><tr><th>Person</th><th>Role</th><th>Account status</th><th>Joined</th></tr></thead><tbody>
        {!loading && people.map((person) => <tr key={person.id}><td><b>{person.display_name}</b><small>{person.email}</small></td><td><div className={styles.roleList}>{person.roles.length ? person.roles.map((role) => <span className={styles.rolePill} key={role}>{role.replaceAll("_", " ")}</span>) : <span className={styles.muted}>No role assigned</span>}</div></td><td><span className={person.is_active ? styles.connected : styles.disconnected}>{person.is_active ? "Active" : "Disabled"}</span></td><td>{new Date(person.created_at).toLocaleDateString("en-AU")}</td></tr>)}
        {!loading && people.length === 0 && <tr><td colSpan={4} className={styles.emptyCell}>No accounts found.</td></tr>}
      </tbody></table></div>
    </section>
  </>;
}
