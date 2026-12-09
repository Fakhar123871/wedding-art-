import type { Metadata } from "next";
import { InvitationCollection } from "@/components/dashboard/InvitationCollection";

export const metadata: Metadata = {
  title: "My Invitations",
  description: "All of your drafts and purchased InvitationArts designs.",
};

export default function InvitationsPage() {
  return <InvitationCollection initialFilter="all" />;
}
