import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSignatureTemplate, signatureTemplates } from "@/data/signature";
import { SignatureLiveViewer } from "@/components/signature/SignatureLiveViewer";

type Props = { params: Promise<{ id: string }> };

export const instant = false;

export function generateStaticParams() {
  return signatureTemplates.map((template) => ({ id: template.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const template = getSignatureTemplate(id);
  if (!template) return { title: "Live invitation" };
  return {
    title: `${template.title} — Live Invitation`,
    description: template.description,
  };
}

export default async function SignatureLivePage({ params }: Props) {
  const { id } = await params;
  const template = getSignatureTemplate(id);
  if (!template) notFound();
  return <SignatureLiveViewer template={template} />;
}
