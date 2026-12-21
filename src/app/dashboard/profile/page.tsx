import type { Metadata } from "next";
import { ProfileClient } from "@/components/dashboard/ProfileClient";

export const metadata: Metadata = {
  title: "Profile",
  description: "Manage your InvitationArts studio details.",
};

export default function ProfilePage() {
  return <ProfileClient />;
}
