import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

type FieldProps = {
  label?: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
  optional?: boolean;
};

export function Field({ label, htmlFor, error, hint, children, className, optional }: FieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="flex items-center justify-between font-sans text-[0.62rem] uppercase tracking-[0.18em] text-stone"
        >
          <span>{label}</span>
          {optional && <span className="normal-case tracking-normal text-mist">Optional</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-[0.7rem] font-light text-[#9b3f33]">{error}</p>
      ) : hint ? (
        <p className="text-[0.7rem] font-light text-mist">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("input-lux", className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn("input-lux min-h-24 resize-y", className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn("input-lux cursor-pointer appearance-none pr-8", className)} {...props}>
      {children}
    </select>
  );
}

export function Checkbox({
  label,
  description,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; description?: string }) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3", className)}>
      <input
        type="checkbox"
        className="mt-[3px] h-4 w-4 shrink-0 appearance-none border border-ink/30 bg-white/50 checked:border-gold checked:bg-gold"
        {...props}
      />
      <span>
        <span className="block text-sm font-light text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-xs font-light text-mist">{description}</span>}
      </span>
    </label>
  );
}
