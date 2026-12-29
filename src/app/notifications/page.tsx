import type { Metadata } from "next";

import { NotificationList } from "@/components/NotificationList";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <>
      <PageTitle>Notifications</PageTitle>
      <NotificationList />
    </>
  );
}
