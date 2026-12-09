import type { Metadata } from "next";
import { OverviewClient } from "@/components/dashboard/OverviewClient";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your InvitationArts studio overview.",
};

export default function DashboardPage() {
  return <OverviewClient />;
}
