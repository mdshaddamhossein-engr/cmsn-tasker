"use client";

import { useEffect, useState, type ReactNode } from "react";
import { defaultHomeContent } from "../../../lib/home-content";
import styles from "../admin.module.css";

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
type JSONValue = string | number | boolean | null | JSONValue[] | { [key: string]: JSONValue };
type PathPart = string | number;
type PageState = { draft: JSONValue; published_at: string | null; is_published: boolean; version: number };

const sectionOrder = ["hero", "navigation", "categories", "tasksSection", "how", "audiences", "safety", "faq", "callToAction", "brand", "seo", "footer"];
const sectionTitles: Record<string, string> = {
  tasksSection: "Featured tasks",
  how: "How it works",
  audiences: "Customer and tasker sections",
  callToAction: "Call to action",
  seo: "SEO metadata",
  faq: "FAQ",
};

function labelFor(key: string) {
  return key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]/g, " ").replace(/^./, (letter) => letter.toUpperCase());
}

const sectionDescriptions: Record<string, string> = {
  seo: "Search title and description shown in browser and search results.",
  brand: "The name displayed in the site header and footer.",
  navigation: "Header menu labels and the sections they link to.",
  hero: "The main homepage headline, intro and call to action.",
  categories: "Popular service categories and their descriptions.",
  tasksSection: "Featured tasks and the heading above them.",
  how: "The steps that explain how the marketplace works.",
  audiences: "Homepage messages for customers and taskers.",
  safety: "Trust and safety copy and its supporting points.",
  faq: "Common questions and answers on the homepage.",
  callToAction: "The closing message and button before the footer.",
  footer: "Footer description, links and legal text.",
};

function blankLike(value: JSONValue): JSONValue {
  if (Array.isArray(value)) return [];
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, blankLike(child)]));
  if (typeof value === "string") return "";
  if (typeof value === "number") return 0;
  if (typeof value === "boolean") return false;
  return null;
}

function updatePath(root: JSONValue, path: PathPart[], nextValue: JSONValue): JSONValue {
  if (path.length === 0) return nextValue;
  const [head, ...tail] = path;
  if (Array.isArray(root) && typeof head === "number") {
    return root.map((item, index) => index === head ? updatePath(item, tail, nextValue) : item);
  }
  if (root && typeof root === "object" && !Array.isArray(root) && typeof head === "string") {
    return { ...root, [head]: updatePath(root[head], tail, nextValue) };
  }
  return root;
}

function getEmptyItem(path: PathPart[]): JSONValue {
  let value = defaultHomeContent as unknown as JSONValue;
  for (const part of path) {
    if (Array.isArray(value) && typeof part === "number") value = value[part] ?? null;
    else if (value && typeof value === "object" && !Array.isArray(value) && typeof part === "string") value = value[part] ?? null;
    else return "";
  }
  return Array.isArray(value) && value.length ? blankLike(value[0]) : "";
}

function EditorValue({ value, path, onChange, onRemove }: { value: JSONValue; path: PathPart[]; onChange: (path: PathPart[], value: JSONValue) => void; onRemove?: () => void }): ReactNode {
  if (Array.isArray(value)) {
    return <fieldset className={styles.editorArray}>
      <legend>{labelFor(String(path[path.length - 1] ?? "Items"))}</legend>
      {value.map((item, index) => <div className={styles.editorArrayItem} key={index}>
        <div className={styles.editorArrayHead}><b>{typeof item === "object" && item !== null && !Array.isArray(item) ? `${labelFor(String(path[path.length - 1] ?? "Item"))} ${index + 1}` : `Item ${index + 1}`}</b><button type="button" className={styles.removeButton} onClick={() => onChange(path, value.filter((_, itemIndex) => itemIndex !== index))}>Remove</button></div>
        <EditorValue value={item} path={[...path, index]} onChange={onChange} />
      </div>)}
      <button type="button" className={styles.addButton} onClick={() => onChange(path, [...value, value.length ? blankLike(value[0]) : getEmptyItem(path)])}>+ Add item</button>
    </fieldset>;
  }

  if (value && typeof value === "object") {
    return <fieldset className={styles.editorObject}>
      {path.length > 1 && <legend>{labelFor(String(path[path.length - 1]))}</legend>}
      <div className={styles.editorFields}>{Object.entries(value).map(([key, child]) => <EditorField key={key} label={labelFor(key)} value={child} path={[...path, key]} onChange={onChange} />)}</div>
      {onRemove && <button type="button" className={styles.removeButton} onClick={onRemove}>Remove item</button>}
    </fieldset>;
  }

  const key = String(path[path.length - 1] ?? "value");
  const multiline = /body|description|answer|subtitle|intro|footnote|legal|tagline/i.test(key);
  return <label className={styles.editorField}><span>{labelFor(key)}</span>{multiline
    ? <textarea rows={3} value={String(value ?? "")} onChange={(event) => onChange(path, event.target.value)} />
    : <input type="text" value={String(value ?? "")} onChange={(event) => onChange(path, event.target.value)} />}</label>;
}

function EditorField({ label, value, path, onChange }: { label: string; value: JSONValue; path: PathPart[]; onChange: (path: PathPart[], value: JSONValue) => void }) {
  if (value && typeof value === "object") return <EditorValue value={value} path={path} onChange={onChange} />;
  return <EditorValue value={value} path={path} onChange={onChange} />;
}

export default function SiteContentPage() {
  const [page, setPage] = useState<PageState | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`${apiBase}/api/v1/admin/site-content/home`, { credentials: "include", cache: "no-store" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (response.status === 401) { window.location.replace("/login"); return; }
        if (!response.ok) throw new Error(data.error ?? "Could not load homepage content.");
        setPage(data as PageState);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load homepage content."))
      .finally(() => setLoading(false));
  }, []);

  function changeContent(path: PathPart[], value: JSONValue) {
    setPage((current) => current ? { ...current, draft: updatePath(current.draft, path, value) } : current);
  }

  async function saveDraft(): Promise<boolean> {
    if (!page) return false;
    setSaving(true); setError(""); setMessage("");
    try {
      const response = await fetch(`${apiBase}/api/v1/admin/site-content/home`, {
        method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: page.draft }),
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 401) { window.location.replace("/login"); return false; }
      if (!response.ok) throw new Error(result.error ?? "Could not save the draft.");
      setPage((current) => current ? { ...current, version: result.version } : current);
      setMessage("Draft saved. It is not public until you publish it.");
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save the draft.");
      return false;
    } finally { setSaving(false); }
  }

  async function publish() {
    if (!page) return;
    const saved = await saveDraft();
    if (!saved) return;
    setSaving(true); setError("");
    try {
      const response = await fetch(`${apiBase}/api/v1/admin/site-content/home/publish`, { method: "POST", credentials: "include" });
      const result = await response.json().catch(() => ({}));
      if (response.status === 401) { window.location.replace("/login"); return; }
      if (!response.ok) throw new Error(result.error ?? "Could not publish the homepage.");
      setPage((current) => current ? { ...current, is_published: true, published_at: result.published_at, version: result.published_version } : current);
      setMessage("Homepage published. The public landing page now shows these changes.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not publish the homepage.");
    } finally { setSaving(false); }
  }

  if (loading) return <div className={styles.loadingCard}>Loading site content…</div>;
  if (!page) return <><div className={styles.headingRow}><div><div className={styles.kicker}>WEBSITE</div><h1>Site content</h1></div></div><div className={styles.error} role="alert">{error || "Homepage content is not initialized."} Run the site content seed command once after migrations.</div></>;

  return <>
    <div className={styles.headingRow}><div><div className={styles.kicker}>WEBSITE CMS</div><h1>Site content</h1><p>Edit homepage sections, then publish them to the public website.</p></div><a className={styles.secondaryLink} href="/" target="_blank" rel="noreferrer">View website ↗</a></div>
    <div className={styles.cmsToolbar}><div className={styles.publishState}><span className={page.is_published ? styles.statePublished : styles.stateDraft}>{page.is_published ? "Published" : "Not published"}</span><span>Draft v{page.version}{page.published_at ? ` · Last published ${new Date(page.published_at).toLocaleString("en-AU")}` : " · No published version yet"}</span></div><div className={styles.cmsActions}><button className={styles.secondaryButton} onClick={() => void saveDraft()} disabled={saving}>{saving ? "Saving…" : "Save draft"}</button><button className={styles.publishButton} onClick={() => void publish()} disabled={saving}>{saving ? "Publishing…" : "Publish changes"}</button></div></div>
    {error && <div className={styles.error} role="alert">{error}</div>}
    {message && <div className={styles.success} role="status">{message}</div>}
    <section className={styles.editorCard}>
      <div className={styles.editorIntro}><h2>Homepage sections</h2><p>Changes to a draft stay private. Publishing updates the live homepage and its search metadata.</p></div>
      <div className={styles.sectionAccordion}>
        {[...sectionOrder.filter((key) => key in (page.draft as Record<string, JSONValue>)), ...Object.keys(page.draft as Record<string, JSONValue>).filter((key) => !sectionOrder.includes(key))].map((key, index) => (
          <details className={styles.contentSection} name="homepage-content-sections" key={key}>
            <summary className={styles.contentSectionSummary}>
              <span className={styles.sectionNumber}>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.sectionSummaryCopy}><b>{sectionTitles[key] ?? labelFor(key)}</b><small>{sectionDescriptions[key] ?? `Content and settings for ${labelFor(key).toLowerCase()}.`}</small></span>
              <span className={styles.sectionChevron} aria-hidden="true" />
            </summary>
            <div className={styles.contentSectionBody}>
              <EditorValue value={(page.draft as Record<string, JSONValue>)[key]} path={[key]} onChange={changeContent} />
            </div>
          </details>
        ))}
      </div>
    </section>
  </>;
}
