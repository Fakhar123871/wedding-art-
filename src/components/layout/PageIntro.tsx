import Link from "next/link";
import type { ReactNode } from "react";

export function PageIntro({
  eyebrow,
  title,
  description,
  breadcrumb,
  children,
  art,
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  breadcrumb: string;
  children?: ReactNode;
  art?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-ink/10 bg-paper/50">
      <div className="pointer-events-none absolute -right-20 -top-32 h-[420px] w-[420px] rounded-full border border-gold/12" />
      <div className="pointer-events-none absolute right-16 top-10 h-56 w-56 rounded-full border border-gold/10" />
      <div className="container-lux relative pb-12 pt-9 sm:pb-16 sm:pt-12">
        <nav className="mb-7 flex items-center gap-2 text-[0.58rem] uppercase tracking-[0.15em] text-mist">
          <Link href="/" className="transition hover:text-ink">
            Home
          </Link>
          <span>/</span>
          <span className="text-ink">{breadcrumb}</span>
        </nav>
        <div className={`flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between ${art ? "" : ""}`}>
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-gold" />
              <span className="eyebrow text-gold">{eyebrow}</span>
            </div>
            <h1 className="display-title text-[2.5rem] leading-[0.99] text-ink sm:text-[3.4rem] lg:text-[4rem]">
              {title}
            </h1>
            <p className="mt-5 max-w-xl text-[0.92rem] font-light leading-[1.85] text-stone">{description}</p>
            {children && <div className="mt-7">{children}</div>}
          </div>
          {art && <div className="hidden w-[250px] shrink-0 lg:block">{art}</div>}
        </div>
      </div>
    </section>
  );
}
