import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTemplate, templates } from "@/data/templates";
import { InvitationPreviewClient } from "@/components/invitation/InvitationPreviewClient";

type Props = { params: Promise<{ id: string }> };

export const instant = false;

export function generateStaticParams() {
  return templates.map((template) => ({ id: template.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const template = getTemplate(id);
  if (!template) return { title: "Invitation not found" };
  return {
    title: `${template.title} — ${template.category} Invitation`,
    description: template.description,
  };
}

export default async function InvitationPreviewPage({ params }: Props) {
  const { id } = await params;
  const template = getTemplate(id);
  if (!template) notFound();
  return <InvitationPreviewClient template={template} />;
}
