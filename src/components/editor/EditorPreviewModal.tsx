"use client";

import { useState } from "react";
import { ArrowRight, Check, Download, Lock, Music2, Sparkles } from "lucide-react";
import type { CanvasState, Template } from "@/types";
import { getMusic } from "@/data/music";
import { formatCurrency } from "@/lib/utils";
import { InvitationCanvas } from "@/components/invitation/InvitationCanvas";
import { useAmbientAudio, PlayToggle, SoundToggle } from "@/components/ui/AudioToggle";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export function EditorPreviewModal({
  open,
  onClose,
  canvas,
  template,
  purchased,
  musicId,
  onPurchase,
  onDownload,
}: {
  open: boolean;
  onClose: () => void;
  canvas: CanvasState;
  template: Template;
  purchased: boolean;
  musicId: string;
  onPurchase: () => void;
  onDownload: () => void;
}) {
  const [playing, setPlaying] = useState(true);
  const track = getMusic(musicId);
  const { muted, toggleSound } = useAmbientAudio(track?.src ?? template.audio, true);

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="full"
      dark
      eyebrow="Live preview"
      title={template.title}
      description="This is exactly how your guests will experience the invitation."
      footer={
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.65rem] font-light text-ivory/40">
            {purchased ? "Unlocked — download and sharing enabled." : "Preview is free. Purchase to unlock the final files."}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="md" className="border-white/20 text-ivory hover:bg-white hover:text-ink" onClick={onClose}>
              Continue editing
            </Button>
            {purchased ? (
              <Button variant="light" size="md" onClick={onDownload} icon={<Download className="h-3.5 w-3.5" />}>
                Download
              </Button>
            ) : (
              <Button variant="gold" size="md" onClick={onPurchase} icon={<Lock className="h-3.5 w-3.5" />}>
                Purchase & unlock
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="grid bg-[#0e1a14] lg:grid-cols-[1fr_320px]">
        <div className="relative flex min-h-[480px] flex-col items-center justify-center overflow-hidden p-6 sm:min-h-[600px] sm:p-10">
          <div className="pointer-events-none absolute inset-0 stage-grid opacity-40" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.05] blur-3xl" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/10" />

          <div className="relative z-10 w-full max-w-[300px] sm:max-w-[330px]"> 
            <div className="absolute -inset-3 rotate-1 border border-gold/20" />
            <div className="relative border border-gold/30 bg-[#09100c] p-2 shadow-[0_40px_100px_-25px_rgba(0,0,0,0.9)]">
              <div className="relative aspect-[3/4] overflow-hidden">
                <InvitationCanvas
                  canvas={canvas}
                  variant={canvas.variant}
                  watermark={!purchased ? "Preview · InvitationArts" : undefined}
                  frameChildren={
                    <>
                      <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
                        {[16, 38, 61, 82].map((left, index) => (
                          <span
                            key={left}
                            className="petal"
                            style={{
                              left: `${left}%`,
                              width: 7 + index,
                              height: (7 + index) * 1.5,
                              animationDelay: `${index * 2.1}s`,
                              animationDuration: `${12 + index * 2}s`,
                              animationPlayState: playing ? "running" : "paused",
                              background: "linear-gradient(135deg, rgba(200,169,110,.8), rgba(200,169,110,.2))",
                            }}
                          />
                        ))}
                      </div>
                      <div
                        className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(112deg,transparent_32%,rgba(255,255,255,0.12)_46%,transparent_58%)] bg-[length:220%_100%] animate-shimmer"
                        style={{ animationPlayState: playing ? "running" : "paused", opacity: 0.5 }}
                      />
                    </>
                  }
                />
              </div>
              <div className="mt-2 flex items-center justify-between border border-white/10 bg-black/30 px-2 py-1.5">
                <div className="flex gap-1.5">
                  <PlayToggle playing={playing} onToggle={() => setPlaying((value) => !value)} dark />
                  <SoundToggle muted={muted} onToggle={toggleSound} dark label={false} />
                </div>
                <span className="flex items-center gap-1.5 text-[0.5rem] uppercase tracking-[0.14em] text-ivory/35">
                  <Sparkles className="h-2.5 w-2.5 text-gold-light" /> {track?.title ?? "Custom score"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 bg-[#14231c] p-6 lg:border-l lg:border-t-0">
          <div className="flex items-center gap-2">
            <span className="eyebrow text-gold-light">{template.category}</span>
            <Badge variant={purchased ? "success" : "gold"}>
              {purchased ? <Check className="h-2.5 w-2.5" /> : <Lock className="h-2.5 w-2.5" />}
              {purchased ? "Unlocked" : "Preview"}
            </Badge>
          </div>
          <h3 className="mt-3 font-serif text-2xl leading-tight text-ivory">{template.title}</h3>
          <p className="mt-2 text-[0.75rem] font-light leading-relaxed text-ivory/45">
            {template.description}
          </p>

          <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[0.65rem] font-light text-ivory/40">
                <Sparkles className="h-3.5 w-3.5 text-gold" /> Animation
              </span>
              <span className="text-[0.6rem] uppercase tracking-[0.12em] text-ivory/55">{playing ? "Playing" : "Paused"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[0.65rem] font-light text-ivory/40">
                <Music2 className="h-3.5 w-3.5 text-gold" /> Music
              </span>
              <span className="max-w-[140px] truncate text-[0.6rem] uppercase tracking-[0.12em] text-ivory/55">
                {track?.title ?? "Custom track"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[0.65rem] font-light text-ivory/40">Canvas</span>
              <span className="text-[0.6rem] uppercase tracking-[0.12em] text-ivory/55">Portrait · 3:4</span>
            </div>
          </div>

          <div className="mt-6 border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-[0.55rem] uppercase tracking-[0.15em] text-ivory/35">One-time price</span>
              <span className="font-serif text-2xl text-ivory">{formatCurrency(template.price)}</span>
            </div>
            <p className="mt-2 text-[0.62rem] font-light leading-relaxed text-ivory/35">
              {purchased
                ? "This design is already yours. Download the final invitation or share it with guests."
                : "Unlock the watermark-free invitation, high-resolution download and personal sharing link."}
            </p>
            <button
              onClick={purchased ? onDownload : onPurchase}
              className={buttonClasses({
                variant: purchased ? "light" : "gold",
                size: "md",
                className: "mt-3 w-full",
              })}
            >
              {purchased ? "Download invitation" : "Purchase & unlock"} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="mt-4 text-[0.58rem] font-light leading-relaxed text-ivory/30">
            Changes are saved to this draft only when you press Save Draft. Nothing is charged until
            you complete checkout.
          </p>
        </div>
      </div>
    </Modal>
  );
}
