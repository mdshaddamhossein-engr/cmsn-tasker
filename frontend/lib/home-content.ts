import content from "../content/home.json";

export type HomeContent = typeof content;
export const defaultHomeContent: HomeContent = content;

export async function getPublishedHomeContent(): Promise<HomeContent> {
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  try {
    const response = await fetch(`${apiBase}/api/v1/site/home`, { cache: "no-store" });
    if (!response.ok) return defaultHomeContent;
    const result = await response.json() as { content?: HomeContent };
    return result.content ?? defaultHomeContent;
  } catch {
    return defaultHomeContent;
  }
}
