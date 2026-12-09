import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/PageIntro";
import { ContactForm, ContactDetails } from "@/components/contact/ContactForm";
import { Reveal } from "@/components/ui/Reveal";
import { getTemplate } from "@/data/templates";
import { TemplateArt } from "@/components/invitation/TemplateCard";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to the InvitationArts studio about your celebration, a commission or an existing order.",
};

export default function ContactPage() {
  return (
    <>
      <PageIntro
        eyebrow="Contact"
        breadcrumb="Contact"
        title={
          <>
            Tell us about
            <br />
            <span className="italic text-gold-deep">your celebration.</span>
          </>
        }
        description="A question about a design, a bespoke commission or an invitation already in progress — the studio reads every note."
        art={
          <div className="relative">
            <div className="absolute -inset-2 rotate-2 border border-gold/20" />
            <div className="relative overflow-hidden border border-ink/10">
              <TemplateArt template={getTemplate("rose-atelier")!} />
            </div>
          </div>
        }
      />

      <section className="container-lux py-14 sm:py-18">
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <Reveal>
            <ContactForm />
          </Reveal>
          <Reveal delay={0.1}>
            <ContactDetails />
          </Reveal>
        </div>
      </section>
    </>
  );
}
