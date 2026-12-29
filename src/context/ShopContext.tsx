"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";

import { addCartItem, getCart, mergeCart } from "@/lib/cartApi";
import { getCustomerUser, SESSION_EVENT, setCustomerUser } from "@/lib/customerAuth";
import { getNotifications } from "@/lib/ordersApi";
import { errorMessage } from "@/lib/utils";
import { getWishlist, toggleWishlistItem } from "@/lib/wishlistApi";
import type { Product } from "@/types/catalog";
import type { Cart, CustomerUser, Notification } from "@/types/order";

const SEEN_KEY = "moancart_notifications_seen";

interface ShopState {
  /** False until the browser's stored session has been read. */
  ready: boolean;
  user: CustomerUser | null;
  cart: Cart | null;
  setCart: (cart: Cart) => void;
  reloadCart: () => Promise<void>;
  addToCart: (product: Product, qty?: number, size?: string | null) => Promise<boolean>;
  wishlist: Product[] | null;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: Product) => Promise<void>;
  setNotifications: (items: Notification[]) => void;
  hasUnread: boolean;
  markNotificationsSeen: () => void;
  /** Call with the user from login or register: keeps the visitor's cart. */
  finishSignIn: (user: CustomerUser) => Promise<void>;
  notify: (message: string) => void;
}

const ShopContext = createContext<ShopState | null>(null);

export function useShop(): ShopState {
  const value = useContext(ShopContext);
  if (!value) throw new Error("useShop must be used inside ShopProvider");
  return value;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [cart, setCart] = useState<Cart | null>(null);
  const [wishlist, setWishlist] = useState<Product[] | null>(null);
  const [notifications, setNotifications] = useState<Notification[] | null>(null);
  const [seenAt, setSeenAt] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const notify = useCallback((message: string) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    const read = () => {
      setUser(getCustomerUser());
      setSeenAt(window.localStorage.getItem(SEEN_KEY) ?? "");
      setReady(true);
    };
    read();
    window.addEventListener(SESSION_EVENT, read);
    // Signing in or out in another tab.
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(SESSION_EVENT, read);
      window.removeEventListener("storage", read);
    };
  }, []);

  const userId = user?.id ?? null;

  useEffect(() => {
    if (!ready) return;
    let current = true;
    const keep =
      <T,>(set: (value: T) => void) =>
      (value: T) => {
        if (current) set(value);
      };
    setWishlist(userId ? null : []);
    // The pages that need these show their own error; here they only feed badges.
    getCart().then(keep(setCart), () => {});
    getNotifications().then(keep(setNotifications), () => {});
    if (userId) getWishlist().then(keep(setWishlist), () => {});
    return () => {
      current = false;
    };
  }, [ready, userId]);

  const reloadCart = useCallback(async () => setCart(await getCart()), []);

  const addToCart = useCallback(
    async (product: Product, qty = 1, size: string | null = null) => {
      try {
        setCart(await addCartItem({ productId: product.id, qty, size }));
        notify(`${product.name} added to your cart`);
        return true;
      } catch (err) {
        notify(errorMessage(err));
        return false;
      }
    },
    [notify]
  );

  const toggleWishlist = useCallback(
    async (product: Product) => {
      if (!userId) {
        notify("Sign in to save items to your wishlist");
        router.push(`/profile?next=${encodeURIComponent(pathname)}`);
        return;
      }
      try {
        const { wishlisted } = await toggleWishlistItem(product.id);
        setWishlist((items) => {
          const others = (items ?? []).filter((item) => item.id !== product.id);
          return wishlisted ? [product, ...others] : others;
        });
        notify(wishlisted ? "Saved to your wishlist" : "Removed from your wishlist");
      } catch (err) {
        notify(errorMessage(err));
      }
    },
    [notify, pathname, router, userId]
  );

  const finishSignIn = useCallback(async (signedIn: CustomerUser) => {
    // The cart stays under the visitor's id if this fails, so sign-in goes on.
    await mergeCart().catch(() => {});
    setCustomerUser(signedIn);
  }, []);

  const latest = notifications?.[0]?.createdAt ?? "";
  const markNotificationsSeen = useCallback(() => {
    if (!latest) return;
    window.localStorage.setItem(SEEN_KEY, latest);
    setSeenAt(latest);
  }, [latest]);

  const value = useMemo<ShopState>(
    () => ({
      ready,
      user,
      cart,
      setCart,
      reloadCart,
      addToCart,
      wishlist,
      isWishlisted: (id) => wishlist?.some((item) => item.id === id) ?? false,
      toggleWishlist,
      setNotifications,
      hasUnread: latest > seenAt,
      markNotificationsSeen,
      finishSignIn,
      notify,
    }),
    [ready, user, cart, reloadCart, addToCart, wishlist, toggleWishlist, latest, seenAt, markNotificationsSeen, finishSignIn, notify]
  );

  return (
    <ShopContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex justify-center md:bottom-8"
      >
        {toast && (
          <p className="rounded-full bg-ink px-5 py-3 text-center text-sm font-medium text-white shadow-lg">
            {toast}
          </p>
        )}
      </div>
    </ShopContext.Provider>
  );
}
