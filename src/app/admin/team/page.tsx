import type { Metadata } from "next";

import { TeamView } from "@/components/admin/TeamView";

export const metadata: Metadata = { title: "Team" };

export default function AdminTeamPage() {
  return <TeamView />;
}
