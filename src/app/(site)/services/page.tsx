import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/layout/PageIntro";
import { ServicesGrid } from "@/components/services/ServicesGrid";
import { buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Wedding, Nikkah, Mehndi, Dholki, Baraat, Walima, Engagement and Anniversary invitation services — artwork, details and collections for every celebration.",
};

export default function ServicesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Services"
        title={
          <>
            Every celebration,
            <br />
            <span className="italic text-gold-deep">beautifully introduced.</span>
          </>
        }
        description="Eight occasions, one studio. Choose your celebration to see the invitation artwork, details and the collections made for it."
        breadcrumb="Services"
      >
        <div className="flex flex-wrap gap-3">
          <Link href="/gallery" className={buttonClasses({ variant: "primary", size: "md" })}>
            Explore all designs <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/contact" className={buttonClasses({ variant: "outline", size: "md" })}>
            Commission a custom design
          </Link>
        </div>
      </PageIntro>

      <ServicesGrid />
    </>
  );
}
