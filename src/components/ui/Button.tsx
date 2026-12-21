import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "gold" | "outline" | "ghost" | "light" | "dark" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

const base =
  "inline-flex items-center justify-center gap-2 select-none whitespace-nowrap font-sans font-normal uppercase tracking-[0.16em] transition-all duration-300 disabled:opacity-45 disabled:pointer-events-none border";

const variants: Record<Variant, string> = {
  primary:
    "border-transparent bg-ink text-ivory hover:bg-charcoal hover:shadow-[0_14px_30px_-18px_rgba(36,33,28,0.65)]",
  gold: "border-transparent bg-gold text-[#241a08] hover:shadow-[0_14px_30px_-16px_rgba(140,108,62,0.6)]",
  outline:
    "border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-ivory",
  ghost: "border-transparent text-ink hover:bg-ink/[0.05]",
  light: "border-transparent bg-ivory text-ink hover:bg-white",
  dark: "border-transparent bg-ink text-ivory hover:bg-[#37332c]",
  danger: "border-transparent bg-[#71201f] text-white hover:bg-[#652020]",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[0.6rem]",
  md: "h-10 px-5 text-[0.63rem]",
  lg: "h-12 px-7 text-[0.68rem]",
  icon: "h-10 w-10 p-0",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
} = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  loading,
  icon,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={buttonClasses({ variant, size, className })}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}
