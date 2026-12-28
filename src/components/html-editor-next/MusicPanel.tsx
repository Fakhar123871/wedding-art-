"use client";

/**
 * Music tab: real tracks from src/data/music.ts, a working player, uploads
 * validated into the isolated draft, and the schema's own music fields.
 * Uploads are stored as data URLs inside the existing draft (no new storage).
 */

import { useMemo, useRef, useState } from "react";
import { AlertCircle, Mic, Music, Pause, Play, Square, Upload } from "lucide-react";
import type { HtmlTemplateEntry } from "@/data/html-templates";
import { musicTracks } from "@/data/music";
import type { JsonObject, JsonValue } from "@/lib/json-path";
import { cn } from "@/lib/utils";
import { SettingsForm } from "./SettingsForm";

/** The draft lives in localStorage, so uploads are capped. */
const MAX_UPLOAD_BYTES = 1024 * 1024;
const MAX_RECORD_MS = 60000;
const AUDIO_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/webm",
  "audio/aac",
];

const readAsDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

const validateAudio = (file: { type: string; size: number; name?: string }): string | null => {
  // MediaRecorder reports types like "audio/webm;codecs=opus".
  const mime = (file.type || "").split(";")[0].trim().toLowerCase();
  const knownType = AUDIO_TYPES.includes(mime);
  const knownExt = /\.(mp3|wav|ogg|m4a|webm|aac)$/i.test(file.name || "");
  if (!knownType && !knownExt) return "Unsupported format. Use MP3, WAV, OGG, M4A, WEBM or AAC.";
  if (file.size > MAX_UPLOAD_BYTES) return `Too large (${Math.round(file.size / 1024)} KB). Maximum 1 MB.`;
  return null;
};

const audioField = (draft: JsonObject, key: string): string => {
  const audio = draft.audio;
  if (!audio || typeof audio !== "object" || Array.isArray(audio)) return "";
  const value = (audio as Record<string, JsonValue>)[key];
  return typeof value === "string" ? value : "";
};

const describe = (value: string): string => {
  if (!value) return "Not chosen";
  if (value.startsWith("data:")) return `Uploaded file (${Math.round((value.length * 0.75) / 1024)} KB)`;
  const track = musicTracks.find((item) => item.src === value);
  return track ? `${track.title} · ${track.genre}` : value;
};

export function MusicPanel({
  template,
  draft,
  onField,
  onAdd,
  onRemove,
}: {
  template: HtmlTemplateEntry;
  draft: JsonObject;
  onField: (path: string, value: JsonValue) => void;
  onAdd: (path: string, item: JsonObject) => void;
  onRemove: (path: string, index: number) => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const songInputRef = useRef<HTMLInputElement>(null);
  const voiceInputRef = useRef<HTMLInputElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);

  const song = audioField(draft, "song");
  const voice = audioField(draft, "voice");
  const activeTrack = musicTracks.find((track) => track.src === song);

  const musicFields = useMemo(() => {
    const wanted = ["audio.songStart", "audio.songVolume", "audio.voiceFrom", "audio.voiceAutoPlay"];
    return template.schema.sections.flatMap((section) =>
      section.kind === "fields" ? section.fields.filter((field) => wanted.includes(field.path)) : [],
    );
  }, [template.schema]);

  const play = async (src: string) => {
    const audio = audioRef.current;
    if (!audio) return;
    setError(null);
    if (audio.src !== new URL(src, window.location.href).href) {
      audio.src = src;
      audio.load();
    }
    try {
      audio.volume = Math.max(0, Math.min(1, Number(audioField(draft, "songVolume") ?? 0.55)));
      audio.muted = false;
      setMuted(false);
      await audio.play();
      setPlaying(true);
    } catch {
      setError("This browser blocked playback. Press play again.");
    }
  };

  const pause = () => {
    audioRef.current?.pause();
    setPlaying(false);
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setMuted(audio.muted);
  };

  const selectTrack = (src: string) => {
    pause();
    onField("audio.song", src);
  };

  const handleUpload = async (file: File | undefined, target: "audio.song" | "audio.voice") => {
    if (!file) return;
    const problem = validateAudio(file);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    try {
      onField(target, await readAsDataUrl(file));
    } catch {
      setError("Could not read that file.");
    }
  };

  const canRecord =
    typeof navigator !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof MediaRecorder !== "undefined";

  const startRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        const problem = validateAudio({ type: blob.type, size: blob.size });
        if (problem) {
          setError(problem);
          return;
        }
        try {
          onField("audio.voice", await readAsDataUrl(blob));
        } catch {
          setError("Could not read the recording.");
        }
      };
      recorder.start();
      setRecording(true);
      window.setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, MAX_RECORD_MS);
    } catch {
      setError("Microphone access was blocked.");
      setRecording(false);
    }
  };

  const stopRecording = () => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state === "recording") recorder.stop();
  };

  return (
    <div>
      <h2 className="font-serif text-xl text-ivory">Music</h2>
      <p className="mt-1.5 text-[0.7rem] font-light leading-relaxed text-ivory/45">
        Two separate audio features: Background Music and Family Voice Message. Each one is saved independently.
      </p>

      <audio ref={audioRef} onEnded={() => setPlaying(false)} className="hidden" />

      <p className="mt-5 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Background music ? available tracks</p>
      <ul className="mt-2 space-y-1.5">
        {musicTracks.map((track) => {
          const active = track.src === song && track.id === (activeTrack ? activeTrack.id : track.id);
          return (
            <li key={track.id}>
              <div
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-2.5 py-2 transition",
                  active ? "border-[#D9A441]/50 bg-[#D9A441]/10" : "border-white/10 bg-white/[0.02]",
                )}
              >
                <button
                  type="button"
                  aria-label={`${active && playing ? "Pause" : "Play"} ${track.title}`}
                  onClick={() => {
                    selectTrack(track.src);
                    if (active && playing) pause();
                    else play(track.src);
                  }}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 text-ivory/70 transition hover:border-[#D9A441]/60 hover:text-ivory"
                >
                  {active && playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                </button>
                <button type="button" onClick={() => selectTrack(track.src)} className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-[0.68rem] text-ivory/80">{track.title}</span>
                  <span className="block truncate text-[0.5rem] text-ivory/35">
                    {track.mood} · {track.duration}
                  </span>
                </button>
                {active && <Music className="h-3 w-3 shrink-0 text-[#D9A441]" />}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-3 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
        <p className="text-[0.6rem] text-ivory/50">
          Selected: <span className="text-ivory/75">{describe(song)}</span>
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => { const a=audioRef.current; if(!a) return; if(a.paused){ void play(song || ""); } else { pause(); } }} disabled={!song} className="rounded-md border border-white/15 px-2 py-1 text-[0.55rem] text-ivory/70 disabled:opacity-35">{playing ? "Pause" : "Play"}</button>
          <button type="button" onClick={toggleMute} disabled={!song} className="rounded-md border border-white/15 px-2 py-1 text-[0.55rem] text-ivory/70 disabled:opacity-35">{muted ? "Unmute" : "Mute"}</button>
          <label className="ml-auto flex items-center gap-2 text-[0.55rem] text-ivory/45">Volume
            <input type="range" min={0} max={1} step={0.05} value={Number(audioField(draft, "songVolume") ?? 0.55)} onChange={(e)=>{ const v=Number(e.target.value); onField("audio.songVolume", v); if(audioRef.current){ audioRef.current.volume=v; } }} className="w-20" />
          </label>
        </div>
        {song ? <button type="button" onClick={()=>{ pause(); onField("audio.song",""); }} className="mt-2 text-[0.55rem] text-[#f0b3a8]/80 underline">Remove background music</button> : null}
      </div>

      <p className="mt-5 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Background music ? upload your own</p>
      <input
        ref={songInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(event) => {
          void handleUpload(event.target.files?.[0], "audio.song");
          event.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => songInputRef.current?.click()}
        className="mt-2 flex w-full items-center gap-2 rounded-xl border border-white/12 bg-white/[0.02] px-3 py-2.5 text-left text-[0.65rem] text-ivory/70 transition hover:border-white/25 hover:text-ivory"
      >
        <Upload className="h-3.5 w-3.5 text-[#D9A441]" />
        Upload a song (MP3, WAV, OGG, M4A, WEBM · max 1 MB)
      </button>

      <p className="mt-5 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Background music settings</p>
      <div className="mt-2">
        <SettingsForm
          schema={{ sections: [{ kind: "fields", group: "Music", fields: musicFields }] }}
          draft={draft}
          onField={onField}
          onAdd={onAdd}
          onRemove={onRemove}
        />
        <p className="mt-1.5 text-[0.55rem] leading-relaxed text-ivory/30">
          The template supports a start offset and volume; a before/after-verse start mode is not part of its schema.
        </p>
      </div>

      <p className="mt-5 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Family voice message (separate)</p>
      <div className="mt-1 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
        <p className="text-[0.6rem] text-ivory/50">Selected: <span className="text-ivory/75">{describe(voice)}</span></p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => { if(!voice) return; const au=audioRef.current; if(!au) return; const same = au.src === new URL(voice, window.location.href).href; if(same && !au.paused){ pause(); } else { void play(voice); } }} disabled={!voice} className="rounded-md border border-white/15 px-2 py-1 text-[0.55rem] text-ivory/70 disabled:opacity-35">Preview / Pause</button>
          {voice ? <button type="button" onClick={()=>{ const au=audioRef.current; if(au && voice && au.src===new URL(voice, window.location.href).href) pause(); onField("audio.voice",""); }} className="text-[0.55rem] text-[#f0b3a8]/80 underline">Remove voice message</button> : null}
        </div>
      </div>
      <input
        ref={voiceInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(event) => {
          void handleUpload(event.target.files?.[0], "audio.voice");
          event.target.value = "";
        }}
      />
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => voiceInputRef.current?.click()}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.02] px-2 py-2.5 text-[0.6rem] text-ivory/70 transition hover:border-white/25 hover:text-ivory"
        >
          <Upload className="h-3 w-3" /> Upload
        </button>
        {recording ? (
          <button
            type="button"
            onClick={stopRecording}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#c05a4c]/60 bg-[#c05a4c]/15 px-2 py-2.5 text-[0.6rem] text-[#f0b3a8]"
          >
            <Square className="h-3 w-3" /> Stop
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void startRecording()}
            disabled={!canRecord}
            title={canRecord ? "Record a voice message" : "Recording needs microphone support in this browser"}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.02] px-2 py-2.5 text-[0.6rem] text-ivory/70 transition hover:border-white/25 hover:text-ivory disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Mic className="h-3 w-3" /> Record
          </button>
        )}
      </div>
      {!canRecord && (
        <p className="mt-1.5 text-[0.55rem] text-ivory/30">Recording is unavailable in this browser; upload a voice note instead.</p>
      )}

      {error && (
        <p className="mt-3 flex items-start gap-1.5 rounded-lg border border-[#c05a4c]/40 bg-[#c05a4c]/10 px-2.5 py-2 text-[0.6rem] text-[#f0b3a8]">
          <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}
