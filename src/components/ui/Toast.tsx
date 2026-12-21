"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useStore } from "@/lib/store";

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export function ToastViewport() {
  const { toasts, dismissToast } = useStore();

  return (
    <div className="pointer-events-none fixed inset-x-4 top-4 z-[250] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:top-6 sm:items-end">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = icons[toast.variant ?? "success"];
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 border border-white/10 bg-[#1d2c25] px-4 py-3.5 text-ivory shadow-[0_18px_50px_-20px_rgba(0,0,0,0.6)]"
            >
              <Icon
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  toast.variant === "error"
                    ? "text-[#e0a49a]"
                    : toast.variant === "info"
                      ? "text-gold-light"
                      : "text-[#b7c9b5]"
                }`}
              />
              <div className="flex-1">
                <p className="text-[0.8rem] font-normal tracking-wide">{toast.title}</p>
                {toast.description && (
                  <p className="mt-1 text-[0.72rem] font-light leading-relaxed text-ivory/55">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                onClick={() => dismissToast(toast.id)}
                className="mt-0.5 text-ivory/40 transition hover:text-ivory"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
