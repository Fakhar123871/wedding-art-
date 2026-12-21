import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeProps = {
  children: ReactNode;
  variant?: "gold" | "ink" | "outline" | "sage" | "rose" | "muted" | "success";
  className?: string;
};

const styles = {
  gold: "bg-gold/12 text-gold-deep border-gold/25",
  ink: "bg-ink text-ivory border-ink",
  outline: "bg-transparent text-stone border-ink/20",
  sage: "bg-[#7f9279]/12 text-[#4e6556] border-[#7f9279]/25",
  rose: "bg-[#cb9282]/15 text-[#8c5f56] border-[#cb9282]/30",
  muted: "bg-ink/[0.04] text-stone border-ink/10",
  success: "bg-[#dfe9dd] text-[#3f5c3b] border-[#a9bda5]",
} as const;

export function Badge({ children, variant = "gold", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 border px-2 py-[3px] font-sans text-[0.55rem] uppercase tracking-[0.18em]",
        styles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
