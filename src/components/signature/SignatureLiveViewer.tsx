"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ExternalLink,
  Maximize2,
  Minimize2,
  Share2,
} from "lucide-react";
import type { SignatureTemplate } from "@/data/signature";
import { copyToClipboard } from "@/lib/utils";
import { useStore } from "@/lib/store";

export function SignatureLiveViewer({ template }: { template: SignatureTemplate }) {
  const { toast } = useStore();
  const [loaded, setLoaded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const frameWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!frameWrapRef.current) return;
    if (!document.fullscreenElement) {
      await frameWrapRef.current.requestFullscreen().catch(() => {
        toast("Full screen unavailable", "Your browser blocked full screen mode.", "error");
      });
    } else {
      await document.exitFullscreen().catch(() => undefined);
    }
  };

  const share = async () => {
    const link = `${window.location.origin}/signature/${template.id}`;
    try {
      await copyToClipboard(link);
      toast("Live link copied", "Send this to family and friends for a first look.");
    } catch {
      toast("Live invitation link", link, "info");
    }
  };

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#0b1510] text-ivory">
      <header className="relative z-20 flex h-[58px] shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#0e1a14] px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/signature" className="flex shrink-0 items-center gap-2 text-ivory">
            <span className="flex h-8 w-8 items-center justify-center border border-gold/50 font-serif text-sm text-gold-light">
              IA
            </span>
            <span className="hidden font-serif text-lg lg:inline">InvitationArts</span>
          </Link>
          <span className="hidden h-5 w-px bg-white/15 sm:block" />
          <Link
            href="/signature"
            className="flex items-center gap-1.5 text-[0.55rem] uppercase tracking-[0.14em] text-ivory/45 transition hover:text-ivory"
          >
            <ArrowLeft className="h-3 w-3" /> <span className="hidden sm:inline">Signature Collection</span>
            <span className="sm:hidden">Back</span>
          </Link>
          <span className="hidden h-5 w-px bg-white/15 md:block" />
          <div className="hidden md:block">
            <p className="truncate font-serif text-[0.95rem] leading-tight text-ivory">{template.title}</p>
            <p className="text-[0.45rem] uppercase tracking-[0.16em] text-ivory/35">
              {template.builder ? "Live builder" : "Live invitation"} · {template.style}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={share}
            aria-label="Share live invitation"
            className="flex h-8 w-8 items-center justify-center border border-white/15 text-ivory/55 transition hover:border-white/40 hover:text-ivory"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
          <a
            href={template.livePath}
            target="_blank"
            rel="noreferrer"
            aria-label="Open invitation in a new tab"
            className="hidden h-8 w-8 items-center justify-center border border-white/15 text-ivory/55 transition hover:border-white/40 hover:text-ivory sm:flex"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            onClick={toggleFullscreen}
            aria-label={fullscreen ? "Exit full screen" : "Enter full screen"}
            className="flex h-8 w-8 items-center justify-center border border-white/15 text-ivory/55 transition hover:border-white/40 hover:text-ivory"
          >
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </header>

      <div ref={frameWrapRef} className="relative min-h-0 flex-1 bg-[#0b1510]">
        {!loaded && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#0b1510] text-center">
            <span className="flex h-12 w-12 items-center justify-center border border-gold/40 font-serif text-lg text-gold-light">
              IA
            </span>
            <p className="font-serif text-xl text-ivory/80">Preparing your invitation…</p>
            <p className="text-[0.58rem] uppercase tracking-[0.16em] text-ivory/30">Motion · Music · Your names</p>
          </div>
        )}
        <iframe
          src={template.livePath}
          title={`${template.title} live invitation`}
          onLoad={() => setLoaded(true)}
          className="h-full w-full border-0"
          allow="autoplay; fullscreen; clipboard-write"
        />
      </div>
    </div>
  );
}
