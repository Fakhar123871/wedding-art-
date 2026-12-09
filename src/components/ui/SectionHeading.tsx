import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  link,
  linkLabel = "View all",
  className,
  dark = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  link?: string;
  linkLabel?: string;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        align === "center" && "md:flex-col md:items-center md:text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
        {eyebrow && (
          <div className={cn("mb-4 flex items-center gap-3", align === "center" && "justify-center")}>
            <span className="h-px w-8 bg-gold" />
            <span className={cn("eyebrow", dark ? "text-gold-light" : "text-gold")}>{eyebrow}</span>
            {align === "center" && <span className="h-px w-8 bg-gold" />}
          </div>
        )}
        <h2
          className={cn(
            "display-title text-[2.1rem] leading-[1.02] sm:text-[2.8rem] lg:text-[3.4rem]",
            dark ? "text-ivory" : "text-ink",
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "mt-5 max-w-xl text-[0.92rem] font-light leading-[1.8]",
              align === "center" && "mx-auto",
              dark ? "text-ivory/55" : "text-stone",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {link && (
        <Link
          href={link}
          className={cn(
            "link-underline shrink-0 font-sans text-[0.66rem] uppercase tracking-[0.2em]",
            dark ? "text-gold-light hover:text-ivory" : "text-gold-deep hover:text-ink",
          )}
        >
          {linkLabel} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
