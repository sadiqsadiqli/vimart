import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SiteCredit } from "@/components/layout/site-credit";
import { site } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.slogan}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: "website", locale: "az_AZ", siteName: site.name },
  // Demo mağazadır: axtarış sistemlərində real mağaza kimi görünməsin.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#071d42" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="az">
      <body className="flex min-h-dvh flex-col bg-background font-sans text-foreground antialiased">
        <div className="flex flex-1 flex-col">{children}</div>
        <SiteCredit />
      </body>
    </html>
  );
}
