import Link from "next/link";

import { HELP_LINKS, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "@/lib/site";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All products" },
      { href: "/categories", label: "Categories" },
      { href: "/shop?onSale=true", label: "Offers" },
    ],
  },
  {
    title: "Your account",
    links: [
      { href: "/profile", label: "Profile" },
      { href: "/orders", label: "Orders" },
      { href: "/wishlist", label: "Wishlist" },
      { href: "/cart", label: "Cart" },
    ],
  },
  { title: "Help", links: HELP_LINKS },
];

/** Phones have the tab bar and menu instead. */
export function Footer() {
  return (
    <footer className="hidden bg-brand text-white md:block">
      <div className="mx-auto grid max-w-[1240px] grid-cols-[2fr_1fr_1fr_1fr] gap-10 px-8 py-14">
        <div>
          <p className="text-2xl font-extrabold tracking-tight">{SITE_NAME}</p>
          <p className="mt-3 max-w-xs text-white/80">{SITE_DESCRIPTION}</p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="font-bold">{column.title}</p>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-white/80 underline-offset-4 hover:text-white hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="border-t border-white/15 py-5 text-center text-sm lining-nums text-white/70">
        © {new Date().getFullYear()} {SITE_TITLE}
      </p>
    </footer>
  );
}
