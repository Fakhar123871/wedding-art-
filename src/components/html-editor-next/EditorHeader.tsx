"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, MessageCircle, User } from "lucide-react";
import type { HtmlTemplateEntry } from "@/data/html-templates";
import type { SaveState } from "./types";

export function EditorHeader({ template, saveState }: { template: HtmlTemplateEntry; saveState: SaveState }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#121110] px-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
        <Link
          href="/#designs"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/12 text-ivory/60 transition hover:border-white/30 hover:text-ivory"
          aria-label="Back to templates"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
        </Link>
        <span className="hidden items-center rounded-md bg-[#f8f3e8] px-2 py-1 sm:flex">
          <Image src="/logo-wordmark.png" alt="InvitationArts" width={1304} height={339} className="h-5 w-auto mix-blend-multiply" priority />
        </span>
        <span className="hidden h-4 w-px bg-white/12 sm:block" />
        <div className="min-w-0">
          <p className="truncate text-[0.82rem] text-ivory/90">{template.title}</p>
          <p className="truncate text-[0.48rem] uppercase tracking-[0.16em] text-ivory/35">
            {template.category} · {template.engine}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <span
          className="hidden items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[0.52rem] uppercase tracking-[0.12em] text-ivory/50 sm:flex"
          role="status"
          aria-live="polite"
        >
          <span
            className={
              saveState === "saved"
                ? "h-1.5 w-1.5 rounded-full bg-[#7f9279]"
                : saveState === "error"
                  ? "h-1.5 w-1.5 rounded-full bg-[#c05a4c]"
                  : "h-1.5 w-1.5 rounded-full bg-white/25"
            }
          />
          {saveState === "saved" ? "Draft saved" : saveState === "error" ? "Save failed" : "No changes"}
          {saveState === "saved" && <Check className="h-2.5 w-2.5 text-[#7f9279]" />}
        </span>
        <Link
          href="/contact"
          className="flex h-8 items-center gap-1.5 rounded-full bg-[#25D366] px-3 text-[0.55rem] uppercase tracking-[0.1em] text-[#08301a] transition hover:brightness-105"
          title="Studio support (no WhatsApp number is configured in this project)"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Support</span>
        </Link>
        <Link
          href="/dashboard/invitations"
          className="flex h-8 items-center gap-1.5 rounded-full bg-[#8E1B3A] px-3.5 text-[0.55rem] uppercase tracking-[0.1em] text-white transition hover:bg-[#74152f]"
        >
          <User className="h-3 w-3" />
          <span className="hidden sm:inline">My Invitations</span>
        </Link>
      </div>
    </header>
  );
}
