import { redirect } from "next/navigation";
import { getSignatureTemplate, signatureTemplates } from "@/data/signature";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return signatureTemplates.map((template) => ({ id: template.id }));
}

export default async function SignatureLiveRedirect({ params }: Props) {
  const { id } = await params;
  const template = getSignatureTemplate(id);
  if (!template) redirect("/signature");
  redirect(`/designs/${template.id}/demo`);
}
