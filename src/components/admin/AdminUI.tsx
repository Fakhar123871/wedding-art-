import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-ink/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow text-gold">{eyebrow}</p>}
        <h2 className="mt-1 font-serif text-[1.8rem] leading-tight text-ink sm:text-[2.2rem]">{title}</h2>
        {description && <p className="mt-2 max-w-2xl text-[0.78rem] font-light leading-relaxed text-stone">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function AdminStatCard({
  label,
  value,
  note,
  change,
  icon,
  tone = "light",
}: {
  label: string;
  value: string | number;
  note: string;
  change?: number;
  icon?: ReactNode;
  tone?: "light" | "dark" | "gold";
}) {
  const dark = tone !== "light";
  return (
    <div
      className={cn(
        "relative overflow-hidden border p-5 sm:p-6",
        tone === "dark" ? "border-[#1f1c18] bg-[#182a21] text-ivory" : tone === "gold" ? "border-gold/30 bg-gold/[0.08]" : "border-ink/10 bg-ivory",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className={cn("text-[0.52rem] uppercase tracking-[0.16em]", dark ? "text-ivory/40" : "text-mist")}>{label}</p>
        {icon && <span className={cn("flex h-8 w-8 items-center justify-center border", dark ? "border-white/15 text-gold-light" : "border-gold/20 text-gold-deep")}>{icon}</span>}
      </div>
      <p className={cn("mt-3 font-serif text-[2rem] leading-none", dark ? "text-ivory" : "text-ink")}>{value}</p>
      <div className="mt-2 flex items-center gap-2">
        {typeof change === "number" && (
          <span className={cn("flex items-center gap-0.5 text-[0.58rem]", change >= 0 ? "text-[#4f6b4d]" : "text-[#9b3f33]")}>
            {change >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(change)}%
          </span>
        )}
        <p className={cn("text-[0.58rem] font-light", dark ? "text-ivory/35" : "text-mist")}>{note}</p>
      </div>
      <div className={cn("pointer-events-none absolute -bottom-10 -right-10 h-28 w-28 rounded-full border", dark ? "border-white/5" : "border-ink/5")} />
    </div>
  );
}

export function AdminPanel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("min-w-0 border border-ink/10 bg-ivory", className)}>
      <div className="flex items-start justify-between gap-3 border-b border-ink/10 px-5 py-4">
        <div>
          <h3 className="font-serif text-lg leading-tight text-ink">{title}</h3>
          {description && <p className="mt-0.5 text-[0.64rem] font-light text-mist">{description}</p>}
        </div>
        {action}
      </div>
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function AdminEmpty({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center border border-dashed border-ink/15 px-6 py-14 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/25 text-gold">✦</span>
      <p className="mt-4 font-serif text-xl text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-[0.75rem] font-light leading-relaxed text-stone">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
