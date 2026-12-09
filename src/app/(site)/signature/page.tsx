import type { Metadata } from "next";
import { SignatureGallery } from "@/components/signature/SignatureGallery";
import { signatureTemplates } from "@/data/signature";

export const metadata: Metadata = {
  title: "Digital Invitation Designs",
  description:
    "Seventeen live, hand-crafted digital invitation designs with original opening animations, music, countdowns, directions and RSVP.",
};

export default function SignaturePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-[#123a35] text-[#f4efe4]">
        <div className="jaali-pattern pointer-events-none absolute inset-0 opacity-[0.08]" />
        <div className="pointer-events-none absolute -right-52 -top-72 h-[760px] w-[760px] rounded-full bg-[radial-gradient(circle,rgba(224,165,58,0.16),transparent_65%)]" />
        <div className="pointer-events-none absolute -left-40 bottom-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(5,20,16,0.55),transparent_70%)]" />

        <div className="relative mx-auto w-full max-w-[1164px] px-5 pb-14 pt-12 sm:px-6 sm:pb-16 sm:pt-14 lg:pb-[4.5rem] lg:pt-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e0c58a]/35 bg-white/[0.03] px-3.5 py-1.5 text-[0.54rem] uppercase tracking-[0.18em] text-[#f0d79f]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e0a53a]" />
            {signatureTemplates.length} designs
          </div>

          <h1 className="display-title mt-5 max-w-[1000px] text-[2.8rem] leading-[1] text-[#f8f3e8] sm:text-[3.7rem] lg:text-[5rem]">
            Digital invitation designs
          </h1>

          <p className="mt-5 max-w-[660px] text-[0.92rem] font-light leading-[1.7] text-[#f4efe4]/65 sm:text-[0.98rem]">
            Every design opens onto a scene of its own, then becomes an invitation with your names, a
            card for every function, a countdown, directions and replies you can count.
          </p>
        </div>
      </section>

      <SignatureGallery />
    </>
  );
}
