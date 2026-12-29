"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { BottomNav } from "@/components/BottomNav";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ShopProvider } from "@/context/ShopContext";

/**
 * The page may still be on its way when React starts on slow phones. As the
 * direct child of an HTML element that makes React lose its place and render
 * everything again (error 418); inside a component of its own it does not.
 */
function PageSlot({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** Everything around a page of the shop. The admin panel brings its own. */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (/^\/admin(\/|$)/.test(pathname)) return <PageSlot>{children}</PageSlot>;

  return (
    <ShopProvider>
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-brand px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="mx-auto min-h-[60vh] max-w-[1240px] px-5 pb-28 md:px-8 md:pb-20">
        <PageSlot>{children}</PageSlot>
      </main>
      <Footer />
      <BottomNav />
    </ShopProvider>
  );
}
