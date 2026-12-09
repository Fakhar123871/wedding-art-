import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import type { ReactNode } from "react";

export type LegalSection = { id: string; title: string; body: ReactNode };

export function LegalPage({
  eyebrow,
  title,
  updated,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <div className="bg-ivory">
      <section className="relative overflow-hidden border-b border-ink/10 bg-paper/50">
        <div className="pointer-events-none absolute -right-20 -top-32 h-[380px] w-[380px] rounded-full border border-gold/12" />
        <div className="container-lux relative pb-12 pt-9 sm:pb-14 sm:pt-12">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 text-[0.58rem] uppercase tracking-[0.15em] text-mist transition hover:text-ink">
            <ArrowLeft className="h-3 w-3" /> Back to InvitationArts
          </Link>
          <p className="eyebrow text-gold">{eyebrow}</p>
          <h1 className="mt-3 font-serif text-[2.6rem] leading-[1.02] text-ink sm:text-[3.4rem]">{title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-[0.62rem] font-light text-mist">
            <span>Last updated {updated}</span>
            <span className="h-3 w-px bg-ink/15" />
            <span>Written for this demonstration</span>
          </div>
        </div>
      </section>

      <section className="container-lux py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[260px_1fr] lg:gap-16">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <p className="eyebrow mb-3 text-gold">On this page</p>
              <nav className="space-y-1 border-l border-ink/10">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="block border-l-2 border-transparent py-1.5 pl-3 text-[0.7rem] font-light text-stone transition hover:border-gold/50 hover:text-ink"
                  >
                    {section.title}
                  </a>
                ))}
              </nav>
              <div className="mt-6 border border-gold/25 bg-gold/[0.04] p-4">
                <Mail className="h-4 w-4 text-gold-deep" />
                <p className="mt-2 font-serif text-lg leading-tight">A question?</p>
                <p className="mt-1 text-[0.66rem] font-light leading-relaxed text-stone">
                  Write to the studio and we will answer personally.
                </p>
                <Link href="/contact" className="mt-2 inline-block text-[0.56rem] uppercase tracking-[0.12em] text-gold-deep">
                  Contact us
                </Link>
              </div>
            </div>
          </aside>

          <div>
            <p className="max-w-2xl border-b border-ink/10 pb-6 font-serif text-[1.25rem] font-light leading-[1.7] text-ink/80">
              {intro}
            </p>
            <div className="prose-lux mt-8 max-w-3xl">
              {sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-28">
                  <h2 className="!mt-10 first:!mt-0">{section.title}</h2>
                  {section.body}
                </section>
              ))}
            </div>
            <div className="mt-10 border border-ink/10 bg-cream/30 p-5 text-[0.7rem] font-light leading-relaxed text-stone">
              This policy is illustrative content for the InvitationArts frontend demonstration. It is
              not legal advice and no data is processed on a server.
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/terms" className="border border-ink/15 px-4 py-2.5 text-[0.58rem] uppercase tracking-[0.12em] text-stone transition hover:border-ink/30 hover:text-ink">
                Terms & Conditions
              </Link>
              <Link href="/privacy" className="border border-ink/15 px-4 py-2.5 text-[0.58rem] uppercase tracking-[0.12em] text-stone transition hover:border-ink/30 hover:text-ink">
                Privacy Policy
              </Link>
              <Link href="/refund-policy" className="border border-ink/15 px-4 py-2.5 text-[0.58rem] uppercase tracking-[0.12em] text-stone transition hover:border-ink/30 hover:text-ink">
                Refund Policy
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
