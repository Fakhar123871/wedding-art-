"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  eyebrow?: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  dark?: boolean;
  hideClose?: boolean;
  className?: string;
};

const sizes = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
  full: "max-w-[96vw]",
};

export function Modal({
  open,
  onClose,
  title,
  eyebrow,
  description,
  children,
  footer,
  size = "md",
  dark = false,
  hideClose = false,
  className,
}: ModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[150] flex items-end justify-center p-0 sm:items-center sm:p-6">
          <motion.button
            aria-label="Close dialog"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-[#0a130e]/65 backdrop-blur-[3px]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title ?? eyebrow ?? "Dialog"}
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.99 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden shadow-[0_40px_120px_-30px_rgba(0,0,0,0.5)]",
              sizes[size],
              dark ? "bg-[#15251d] text-ivory" : "bg-ivory text-ink",
              className,
            )}
          >
            {(title || eyebrow || !hideClose) && (
              <div
                className={cn(
                  "flex items-start justify-between gap-6 border-b px-6 py-5 sm:px-8",
                  dark ? "border-white/10" : "border-ink/10",
                )}
              >
                <div>
                  {eyebrow && (
                    <div className={cn("eyebrow mb-2", dark ? "text-gold-light" : "text-gold")}>
                      {eyebrow}
                    </div>
                  )}
                  {title && (
                    <h2 className="font-serif text-2xl leading-tight sm:text-[1.7rem]">{title}</h2>
                  )}
                  {description && (
                    <p className={cn("mt-2 max-w-lg text-sm font-light", dark ? "text-ivory/60" : "text-stone")}>
                      {description}
                    </p>
                  )}
                </div>
                {!hideClose && (
                  <button
                    onClick={onClose}
                    aria-label="Close"
                    className={cn(
                      "mt-1 flex h-9 w-9 shrink-0 items-center justify-center border transition",
                      dark
                        ? "border-white/15 text-ivory/70 hover:bg-white/10 hover:text-ivory"
                        : "border-ink/15 text-stone hover:bg-ink/5 hover:text-ink",
                    )}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}
            <div className="lux-scroll flex-1 overflow-y-auto">{children}</div>
            {footer && (
              <div
                className={cn(
                  "border-t px-6 py-4 sm:px-8",
                  dark ? "border-white/10 bg-white/[0.02]" : "border-ink/10 bg-cream/40",
                )}
              >
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
