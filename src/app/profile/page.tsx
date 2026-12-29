import type { Metadata } from "next";

import { ProfileView } from "@/components/ProfileView";
import { PageTitle } from "@/components/ui";
import { safeNextPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  return (
    <>
      <PageTitle>Profile</PageTitle>
      <ProfileView next={safeNextPath(typeof next === "string" ? next : null)} />
    </>
  );
}
