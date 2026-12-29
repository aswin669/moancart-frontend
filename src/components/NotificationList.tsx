"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Button, EmptyState, Loading } from "@/components/ui";
import { useShop } from "@/context/ShopContext";
import { getNotifications } from "@/lib/ordersApi";
import { useLoad } from "@/lib/useLoad";
import { formatDate } from "@/lib/utils";

export function NotificationList() {
  const { setNotifications, markNotificationsSeen } = useShop();
  const { data: items, error, reload } = useLoad(getNotifications);

  // The bell's dot goes away once the list has been shown.
  useEffect(() => {
    if (items) setNotifications(items);
  }, [items, setNotifications]);
  useEffect(() => {
    if (items) markNotificationsSeen();
  }, [items, markNotificationsSeen]);

  if (error) {
    return (
      <EmptyState title="Notifications could not be loaded" action={<Button onClick={reload}>Try again</Button>}>
        {error}
      </EmptyState>
    );
  }
  if (!items) return <Loading label="Loading notifications" />;
  if (items.length === 0) return <EmptyState title="No notifications yet" />;
  return (
    <ul className="max-w-3xl space-y-3">
      {items.map((item) => (
        <li key={item.id} className="relative rounded-2xl border border-line bg-white p-5 shadow-card">
          <p className="font-bold">
            {item.link ? (
              <Link href={item.link} className="after:absolute after:inset-0 hover:text-brand">
                {item.title}
              </Link>
            ) : (
              item.title
            )}
          </p>
          <p className="mt-1 text-sm font-medium lining-nums text-ink/85">{item.body}</p>
          <p className="mt-2 text-xs font-medium lining-nums text-muted">{formatDate(item.createdAt)}</p>
        </li>
      ))}
    </ul>
  );
}
