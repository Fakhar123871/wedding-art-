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
  if (!template) return { title: "Editor preview" };
  return {
    title: `${template.title} · New editor preview`,
    description: `Preview of the new InvitationArts editor for ${template.title}.`,
  };
}

/** Test route for the new editor shell; the existing /editor/html/[id] stays. */
export default async function HtmlNextEditorPage({ params }: Props) {
  const { id } = await params;
  const template = getHtmlTemplate(id);
  if (!template) notFound();
  return <NextEditorClient template={template} />;
}
