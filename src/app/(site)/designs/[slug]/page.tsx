import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getSignatureTemplate, signatureTemplates } from "@/data/signature";
import { SignatureDetail } from "@/components/signature/SignatureDetail";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return signatureTemplates.map((template) => ({ slug: template.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const template = getSignatureTemplate(slug);
  if (!template) return { title: "Invitation design" };
  return {
    title: `${template.title} - ${template.category} Invitation`,
    description: template.longDescription,
  };
}

async function SignatureDetailContent({ params }: Props) {
  const { slug } = await params;
  const template = getSignatureTemplate(slug);
  if (!template) notFound();
  return <SignatureDetail template={template} />;
}

export default function DesignDetailPage({ params }: Props) {
  return (
    <Suspense>
      <SignatureDetailContent params={params} />
    </Suspense>
  );
}
