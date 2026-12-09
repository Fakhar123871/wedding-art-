import type { Metadata } from "next";
import { AdminTemplates } from "@/components/admin/AdminTemplates";

export const metadata: Metadata = { title: "Template Management" };

export default function AdminTemplatesPage() {
  return <AdminTemplates />;
}
