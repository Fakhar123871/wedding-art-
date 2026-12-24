import { CalendarDays, Clock, MapPin, MessageCircle, Music, User } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

type Feature = {
  icon: typeof Music;
  title: string;
  copy: string;
  comingSoon?: boolean;
};

const features: Feature[] = [
  {
    icon: Music,
    title: "Music on the first tap",
    copy: "Every design opens with its own score, matched to the mood of the card.",
  },
  {
    icon: CalendarDays,
    title: "A page for every function",
    copy: "Mehndi, Nikkah, Baraat, Walima — each with its own date, venue and schedule.",
  },
  {
    icon: Clock,
    title: "A live countdown",
    copy: "Guests see exactly how long until the day, and add each event to their calendar in one tap.",
  },
  {
    icon: MapPin,
    title: "Directions to every venue",
    copy: "Each address links straight to the map, so nobody gets lost on the way.",
  },
  {
    icon: MessageCircle,
    title: "RSVP, wishes and contacts",
    copy: "Replies, blessings and the family's phone and WhatsApp numbers, all inside the invitation.",
  },
  {
    icon: User,
    title: "A personal link for every guest",
    copy: "Each guest greeted by name from one master invitation.",
    comingSoon: true,
  },
];

export function FeaturesSection() {
  return (
    <section className="border-t border-ink/10 bg-ivory">
      <div className="container-lux py-16 sm:py-20 lg:py-24">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Inside every invitation"
            title={
              <>
                The touches guests
                <br />
                <span className="italic text-gold-deep">remember.</span>
              </>
            }
            description="Not just a picture of a card. Every design is a small, working invitation."
          />
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={Math.min(index * 0.06, 0.3)}>
              <div className="group flex h-full flex-col border border-ink/10 bg-white/60 p-6 transition hover:border-gold/35">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/35 bg-ivory text-gold-deep">
                    <feature.icon className="h-4 w-4" strokeWidth={1.4} />
                  </span>
                  {feature.comingSoon && (
                    <span className="rounded-full border border-ink/15 px-2.5 py-1 text-[0.5rem] uppercase tracking-[0.14em] text-mist">
                      Coming soon
                    </span>
                  )}
                </div>
                <h3 className="mt-5 font-serif text-[1.3rem] leading-tight text-ink">{feature.title}</h3>
                <p className="mt-2 text-[0.8rem] font-light leading-[1.8] text-stone">{feature.copy}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
