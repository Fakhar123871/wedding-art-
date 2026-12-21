import type { Metadata } from "next";
import { OrdersClient } from "@/components/dashboard/OrdersClient";

export const metadata: Metadata = {
  title: "Orders",
  description: "Your InvitationArts order history.",
};

export default function OrdersPage() {
  return <OrdersClient />;
}
