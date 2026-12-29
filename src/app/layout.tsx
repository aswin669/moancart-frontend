import type { Metadata, Viewport } from "next";
import { Raleway } from "next/font/google";
import type { ReactNode } from "react";

import { AppShell } from "@/components/AppShell";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";

import "./globals.css";

const raleway = Raleway({ subsets: ["latin"], variable: "--font-raleway" });

export const metadata: Metadata = {
  title: { default: `${SITE_TITLE} | Online shopping`, template: `%s | ${SITE_TITLE}` },
  description: SITE_DESCRIPTION,
};

export const viewport: Viewport = { themeColor: "#e4f5ff" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={raleway.variable}>
      <body className="font-sans antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
