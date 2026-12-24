"use client";

/**
 * Link tab. Everything here is real: the invitation link is the existing
 * /signature/<id> viewer, copying writes the actual URL to the clipboard
 * and WhatsApp opens a properly encoded share URL. Nothing pretends the
 * invitation is published, and no payment flow exists in this editor.
 */

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, Copy, Link2, MessageCircle, Send } from "lucide-react";
import type { HtmlTemplateEntry } from "@/data/html-templates";

export function SharePanel({ template }: { template: HtmlTemplateEntry }) {
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState<"idle" | "done" | "error">("idle");

  useEffect(() => setOrigin(window.location.origin), []);

  const url = origin ? `${origin}/signature/${template.id}` : `/signature/${template.id}`;
  const message = `${template.title} invitation · ${url}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(message)}`;
  const domain = origin ? origin.replace(/^https?:\/\//, "") : "invitationarts.com";

  const copy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
        setCopied("done");
        return;
      }
    } catch {
      /* fall through to the legacy path */
    }
    try {
      const area = document.createElement("textarea");
      area.value = url;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      setCopied(ok ? "done" : "error");
    } catch {
      setCopied("error");
    }
  };

  return (
    <div>
      <h2 className="font-serif text-xl text-ivory">Link</h2>
      <p className="mt-1.5 text-[0.7rem] font-light leading-relaxed text-ivory/45">
        The address guests open. It shows this design&apos;s live invitation.
      </p>

      <p className="mt-5 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Your invitation link</p>
      <div className="mt-2 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
        <Link2 className="h-3.5 w-3.5 shrink-0 text-[#D9A441]" />
        <input
          readOnly
          value={url}
          aria-label="Invitation link"
          onFocus={(event) => event.target.select()}
          className="min-w-0 flex-1 truncate bg-transparent text-[0.66rem] text-ivory/70 outline-none"
        />
        <button
          type="button"
          onClick={() => void copy()}
          aria-label="Copy invitation link"
          className="flex h-7 shrink-0 items-center gap-1 rounded-md border border-white/15 px-2 text-[0.52rem] uppercase tracking-[0.08em] text-ivory/70 transition hover:border-[#D9A441]/60 hover:text-ivory"
        >
          {copied === "done" ? <Check className="h-3 w-3 text-[#7f9279]" /> : <Copy className="h-3 w-3" />}
          {copied === "done" ? "Copied" : copied === "error" ? "Failed" : "Copy"}
        </button>
      </div>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-3 py-2.5 text-[0.6rem] uppercase tracking-[0.1em] text-[#08301a] transition hover:brightness-105"
      >
        <MessageCircle className="h-3.5 w-3.5" /> Share on WhatsApp
      </a>

      <p className="mt-5 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Link preview</p>
      <div className="mt-2 overflow-hidden rounded-xl border border-white/10 bg-[#0d1411]">
        <div className="flex gap-3 p-3">
          <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-md">
            <Image src={template.cover} alt="" fill sizes="48px" className="object-cover" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[0.7rem] text-ivory/85">{template.title}</p>
            <p className="mt-0.5 line-clamp-2 text-[0.6rem] text-ivory/45">
              {template.category} invitation · open it, RSVP and leave a wish.
            </p>
            <p className="mt-1 truncate text-[0.5rem] uppercase tracking-[0.1em] text-ivory/30">{domain}</p>
          </div>
        </div>
      </div>

      <p className="mt-5 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Publishing</p>
      <div className="mt-2 rounded-xl border border-[#D9A441]/30 bg-[#D9A441]/[0.06] px-3 py-3">
        <p className="flex items-center gap-1.5 text-[0.62rem] text-ivory/70">
          <Send className="h-3 w-3 text-[#D9A441]" /> Preview only
        </p>
        <p className="mt-1 text-[0.6rem] leading-relaxed text-ivory/45">
          Publishing and payments are not available yet, so nothing is charged and no invitation is
          marked as published.
        </p>
        <p className="mt-2 text-[0.55rem] leading-relaxed text-ivory/30">
          The live link shows the design&apos;s original invitation. Your draft edits stay in this editor.
        </p>
      </div>
    </div>
  );
}
