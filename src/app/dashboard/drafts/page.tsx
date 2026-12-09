import type { Metadata } from "next";
import { InvitationCollection } from "@/components/dashboard/InvitationCollection";

export const metadata: Metadata = {
  title: "Drafts",
  description: "Your in-progress InvitationArts designs.",
};

export default function DraftsPage() {
  return <InvitationCollection initialFilter="drafts" />;
}
