import type { Metadata } from "next";
import { AdminOrdersPage } from "@/components/admin/AdminOrdersPage";

export const metadata: Metadata = { title: "Orders" };

export default function AdminOrdersRoute() {
  return <AdminOrdersPage />;
}
