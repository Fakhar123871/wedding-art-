import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/layout/PageIntro";
import { EngagementGallery } from "@/components/engagement/EngagementGallery";
import { buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Engagement Templates",
  description:
    "Image-based engagement and event invitation templates — choose a premium card design and personalise it with your names, dates and details.",
};

export default function EngagementTemplatesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Engagement templates"
        title={
          <>
            Image invitations,
            <br />
            <span className="italic text-gold-deep">made personal.</span>
          </>
        }
        description="A library of premium image-based invitation cards — Nikah, Barat, Walima, Mehndi, Engagement and more. Choose a design and the studio will personalise it with your names, dates and details."
        breadcrumb="Engagement Templates"
      >
        <div className="flex flex-wrap gap-3">
          <Link href="/contact?service=engagement" className={buttonClasses({ variant: "primary", size: "md" })}>
            Commission a template <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/gallery" className={buttonClasses({ variant: "outline", size: "md" })}>
            Explore Atelier designs
          </Link>
        </div>
      </PageIntro>

      <EngagementGallery />
    </>
  );
}
