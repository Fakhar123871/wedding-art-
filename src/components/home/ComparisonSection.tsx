import { Check } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

type Cell = { value: string; included?: boolean };
type Row = { label: string; digital: Cell; printed: Cell; whatsapp: Cell };

const rows: Row[] = [
  {
    label: "Opening animation",
    digital: { value: "Included", included: true },
    printed: { value: "None" },
    whatsapp: { value: "None" },
  },
  {
    label: "Music",
    digital: { value: "Included", included: true },
    printed: { value: "None" },
    whatsapp: { value: "None" },
  },
  {
    label: "A page for every function",
    digital: { value: "Included", included: true },
    printed: { value: "One card" },
    whatsapp: { value: "One image" },
  },
  {
    label: "Countdown and calendar",
    digital: { value: "Included", included: true },
    printed: { value: "Manual" },
    whatsapp: { value: "None" },
  },
  {
    label: "Venue directions",
    digital: { value: "Every venue", included: true },
    printed: { value: "Small print" },
    whatsapp: { value: "Typed text" },
  },
  {
    label: "RSVP and wishes",
    digital: { value: "In the invitation", included: true },
    printed: { value: "By phone" },
    whatsapp: { value: "By phone" },
  },
  {
    label: "Opens on any phone",
    digital: { value: "No app", included: true },
    printed: { value: "Carry it" },
    whatsapp: { value: "Yes" },
  },
  {
    label: "Printed cost",
    digital: { value: "None", included: true },
    printed: { value: "Print + post" },
    whatsapp: { value: "None" },
  },
];

function Value({ cell }: { cell: Cell }) {
  return (
    <span className={cell.included ? "font-medium text-[#123a35]" : "font-light text-stone"}>
      {cell.included && <Check className="mr-1 inline h-3 w-3 text-gold" aria-hidden />}
      {cell.value}
    </span>
  );
}

export function ComparisonSection() {
  return (
    <section className="border-t border-ink/10 bg-paper/60">
      <div className="container-lux py-16 sm:py-20 lg:py-24">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Digital vs paper"
            title={
              <>
                Why families are moving
                <br />
                <span className="italic text-gold-deep">away from card boxes.</span>
              </>
            }
            description="The same celebration, three ways to send it."
          />
        </Reveal>

        <Reveal delay={0.1} className="mx-auto mt-10 max-w-4xl border border-ink/10 bg-ivory">
          <div className="grid grid-cols-[1.25fr_1fr_1fr_1fr] items-end border-b border-ink/10 bg-cream/50 text-[0.55rem] uppercase tracking-[0.1em] sm:text-[0.6rem]">
            <span className="px-3 py-4 text-mist sm:px-5">What guests get</span>
            <span className="bg-[#123a35] px-2 py-4 text-center text-[#f8f3e8] sm:px-3">Digital invitation</span>
            <span className="px-2 py-4 text-center text-stone sm:px-3">Printed card</span>
            <span className="px-2 py-4 text-center text-stone sm:px-3">WhatsApp image</span>
          </div>
          {rows.map((row, index) => (
            <div
              key={row.label}
              className={`grid grid-cols-[1.25fr_1fr_1fr_1fr] items-stretch text-[0.62rem] sm:text-[0.74rem] ${
                index > 0 ? "border-t border-ink/10" : ""
              }`}
            >
              <span className="px-3 py-3 font-light leading-snug text-ink sm:px-5">{row.label}</span>
              <span className="flex items-center justify-center bg-[#123a35]/[0.05] px-2 py-3 text-center">
                <Value cell={row.digital} />
              </span>
              <span className="flex items-center justify-center px-2 py-3 text-center">
                <Value cell={row.printed} />
              </span>
              <span className="flex items-center justify-center px-2 py-3 text-center">
                <Value cell={row.whatsapp} />
              </span>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
