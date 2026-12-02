"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import styles from "./admin.module.css";

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
type User = { id: string; email: string; display_name: string };

const nav = [
  { group: "WORKSPACE", label: "Overview", href: "/admin", icon: "▦" },
  { group: "MARKETPLACE", label: "Tasks", href: "/admin/tasks", icon: "◷" },
  { group: "MARKETPLACE", label: "People", href: "/admin/people", icon: "♙" },
  { group: "WEBSITE", label: "Site content", href: "/admin/site-content", icon: "▤" },
];

const headings: Record<string, string> = {
  "/admin": "Overview",
  "/admin/tasks": "Tasks",
  "/admin/people": "People",
  "/admin/site-content": "Site content",
};

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`${apiBase}/api/v1/auth/me`, { credentials: "include", cache: "no-store" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (response.status === 401) { window.location.replace("/login"); return; }
        if (!response.ok || !data.user) throw new Error(data.error ?? "Could not verify the admin session.");
        if (active) setUser(data.user as User);
      })
      .catch((error: unknown) => {
        if (active) setAuthError(error instanceof Error ? error.message : "Could not connect to the API.");
      });
    return () => { active = false; };
  }, []);

  async function signOut() {
    try { await fetch(`${apiBase}/api/v1/auth/logout`, { method: "POST", credentials: "include" }); }
    finally { window.location.assign("/login"); }
  }

  const currentHeading = headings[pathname] ?? "Site content";

  return (
    <main className={styles.shell}>
      <aside className={styles.sidebar} aria-label="Admin navigation">
        <a className={styles.brand} href="/"><span className={styles.brandMark}>c</span><span>cmsn<span className={styles.brandLight}>tasker</span></span></a>
        <nav className={styles.navigation}>
          {nav.map((item, index) => (
            <div className={styles.navItemWrap} key={item.href}>
              {(index === 0 || nav[index - 1].group !== item.group) && <div className={styles.sideLabel}>{item.group}</div>}
              <a className={pathname === item.href ? styles.navActive : styles.navLink} href={item.href} aria-current={pathname === item.href ? "page" : undefined}>
                <span className={styles.navIcon} aria-hidden="true">{item.icon}</span>{item.label}
              </a>
            </div>
          ))}
        </nav>
        <div className={styles.sidebarFoot}><span className={styles.statusDot} /> CMSN Tasker administration</div>
      </aside>

      <section className={styles.mainViewport}>
        <header className={styles.topbar}>
          <div><span className={styles.breadcrumb}>CMSN TASKER</span><span className={styles.breadcrumbDivider}>/</span><b>{currentHeading}</b></div>
          <div className={styles.account}><span className={styles.avatar}>{user?.display_name?.slice(0, 1).toUpperCase() ?? "A"}</span><span className={styles.accountName}>{user?.display_name ?? "Loading admin…"}</span><button onClick={signOut}>Sign out</button></div>
        </header>
        <div className={styles.scrollPane}>
          <div className={styles.content}>
            {authError ? <div className={styles.error} role="alert">{authError}</div> : null}
            {children}
          </div>
        </div>
      </section>
    </main>
  );
}
