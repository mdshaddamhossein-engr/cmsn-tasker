import type { Metadata } from "next";
import "./globals.css";
import { getPublishedHomeContent } from "../lib/home-content";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublishedHomeContent();
  return { title: content.seo.title, description: content.seo.description };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-AU"><body>
    <SiteHeader />
    {children}
    <SiteFooter />
  </body></html>;
}
