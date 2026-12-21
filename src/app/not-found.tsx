import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-ivory px-6 text-center">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/12" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/10" />
      <Link href="/" className="relative mb-10 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center border border-gold/60 font-serif text-lg text-gold-deep">
          IA
        </span>
        <span className="font-serif text-2xl text-ink">InvitationArts</span>
      </Link>
      <p className="relative script-accent text-2xl text-gold/80">A page not found</p>
      <h1 className="relative mt-2 font-serif text-[5rem] leading-none text-ink sm:text-[7rem]">404</h1>
      <h2 className="relative mt-2 max-w-md font-serif text-[1.7rem] leading-tight text-ink">
        This invitation seems to have been mislaid.
      </h2>
      <p className="relative mt-3 max-w-sm text-[0.86rem] font-light leading-relaxed text-stone">
        The page you were looking for may have been moved, renamed or never existed. The gallery is
        still exactly where you left it.
      </p>
      <div className="relative mt-7 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="inline-flex h-11 items-center justify-center gap-2 border border-ink/20 px-6 text-[0.62rem] uppercase tracking-[0.16em] text-ink transition hover:border-ink hover:bg-ink hover:text-ivory">
          <ArrowLeft className="h-3.5 w-3.5" /> Back home
        </Link>
        <Link href="/gallery" className="inline-flex h-11 items-center justify-center gap-2 bg-ink px-6 text-[0.62rem] uppercase tracking-[0.16em] text-ivory transition hover:bg-gold-deep">
          Browse designs <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="relative mt-8 flex gap-5 text-[0.58rem] uppercase tracking-[0.14em] text-mist">
        <Link href="/pricing" className="hover:text-ink">Pricing</Link>
        <Link href="/contact" className="hover:text-ink">Contact</Link>
        <Link href="/faqs" className="hover:text-ink">FAQs</Link>
      </div>
    </div>
  );
}
