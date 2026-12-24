import Link from "next/link";
import { ArrowRight, Flower2, Gem, Heart, Music, Sparkles, Users } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const momentCards = [
  {
    title: "Wedding invitations",
    copy: "The ceremony, the reception, and every function in between.",
    href: "/gallery?category=Wedding",
  },
  {
    title: "Engagement invitations",
    copy: "For the yes that started the whole story.",
    href: "/engagement",
  },
  {
    title: "More celebrations",
    copy: "Nikkah, Mehndi, Dholki, Baraat, Walima and anniversaries.",
    href: "/gallery",
  },
];

const occasionIcons = [
  { name: "Nikkah", icon: Heart },
  { name: "Mehndi", icon: Flower2 },
  { name: "Dholki", icon: Music },
  { name: "Baraat", icon: Users },
  { name: "Walima", icon: Sparkles },
  { name: "Anniversary", icon: Gem },
];

const extras = [
  {
    n: "01",
    title: "A voice message from the family",
    copy: "A recorded welcome from the parents, played gently inside the invitation.",
    comingSoon: true,
  },
  {
    n: "02",
    title: "Your own song",
    copy: "Keep a licensed track, or upload the one that means something to you.",
  },
  {
    n: "03",
    title: "Dress code and travel notes",
    copy: "What to wear, where to stay and how to get there, on one page.",
    comingSoon: true,
  },
  {
    n: "04",
    title: "QR pass and photo wall",
    copy: "A scannable entry pass, and one album for every guest's photos.",
    comingSoon: true,
  },
];

export function MomentsSection() {
  return (
    <section id="moments" className="scroll-mt-24 border-t border-ink/10">
      <div className="container-lux py-16 sm:py-20">
        <Reveal>
          <p className="eyebrow text-[#D9A441]">For every celebration</p>
          <h2 className="display-title mt-3 text-[2.1rem] leading-[1.05] text-ink sm:text-[2.6rem]">
            Made for the moments that matter.
          </h2>
        </Reveal>

        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {momentCards.map((card, index) => (
            <Reveal key={card.title} delay={index * 0.06}>
              <Link
                href={card.href}
                className="group flex h-full flex-col rounded-2xl border border-ink/10 bg-white p-6 transition hover:border-[#8E1B3A]/30"
              >
                <p className="font-serif text-[1.4rem] leading-tight text-ink">{card.title}</p>
                <p className="mt-2 flex-1 text-[0.8rem] font-light leading-relaxed text-stone">{card.copy}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[0.58rem] uppercase tracking-[0.18em] text-[#8E1B3A]">
                  Explore <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1} className="mt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 border-t border-ink/10 pt-8">
          {occasionIcons.map(({ name, icon: Icon }) => (
            <Link
              key={name}
              href={`/gallery?category=${name}`}
              className="flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.12em] text-stone transition hover:text-[#8E1B3A]"
            >
              <Icon className="h-4 w-4 text-[#D9A441]" strokeWidth={1.3} /> {name}
            </Link>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export function ExtrasSection() {
  return (
    <section id="extras" className="scroll-mt-24 border-t border-ink/10">
      <div className="container-lux py-16 sm:py-20">
        <Reveal>
          <p className="eyebrow text-[#D9A441]">Inside every invitation</p>
          <h2 className="display-title mt-3 text-[2.1rem] leading-[1.05] text-ink sm:text-[2.6rem]">
            The touches guests remember.
          </h2>
        </Reveal>

        <div className="mt-9 grid gap-5 sm:grid-cols-2">
          {extras.map((extra, index) => (
            <Reveal key={extra.n} delay={index * 0.05}>
              <div className="flex h-full gap-5 rounded-2xl border border-ink/10 bg-white p-6">
                <span className="font-serif text-[2rem] leading-none text-[#D9A441]">{extra.n}</span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-[1.15rem] leading-tight text-ink">{extra.title}</h3>
                    {extra.comingSoon && (
                      <span className="rounded-full border border-ink/15 px-2 py-0.5 text-[0.48rem] uppercase tracking-[0.12em] text-stone">
                        Coming soon
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[0.78rem] font-light leading-relaxed text-stone">{extra.copy}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PartnerBanner() {
  return (
    <section id="partners" className="scroll-mt-24 border-t border-ink/10">
      <div className="container-lux py-12">
        <Reveal>
          <div className="flex flex-col items-center justify-between gap-5 rounded-2xl border border-ink/10 bg-white px-6 py-7 text-center sm:flex-row sm:text-left">
            <div>
              <p className="font-serif text-[1.4rem] leading-tight text-ink">
                Do you plan, photograph or decorate celebrations?
              </p>
              <p className="mt-1 text-[0.78rem] font-light text-stone">
                We work with a small circle of studios and vendors.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-[#8E1B3A]/40 px-5 text-[0.6rem] uppercase tracking-[0.16em] text-[#8E1B3A] transition hover:border-[#8E1B3A] hover:bg-[#8E1B3A] hover:text-white"
            >
              Become a partner <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function FloatingWhatsApp() {
  return (
    <a
      href="/contact"
      aria-label="Message the studio"
      className="fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-12px_rgba(0,0,0,0.45)] transition hover:scale-105"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.5 14.3c-.2.6-1.2 1.2-1.7 1.2-.4 0-1 .1-1.6-.1a13 13 0 0 1-6.6-5.8c-.7-1.2-.7-2.2-.5-2.7.2-.4.5-.9 1-.9h.4c.3 0 .5.1.6.5l.8 1.9c.1.2 0 .4-.1.5l-.4.5c-.1.2-.2.3 0 .6a8 8 0 0 0 3.6 3.1c.3.1.4 0 .6-.1l.8-1c.2-.2.3-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .1 0 .7-.3 1.4Z" />
      </svg>
    </a>
  );
}
