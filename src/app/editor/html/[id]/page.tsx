import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getHtmlTemplate, htmlTemplates } from "@/data/html-templates";
import { NextEditorClient } from "@/components/html-editor-next/NextEditorClient";

export const instant = false;

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return htmlTemplates.map((template) => ({ id: template.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const template = getHtmlTemplate(id);
  if (!template) return { title: "Editor" };
  return {
    title: `Edit ${template.title}`,
    description: `Customise ${template.title} in the InvitationArts HTML studio.`,
  };
}

/**
 * The editor route now renders the new editor shell (Phase 13 switch).
 * Same URL, same metadata, same preview route and draft namespaces.
 * Rollback: swap `NextEditorClient` back to `HtmlEditorClient`
 * (kept in `src/components/html-editor/` for exactly that purpose).
 */
export default async function HtmlEditorPage({ params }: Props) {
  const { id } = await params;
  const template = getHtmlTemplate(id);
  if (!template) notFound();
  return <NextEditorClient template={template} />;
}
