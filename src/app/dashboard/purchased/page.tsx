import type { Metadata } from "next";
import { InvitationCollection } from "@/components/dashboard/InvitationCollection";

export const metadata: Metadata = {
  title: "Purchased",
  description: "Your unlocked InvitationArts invitations.",
};

export default function PurchasedPage() {
  return <InvitationCollection initialFilter="purchased" />;
}
