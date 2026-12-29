"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { AuthForm } from "@/components/AuthForm";
import { Button, Field, FormError, Loading, Panel } from "@/components/ui";
import { useShop } from "@/context/ShopContext";
import { logoutCustomer, setCustomerUser } from "@/lib/customerAuth";
import { updateProfile } from "@/lib/ordersApi";
import { errorMessage } from "@/lib/utils";

const LINKS = [
  { href: "/orders", label: "My orders" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/notifications", label: "Notifications" },
];

/** `next`: where to go after signing in. */
export function ProfileView({ next }: { next: string | null }) {
  const router = useRouter();
  const { ready, user, notify } = useShop();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!ready) return <Loading />;
  if (!user) return <AuthForm onDone={next ? () => router.replace(next) : undefined} />;

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      setCustomerUser(await updateProfile({ name: String(form.get("name")), phone: String(form.get("phone")) }));
      notify("Your details are saved");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      <Panel className="p-0">
        <div className="flex items-center gap-4 border-b border-line p-5">
          <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-brand text-xl font-bold text-white">
            {user.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{user.name}</p>
            <p className="truncate text-sm font-medium lining-nums text-muted">{user.email}</p>
          </div>
        </div>
        <ul>
          {LINKS.map((link) => (
            <li key={link.href} className="border-b border-line">
              <Link href={link.href} className="flex items-center justify-between px-5 py-4 font-semibold hover:text-brand">
                {link.label}
                <ChevronRight aria-hidden className="size-5 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="p-5">
          <Button variant="outline" className="w-full" onClick={logoutCustomer}>
            Sign out
          </Button>
        </div>
      </Panel>
      <Panel>
        <h2 className="mb-4 text-lg font-bold">Your details</h2>
        <form onSubmit={save} className="space-y-4">
          <Field label="Name" name="name" autoComplete="name" required maxLength={120} defaultValue={user.name} />
          <Field label="Phone" name="phone" type="tel" autoComplete="tel" defaultValue={user.phone ?? ""} />
          {error && <FormError>{error}</FormError>}
          <Button type="submit" disabled={busy}>
            Save
          </Button>
        </form>
      </Panel>
    </div>
  );
}
