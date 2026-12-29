"use client";

import {
  Bell,
  ExternalLink,
  FolderTree,
  History,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Menu,
  Package,
  ShoppingCart,
  Star,
  Store,
  TicketPercent,
  TrendingUp,
  Undo2,
  UserCog,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";

import { AdminContext } from "@/components/admin/AdminContext";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { ToastProvider } from "@/components/admin/parts";
import { EmptyState, Loading } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { ADMIN_SESSION_EVENT, getAdminUser, logoutAdmin, setAdminUser } from "@/lib/adminAuth";
import { ROLES } from "@/lib/adminRoles";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { AdminUser, Permission } from "@/types/admin";

/** `needs` is left out where every admin may go. */
const NAV: Array<{ label: string; href: string; icon: LucideIcon; needs?: Permission }> = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, needs: "dashboard.read" },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart, needs: "orders.read" },
  { label: "Returns", href: "/admin/returns", icon: Undo2, needs: "orders.read" },
  { label: "Profit", href: "/admin/profit", icon: TrendingUp, needs: "dashboard.read" },
  { label: "Products", href: "/admin/products", icon: Package, needs: "catalog.read" },
  { label: "Categories", href: "/admin/categories", icon: FolderTree, needs: "catalog.read" },
  { label: "Reviews", href: "/admin/reviews", icon: Star, needs: "catalog.read" },
  { label: "Coupons", href: "/admin/coupons", icon: TicketPercent, needs: "marketing.read" },
  { label: "Banners", href: "/admin/banners", icon: ImageIcon, needs: "marketing.read" },
  { label: "Customers", href: "/admin/customers", icon: Users, needs: "customers.read" },
  { label: "Messages", href: "/admin/notifications", icon: Bell, needs: "marketing.read" },
  { label: "Store details", href: "/admin/store", icon: Store, needs: "store.read" },
  { label: "Team", href: "/admin/team", icon: UserCog, needs: "team.read" },
  { label: "Activity", href: "/admin/activity", icon: History, needs: "activity.read" },
  { label: "Password", href: "/admin/account", icon: KeyRound },
];

const mayOpen = (user: AdminUser, item: (typeof NAV)[number]) =>
  !item.needs || user.permissions.includes(item.needs);

const isUnder = (pathname: string, href: string) =>
  href === "/admin" ? pathname === href : pathname.startsWith(href);

const ITEM = "flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-colors";

function Sidebar({ user, onNavigate }: { user: AdminUser; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-brand p-4 text-white [&_:focus-visible]:outline-white">
      <p className="px-3.5 pb-6 pt-2 text-lg font-extrabold tracking-wide">
        {SITE_NAME} <span className="block text-xs font-semibold tracking-normal text-white/75">Admin</span>
      </p>
      <nav aria-label="Admin">
        <ul className="space-y-1">
          {NAV.filter((item) => mayOpen(user, item)).map(({ label, href, icon: Icon }) => {
            const active = isUnder(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(ITEM, active ? "bg-white text-brand" : "hover:bg-white/10")}
                >
                  <Icon aria-hidden className="size-5" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto space-y-1 pt-6">
        <a href="/" target="_blank" rel="noopener" className={cn(ITEM, "hover:bg-white/10")}>
          <ExternalLink aria-hidden className="size-5" />
          Open the shop
        </a>
        <button type="button" onClick={logoutAdmin} className={cn(ITEM, "hover:bg-white/10")}>
          <LogOut aria-hidden className="size-5" />
          Sign out
        </button>
        <p className="truncate px-3.5 pt-2 text-xs font-medium text-white/75">
          {user.email}
          {ROLES[user.role] && <span className="block">{ROLES[user.role].label}</span>}
        </p>
      </div>
    </div>
  );
}

/** See AppShell: a page must not be the direct child of an HTML element. */
function PageSlot({ children }: { children: ReactNode }) {
  return <Suspense fallback={<Loading />}>{children}</Suspense>;
}

/** The page, unless this role has no business there. */
function Guarded({ user, children }: { user: AdminUser; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const item = NAV.find(({ href }) => isUnder(pathname, href));
  const allowed = !item || mayOpen(user, item);
  // The first page this role does have, for people arriving at /admin.
  const start = NAV.find((other) => mayOpen(user, other))?.href;
  const redirect = !allowed && pathname === "/admin" && start !== "/admin/account";

  useEffect(() => {
    if (redirect && start) router.replace(start);
  }, [redirect, router, start]);

  if (allowed) return <PageSlot>{children}</PageSlot>;
  if (redirect) return <Loading />;
  return (
    <EmptyState title="This page is not part of your role">Ask an owner if you need it.</EmptyState>
  );
}

/** Menu around every admin page, or the sign-in screen. */
export function AdminShell({ children }: { children: ReactNode }) {
  // Undefined until the browser has told us who is signed in.
  const [user, setUser] = useState<AdminUser | null | undefined>(undefined);
  const drawer = useRef<HTMLDialogElement>(null);
  const closeDrawer = () => drawer.current?.close();

  useEffect(() => {
    const read = () => setUser(getAdminUser());
    read();
    window.addEventListener(ADMIN_SESSION_EVENT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(ADMIN_SESSION_EVENT, read);
      window.removeEventListener("storage", read);
    };
  }, []);

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    // The role may have changed since signing in. When this fails, the API
    // still refuses what is not allowed.
    adminApi.me().then(setAdminUser, () => {});
  }, [userId]);

  if (user === undefined) {
    return (
      <main className="mx-auto max-w-md p-6">
        <Loading />
      </main>
    );
  }
  if (!user) return <AdminLogin />;

  return (
    <AdminContext value={user}>
      <ToastProvider>
        <div className="min-h-dvh lg:pl-60">
          <aside className="fixed inset-y-0 left-0 hidden w-60 lg:block">
            <Sidebar user={user} />
          </aside>
          <header className="sticky top-0 z-30 flex h-14 items-center gap-2 bg-brand px-3 text-white lg:hidden">
            <button
              type="button"
              aria-label="Menu"
              onClick={() => drawer.current?.showModal()}
              className="grid size-11 place-items-center rounded-full"
            >
              <Menu aria-hidden className="size-6" />
            </button>
            <span className="font-extrabold tracking-wide">{SITE_NAME}</span>
            <span className="text-sm font-semibold text-white/75">Admin</span>
          </header>
          <dialog
            ref={drawer}
            aria-label="Menu"
            onClick={(e) => e.target === e.currentTarget && closeDrawer()}
            className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-brand lg:hidden"
          >
            <button
              type="button"
              aria-label="Close menu"
              onClick={closeDrawer}
              className="absolute right-3 top-4 z-10 grid size-11 place-items-center rounded-full text-white"
            >
              <X aria-hidden className="size-6" />
            </button>
            <Sidebar user={user} onNavigate={closeDrawer} />
          </dialog>
          <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 md:px-8 md:pt-9">
            <Guarded user={user}>{children}</Guarded>
          </main>
        </div>
      </ToastProvider>
    </AdminContext>
  );
}
