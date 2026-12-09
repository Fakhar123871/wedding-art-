"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export function useAmbientAudio(src: string, startMuted = true) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const srcRef = useRef(src);
  const [muted, setMuted] = useState(startMuted);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    srcRef.current = src;
    const audio = new Audio();
    audio.loop = true;
    audio.volume = 0.35;
    audio.muted = startMuted;
    audio.preload = "none";
    audioRef.current = audio;
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [src, startMuted]);

  const toggleSound = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMuted = !muted;
    setMuted(nextMuted);
    audio.muted = nextMuted;
    if (!nextMuted) {
      if (!audio.src) audio.src = srcRef.current;
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
    if (nextMuted) {
      audio.pause();
      setPlaying(false);
    }
  };

  return { muted, setMuted, toggleSound, playing, setPlaying, audioRef };
}

export function SoundToggle({
  muted,
  onToggle,
  dark = false,
  label = true,
}: {
  muted: boolean;
  onToggle: () => void;
  dark?: boolean;
  label?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={muted ? "Turn sound on" : "Turn sound off"}
      className={`inline-flex h-9 items-center gap-2 rounded-full border px-3 text-[0.6rem] uppercase tracking-[0.18em] backdrop-blur-md transition ${
        dark
          ? "border-white/20 bg-black/20 text-ivory/80 hover:bg-black/40 hover:text-ivory"
          : "border-ink/15 bg-white/70 text-stone hover:bg-white hover:text-ink"
      }`}
    >
      {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
      {label && <span>{muted ? "Sound off" : "Sound on"}</span>}
    </button>
  );
}

export function PlayToggle({
  playing,
  onToggle,
  dark = false,
  label = true,
}: {
  playing: boolean;
  onToggle: () => void;
  dark?: boolean;
  label?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? "Pause animation" : "Play animation"}
      className={`inline-flex h-9 items-center gap-2 rounded-full border px-3 text-[0.6rem] uppercase tracking-[0.18em] backdrop-blur-md transition ${
        dark
          ? "border-white/20 bg-black/20 text-ivory/80 hover:bg-black/40 hover:text-ivory"
          : "border-ink/15 bg-white/70 text-stone hover:bg-white hover:text-ink"
      }`}
    >
      {playing ? (
        <span className="flex h-3.5 w-3.5 items-center justify-center gap-[3px]">
          <span className="h-3 w-[2px] bg-current" />
          <span className="h-3 w-[2px] bg-current" />
        </span>
      ) : (
        <span className="ml-[1px] h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-current" />
      )}
      {label && <span>{playing ? "Pause" : "Play"}</span>}
    </button>
  );
}
