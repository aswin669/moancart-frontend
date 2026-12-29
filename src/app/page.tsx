import { connection } from "next/server";

import { HomeView } from "@/components/HomeView";
import { getHome } from "@/lib/publicApi";

export default async function HomePage() {
  // Rendered per request, so building the site does not need the API running.
  await connection();
  return <HomeView home={await getHome()} />;
}
