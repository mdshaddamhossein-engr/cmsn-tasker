import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CMSN Tasker | Australian task marketplace",
  description: "Find trusted local help or discover tasks across Australia.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-AU"><body>{children}</body></html>;
}
