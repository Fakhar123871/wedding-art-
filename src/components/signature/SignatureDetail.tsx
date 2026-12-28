"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  Maximize2,
  MessageSquare,
  Play,
} from "lucide-react";
import type { SignatureTemplate } from "@/data/signature";
import { signatureTemplates } from "@/data/signature";
import type { TemplateCapabilities } from "@/lib/template-capabilities";
import { hasHtmlEditor } from "@/data/html-editor-ids";
import { SignatureCard } from "@/components/signature/SignatureCard";

function useHrefFor(template: SignatureTemplate) {
  // Schema-driven designs edit in the HTML editor; the rest go to contact.
  return hasHtmlEditor(template.id)
    ? `/editor/html/${template.id}`
    : `/contact?design=${template.id}`;
}

/** Burgundy pill CTA used across the reference detail page. */
const ctaClass =
  "inline-flex items-center gap-2 rounded-full border border-transparent bg-[#7a1c2a] px-6 py-3.5 text-[0.9rem] font-medium text-white transition-all duration-300 hover:bg-[#661624] hover:shadow-[0_16px_34px_-18px_rgba(122,28,42,0.8)]";

const chipClass =
  "inline-flex items-center gap-2 rounded-full border border-[#ddd4c2] bg-white px-4 py-2.5 text-[0.8rem] text-ink/75 transition hover:border-[#123a35] hover:text-[#123a35]";

export function SignatureDetail({
  template,
}: {
  template: SignatureTemplate;
  capabilities?: TemplateCapabilities;
}) {
  const [frameKey, setFrameKey] = useState(0);
  const [thumbOk, setThumbOk] = useState(true);
  const frameWrapRef = useRef<HTMLDivElement>(null);
  const useHref = useHrefFor(template);
  const demoHref = `/designs/${template.id}/demo`;

  const related = signatureTemplates
    .filter((t) => t.id !== template.id && t.category === template.category)
    .slice(0, 3);
  const more = related.length >= 3 ? related : signatureTemplates.filter((t) => t.id !== template.id).slice(0, 3);

  // Tag row: occasion + what the design is perfect for (mirrors the reference chips).
  const tags = Array.from(new Set([template.category, ...template.perfectFor])).slice(0, 7);

  const replay = () => setFrameKey((k) => k + 1);

  return (
    <div className="bg-[#fbf7ee]">
      <div className="mx-auto w-full max-w-[1180px] px-5 pb-20 pt-6 sm:px-6 sm:pt-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-[0.85rem] text-ink/60" aria-label="Breadcrumb">
          <Link href="/" className="transition hover:text-ink">
            Home
          </Link>
          <span className="text-ink/35">/</span>
          <Link href="/signature" className="transition hover:text-ink">
            Designs
          </Link>
          <span className="text-ink/35">/</span>
          <span className="text-ink/80">{template.title}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:mt-8 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:gap-14">
          {/* LEFT: sticky live preview */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div
              ref={frameWrapRef}
              className="relative mx-auto w-full overflow-hidden rounded-[2.5rem] border-[10px] border-[#17191a] bg-[#0f1a14] shadow-[0_30px_80px_-30px_rgba(29,44,37,0.45)]"
            >
              <div className="relative aspect-[9/16] w-full bg-[#0f1a14]">
                <iframe
                  key={frameKey}
                  src={template.livePath}
                  title={`${template.title} invitation preview`}
                  className="h-full w-full border-0"
                  allow="autoplay; fullscreen"
                />
              </div>
            </div>

            <div className="mx-auto mt-5 flex flex-wrap items-center justify-center gap-3">
              <button type="button" onClick={replay} className={chipClass}>
                <Play className="h-3.5 w-3.5" /> Replay opening
              </button>
              <Link href={demoHref} className={chipClass}>
                Preview
              </Link>
              <Link href={demoHref} className={chipClass}>
                <Maximize2 className="h-3.5 w-3.5" /> Open Full Screen
              </Link>
            </div>

            {template.builder && (
              <div className="mx-auto mt-7 max-w-[22rem] text-center">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-ink/45">Card style</p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  {["Gulnar", "Champa", "Zamurrad"].map((name, i) => (
                    <span
                      key={name}
                      className={
                        i === 0
                          ? "rounded-full border border-[#123a35] bg-[#123a35] px-3.5 py-1.5 text-[0.75rem] text-ivory"
                          : "rounded-full border border-[#ddd4c2] bg-white px-3.5 py-1.5 text-[0.75rem] text-ink/70"
                      }
                    >
                      {name}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-[0.76rem] leading-relaxed text-ink/50">
                  Three Mughal design directions, selectable inside the live builder.
                </p>
              </div>
            )}
          </div>

          {/* RIGHT: content */}
          <div className="min-w-0">
            {/* Tag chips */}
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#ddd4c2] bg-white px-3.5 py-1.5 text-[0.78rem] text-ink/70"
                >
                  {tag}
                </span>
              ))}
            </div>

            <p className="mt-6 text-[0.78rem] font-medium uppercase tracking-[0.14em] text-ink/55">
              Digital {template.category} invitation
            </p>

            <h1 className="mt-3 font-serif text-[3rem] leading-[1] tracking-[-0.02em] text-ink sm:text-[3.75rem]">
              {template.title}
            </h1>

            <p className="mt-5 max-w-[38rem] text-[1.06rem] leading-[1.75] text-ink/75">
              {template.longDescription}
            </p>

            <div className="mt-8">
              <Link href={useHref} className={ctaClass}>
                Use this design <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <p className="mt-5 text-[0.9rem] text-ink/65">
              <span className="text-ink/40 line-through">Rs 4,999</span>{" "}
              <span className="font-semibold text-ink">Rs 2,999</span> once, with everything included. Build and
              preview for free.
            </p>

            <p className="mt-7 flex max-w-[38rem] items-start gap-3 text-[0.88rem] leading-[1.75] text-ink/65">
              <MessageSquare className="mt-1 h-4 w-4 shrink-0 text-ink/45" />
              <span>
                Rather we did it? Send us your names, dates and venues on WhatsApp, and we will fill it in for you,
                free, within 24 hours. You check it and publish.{" "}
                <Link href="/contact" className="text-[#7a1c2a] underline decoration-[#7a1c2a]/40 underline-offset-4 hover:decoration-[#7a1c2a]">
                  Ask us on WhatsApp
                </Link>{" "}
                or{" "}
                <Link href="/contact" className="text-[#7a1c2a] underline decoration-[#7a1c2a]/40 underline-offset-4 hover:decoration-[#7a1c2a]">
                  leave your number
                </Link>
                .
              </span>
            </p>

            {/* How it opens */}
            <div className="mt-9 rounded-[1.25rem] border border-[#e5dcc9] bg-white p-5 sm:p-6">
              <div className="grid gap-5 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-start sm:gap-6">
                <div className="relative aspect-[3/4] w-[8rem] overflow-hidden rounded-[0.75rem] border border-[#e5dcc9] bg-[#efe6d2]">
                  {thumbOk ? (
                    <Image
                      src={`/templates/${template.id}/card-cover.png`}
                      alt={`${template.title} cover`}
                      fill
                      className="object-cover"
                      sizes="128px"
                      onError={() => setThumbOk(false)}
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center p-3 text-center font-serif text-[0.95rem] text-ink/70">
                      {template.title}
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="font-sans text-[1.05rem] font-semibold text-ink">How it opens</h2>
                  <p className="mt-2.5 text-[0.92rem] leading-[1.75] text-ink/65">{template.howItOpens}</p>
                </div>
              </div>
            </div>

            {/* What your guests will see */}
            <div className="mt-5 rounded-[1.25rem] border border-[#e5dcc9] bg-white p-5 sm:p-6">
              <h2 className="flex items-center gap-2.5 font-sans text-[1.05rem] font-semibold text-ink">
                <Check className="h-4 w-4 text-[#123a35]" /> What your guests will see
              </h2>
              <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {template.guestSees.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[0.9rem] leading-[1.65] text-ink/70">
                    <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-[#123a35]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Features */}
            <div className="mt-5 rounded-[1.25rem] border border-[#e5dcc9] bg-white p-5 sm:p-6">
              <h2 className="font-sans text-[1.05rem] font-semibold text-ink">Included with this design</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {template.features.map((f) => (
                  <span
                    key={f}
                    className="rounded-full border border-[#ddd4c2] bg-[#faf7f0] px-3.5 py-1.5 text-[0.8rem] text-ink/70"
                  >
                    {f}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-[0.85rem] text-ink/55">
                <span className="font-medium text-ink/70">Perfect for:</span> {template.perfectFor.join(" · ")}
              </p>
            </div>
          </div>
        </div>

        {/* More designs */}
        <div className="mt-16 border-t border-[#e5dcc9] pt-12">
          <h2 className="font-serif text-[2rem] tracking-[-0.02em] text-ink sm:text-[2.4rem]">
            {template.category === "Wedding" ? "More designs for weddings" : `More ${template.category.toLowerCase()} designs`}
          </h2>
          <div className="mt-8 grid gap-x-6 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
            {more.map((t, i) => (
              <SignatureCard key={t.id} template={t} pattern={i} />
            ))}
          </div>
          <div className="mt-10">
            <Link
              href="/signature"
              className="inline-flex items-center gap-2 text-[0.8rem] font-medium uppercase tracking-[0.14em] text-[#123a35] underline decoration-[#123a35]/30 underline-offset-4 transition hover:decoration-[#123a35]"
            >
              View all designs <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
