import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getSignatureTemplate, signatureTemplates } from "@/data/signature";
import { SignatureLiveViewer } from "@/components/signature/SignatureLiveViewer";

type Props = { params: Promise<{ slug: string }> };

export const instant = false;

export function generateStaticParams() {
  return signatureTemplates.map((template) => ({ slug: template.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const template = getSignatureTemplate(slug);
  if (!template) return { title: "Live invitation" };
  return {
    title: `${template.title} - Live Invitation Demo`,
    description: template.description,
  };
}

async function DemoContent({ params }: Props) {
  const { slug } = await params;
  const template = getSignatureTemplate(slug);
  if (!template) notFound();
  return <SignatureLiveViewer template={template} demoMode />;
}

export default function DesignDemoPage({ params }: Props) {
  return (
    <Suspense>
      <DemoContent params={params} />
    </Suspense>
  );
}
