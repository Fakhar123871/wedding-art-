import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getTemplate, templates } from "@/data/templates";
import { EditorClient } from "@/components/editor/EditorClient";

type Props = { params: Promise<{ id: string }> };

export const instant = false;

export function generateStaticParams() {
  return templates.map((template) => ({ id: template.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const template = getTemplate(id);
  if (!template) return { title: "Editor" };
  return {
    title: `Edit ${template.title}`,
    description: `Customise ${template.title} in the InvitationArts studio editor.`,
  };
}

export default async function EditorPage({ params }: Props) {
  const { id } = await params;
  const template = getTemplate(id);
  if (!template) notFound();
  return (
    <Suspense
      fallback={
        <div className="flex h-[100dvh] flex-col items-center justify-center gap-4 bg-[#0d1813] text-ivory">
          <span className="flex h-12 w-12 items-center justify-center border border-gold/40 font-serif text-lg text-gold-light">
            IA
          </span>
          <p className="font-serif text-xl">Preparing your studio…</p>
          <div className="h-px w-24 overflow-hidden bg-white/10">
            <div className="h-full w-1/2 animate-pulse bg-gold" />
          </div>
        </div>
      }
    >
      <EditorClient template={template} />
    </Suspense>
  );
}
