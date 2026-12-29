"use client";

import { Heart, House, LayoutGrid, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "Home", icon: House, match: /^\/$/ },
  { href: "/categories", label: "Category", icon: LayoutGrid, match: /^\/(categories|shop|product)/ },
  { href: "/wishlist", label: "Wishlist", icon: Heart, match: /^\/wishlist/ },
  { href: "/profile", label: "Profile", icon: UserRound, match: /^\/(profile|orders)/ },
];

/** The tab bar on phones; wider screens have these links in the header. */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Tabs"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-[#f7f7f7] pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid h-[68px] grid-cols-4">
        {TABS.map(({ href, label, icon: Icon, match }) => {
          const active = match.test(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1.5 text-[11px]",
                  active ? "font-bold text-brand" : "font-medium text-muted"
                )}
              >
                <Icon aria-hidden className={cn("size-[22px]", active && "fill-current")} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
