"use client";

import { Bell, Heart, Menu, ShoppingCart, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, type ReactNode } from "react";

import { SearchBar } from "@/components/SearchBar";
import { useShop } from "@/context/ShopContext";
import { HELP_LINKS, SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop all" },
  { href: "/categories", label: "Categories" },
  { href: "/shop?onSale=true", label: "Offers" },
];

const ACCOUNT_LINKS = [
  { href: "/orders", label: "My orders" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/profile", label: "Profile" },
];

/** Pages where phones show the search bar under the logo. */
const SEARCH_PAGES = ["/", "/shop", "/categories"];

function IconLink({
  href,
  label,
  className,
  children,
}: {
  href: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cn(
        "relative grid size-10 place-items-center rounded-full text-brand transition-colors hover:bg-white/80 md:size-11",
        className
      )}
    >
      {children}
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const { cart, wishlist, hasUnread } = useShop();
  const cartCount = cart?.itemCount ?? 0;

  useEffect(() => menu.current?.close(), [pathname]);

  return (
    <header className="sticky top-0 z-30 bg-[#e4f5ff]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-1.5 px-3.5 md:h-20 md:gap-6 md:px-8">
        <button
          type="button"
          aria-label="Menu"
          onClick={() => menu.current?.showModal()}
          className="grid size-10 place-items-center rounded-full text-brand lg:hidden"
        >
          <Menu aria-hidden className="size-6" />
        </button>
        <Link href="/" className="text-lg font-extrabold tracking-tight text-brand md:text-2xl">
          {SITE_NAME}
        </Link>
        <nav aria-label="Main" className="hidden gap-6 lg:flex">
          {LINKS.slice(1).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap font-semibold text-ink/80 underline-offset-8 hover:text-brand hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Suspense fallback={<div className="hidden flex-1 md:block" />}>
          <SearchBar className="hidden flex-1 md:flex" />
        </Suspense>
        <div className="ml-auto flex md:gap-1">
          <IconLink
            href="/wishlist"
            label={wishlist?.length ? `Wishlist, ${wishlist.length} saved` : "Wishlist"}
            className="hidden md:grid"
          >
            <Heart aria-hidden className="size-6" />
          </IconLink>
          <IconLink href="/notifications" label={hasUnread ? "Notifications, new" : "Notifications"}>
            <Bell aria-hidden className="size-[22px] md:size-6" />
            {hasUnread && (
              <span className="absolute right-2 top-2 size-2.5 rounded-full border-2 border-[#e4f5ff] bg-brand" />
            )}
          </IconLink>
          <IconLink href="/cart" label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}>
            <ShoppingCart aria-hidden className="size-[22px] md:size-6" />
            {cartCount > 0 && (
              <span className="absolute right-0 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[10px] font-bold lining-nums text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </IconLink>
          <IconLink href="/profile" label="Profile" className="hidden md:grid">
            <UserRound aria-hidden className="size-6" />
          </IconLink>
        </div>
      </div>
      {SEARCH_PAGES.includes(pathname) && (
        <Suspense fallback={<div className="h-[54px] md:hidden" />}>
          <SearchBar filters className="px-5 pb-3 pt-1 md:hidden" />
        </Suspense>
      )}

      <dialog
        ref={menu}
        aria-label="Menu"
        onClick={(e) => {
          // The backdrop, or a link (which may lead to the same page).
          if (e.target === e.currentTarget || (e.target as Element).closest("a")) menu.current?.close();
        }}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-white p-0 text-ink"
      >
        <div className="flex h-full flex-col overflow-y-auto p-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-lg font-extrabold text-brand">{SITE_NAME}</span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => menu.current?.close()}
              className="grid size-10 place-items-center rounded-full text-brand"
            >
              <X aria-hidden className="size-6" />
            </button>
          </div>
          <nav aria-label="Menu" className="flex flex-col">
            {[...LINKS, ...ACCOUNT_LINKS].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="border-b border-line py-3.5 font-semibold last:border-0 hover:text-brand"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <nav aria-label="Help" className="mt-6 flex flex-col text-sm">
            {HELP_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="py-2.5 font-medium text-muted hover:text-brand">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
