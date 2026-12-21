"use client";

import { useEffect, useRef, useState } from "react";
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Crown,
  Eye,
  EyeOff,
  Flower2,
  Gem,
  Heart,
  ImagePlus,
  Layers3,
  LayoutTemplate,
  MapPin,
  Music2,
  PaintBucket,
  Play,
  Shapes,
  Sparkles,
  Sun,
  Trash2,
  Type,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import type { CanvasElement, CanvasState, MusicTrack, Template, Texture } from "@/types";
import { cn, elementsByRole } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { musicTracks } from "@/data/music";
import {
  designPresets,
  ornamentChoices,
  palettePresets,
  sampleArt,
  shapeChoices,
  textPresets,
  textureChoices,
} from "@/data/editor";
import { elementIconChoices } from "@/components/invitation/InvitationCanvas";

export type EditorTool = "text" | "images" | "elements" | "background" | "music" | "templates" | "layers";

const tools: { id: EditorTool; label: string; icon: typeof Type }[] = [
  { id: "text", label: "Text", icon: Type },
  { id: "images", label: "Images", icon: ImagePlus },
  { id: "elements", label: "Elements", icon: Shapes },
  { id: "background", label: "Colour", icon: PaintBucket },
  { id: "music", label: "Music", icon: Music2 },
  { id: "templates", label: "Styles", icon: LayoutTemplate },
  { id: "layers", label: "Layers", icon: Layers3 },
];

const iconComponents = {
  heart: Heart,
  star: Sparkles,
  crown: Crown,
  flower: Flower2,
  sparkles: Sparkles,
  gem: Gem,
  music: Music2,
  calendar: Calendar,
  pin: MapPin,
  sun: Sun,
} as const;

const quickFields: { role: string; label: string; multiline?: boolean }[] = [
  { role: "bride", label: "First name" },
  { role: "groom", label: "Second name" },
  { role: "eventTitle", label: "Event title" },
  { role: "date", label: "Event date" },
  { role: "time", label: "Event time" },
  { role: "venue", label: "Venue" },
  { role: "address", label: "Address" },
  { role: "family", label: "Family names" },
  { role: "message", label: "Invitation message", multiline: true },
];

type LeftPanelProps = {
  tool: EditorTool;
  onToolChange: (tool: EditorTool) => void;
  canvas: CanvasState;
  template: Template;
  selectedId: string | null;
  musicId: string;
  purchased: boolean;
  onSelect: (id: string | null) => void;
  onUpdateField: (role: string, value: string) => void;
  onAddText: (preset: (typeof textPresets)[number]) => void;
  onAddImage: (src: string, name?: string) => void;
  onAddOrnament: (glyph: string) => void;
  onAddIcon: (icon: string) => void;
  onAddShape: (shape: "line" | "rectangle" | "circle" | "arch") => void;
  onApplyPalette: (palette: (typeof palettePresets)[number]) => void;
  onApplyPreset: (preset: (typeof designPresets)[number]) => void;
  onSetColor: (key: "background" | "ink" | "accent", value: string) => void;
  onSetTexture: (texture: Texture) => void;
  onToggleHidden: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onMoveLayer: (id: string, direction: 1 | -1) => void;
  onMusicChange: (id: string) => void;
  onPurchase: () => void;
};

function PanelHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-4 border-b border-ink/10 pb-3">
      <h2 className="font-serif text-[1.15rem] leading-tight text-ink">{title}</h2>
      <p className="mt-1 text-[0.66rem] font-light leading-relaxed text-mist">{description}</p>
    </div>
  );
}

function MusicPanel({ musicId, onMusicChange }: { musicId: string; onMusicChange: (id: string) => void }) {
  const { toast } = useStore();
  const [uploads, setUploads] = useState<MusicTrack[]>([]);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.4);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const tracks = [...musicTracks, ...uploads];

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  const togglePreview = (track: MusicTrack) => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
    }
    const audio = audioRef.current;
    if (previewId === track.id) {
      audio.pause();
      setPreviewId(null);
      return;
    }
    audio.src = track.src;
    audio.volume = volume;
    audio.play().then(() => setPreviewId(track.id)).catch(() => {
      toast("Preview unavailable", "Your browser blocked audio playback.", "error");
    });
  };

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const onUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("audio/")) {
      toast("Please choose an audio file", "MP3, WAV or M4A work best.", "error");
      return;
    }
    const url = URL.createObjectURL(file);
    const track: MusicTrack = {
      id: `upload-${Date.now()}`,
      title: file.name.replace(/\.[^.]+$/, ""),
      mood: "Your upload",
      duration: "0:30",
      src: url,
      genre: "Personal track",
    };
    setUploads((current) => [track, ...current]);
    onMusicChange(track.id);
    toast("Music added", "Your track is selected for this invitation.");
    event.target.value = "";
  };

  return (
    <div>
      <PanelHeading
        title="Music & atmosphere"
        description="Choose the score your guests hear when the invitation opens."
      />
      <div className="space-y-2">
        {tracks.map((track) => {
          const selected = musicId === track.id;
          const playing = previewId === track.id;
          return (
            <div
              key={track.id}
              className={cn(
                "border bg-white/40 p-2.5 transition",
                selected ? "border-gold/60 bg-gold/[0.05]" : "border-ink/10 hover:border-ink/25",
              )}
            >
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => togglePreview(track)}
                  aria-label={playing ? `Pause ${track.title}` : `Preview ${track.title}`}
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition",
                    playing ? "border-gold bg-gold text-white" : "border-ink/20 text-gold-deep hover:border-gold",
                  )}
                >
                  {playing ? (
                    <span className="flex gap-[3px]">
                      <span className="h-2.5 w-[2px] bg-current" />
                      <span className="h-2.5 w-[2px] bg-current" />
                    </span>
                  ) : (
                    <Play className="ml-0.5 h-3 w-3 fill-current" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.75rem] font-normal text-ink">{track.title}</p>
                  <p className="truncate text-[0.58rem] font-light text-mist">
                    {track.genre} · {track.duration}
                  </p>
                </div>
                <button
                  onClick={() => onMusicChange(track.id)}
                  aria-label={`Use ${track.title}`}
                  className={cn(
                    "flex h-7 w-7 items-center justify-center border text-[0.5rem] uppercase tracking-[0.1em] transition",
                    selected ? "border-gold bg-gold text-white" : "border-ink/15 text-stone hover:border-gold",
                  )}
                >
                  {selected ? <Check className="h-3 w-3" /> : "Use"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 border border-ink/10 bg-white/40 p-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[0.6rem] uppercase tracking-[0.14em] text-stone">
            <Volume2 className="h-3 w-3" /> Volume
          </span>
          <span className="text-[0.6rem] text-mist">{Math.round(volume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
          className="mt-2 w-full"
          aria-label="Music preview volume"
        />
      </div>

      <input ref={fileRef} type="file" accept="audio/*" onChange={onUpload} className="hidden" />
      <button
        onClick={() => fileRef.current?.click()}
        className="mt-3 flex w-full items-center justify-center gap-2 border border-dashed border-ink/25 py-3 text-[0.6rem] uppercase tracking-[0.16em] text-stone transition hover:border-gold hover:text-gold-deep"
      >
        <Upload className="h-3.5 w-3.5" /> Upload your own music
      </button>
      <p className="mt-2 text-[0.58rem] font-light leading-relaxed text-mist">
        Uploads stay on this device. Licensed tracks are included with every purchase.
      </p>
      {previewId && (
        <button
          onClick={() => {
            audioRef.current?.pause();
            setPreviewId(null);
          }}
          className="mt-2 flex items-center gap-1 text-[0.58rem] uppercase tracking-[0.12em] text-gold-deep"
        >
          <X className="h-2.5 w-2.5" /> Stop preview
        </button>
      )}
    </div>
  );
}

export function EditorLeftPanel({
  tool,
  onToolChange,
  canvas,
  template,
  selectedId,
  musicId,
  purchased,
  onSelect,
  onUpdateField,
  onAddText,
  onAddImage,
  onAddOrnament,
  onAddIcon,
  onAddShape,
  onApplyPalette,
  onApplyPreset,
  onSetColor,
  onSetTexture,
  onToggleHidden,
  onDelete,
  onDuplicate,
  onMoveLayer,
  onMusicChange,
  onPurchase,
}: LeftPanelProps) {
  const { toast } = useStore();
  const roles = elementsByRole(canvas);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const sortedLayers = [...canvas.elements].sort((a, b) => b.z - a.z);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Please choose an image", "JPG, PNG, SVG or WebP work best.", "error");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast("That image is a little large", "Please choose a file under 4MB.", "error");
      return;
    }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      onAddImage(String(reader.result), file.name);
      setUploading(false);
      toast("Image added", "Drag it into place on the invitation.");
    };
    reader.onerror = () => {
      setUploading(false);
      toast("Upload failed", "Please try a different image.", "error");
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  return (
    <div className="flex h-full min-h-0">
      <div className="flex w-[66px] shrink-0 flex-col border-r border-ink/10 bg-cream/60 py-2">
        {tools.map((item) => (
          <button
            key={item.id}
            onClick={() => onToolChange(item.id)}
            aria-pressed={tool === item.id}
            className={cn(
              "relative flex flex-col items-center gap-1 px-1 py-3 text-[0.48rem] uppercase tracking-[0.08em] transition",
              tool === item.id ? "text-ink" : "text-mist hover:text-stone",
            )}
          >
            {tool === item.id && <span className="absolute left-0 top-1/2 h-7 w-[2px] -translate-y-1/2 bg-gold" />}
            <item.icon className={cn("h-[17px] w-[17px]", tool === item.id ? "text-gold-deep" : "")} strokeWidth={1.4} />
            {item.label}
          </button>
        ))}
      </div>

      <div className="lux-scroll min-w-0 flex-1 overflow-y-auto p-4">
        {tool === "text" && (
          <div>
            <PanelHeading
              title="Words & details"
              description="Update the essentials, or add a new line of text to the canvas."
            />
            <div className="space-y-2.5">
              {quickFields.map((field) => (
                <label key={field.role} className="block">
                  <span className="mb-1 block text-[0.55rem] uppercase tracking-[0.14em] text-mist">
                    {field.label}
                  </span>
                  {field.multiline ? (
                    <textarea
                      value={roles[field.role]?.content ?? ""}
                      onChange={(event) => onUpdateField(field.role, event.target.value)}
                      rows={3}
                      className="w-full resize-y border border-ink/15 bg-white/60 px-2.5 py-2 text-[0.72rem] font-light text-ink focus:border-gold focus:outline-none"
                    />
                  ) : (
                    <input
                      value={roles[field.role]?.content ?? ""}
                      onChange={(event) => onUpdateField(field.role, event.target.value)}
                      className="h-8 w-full border border-ink/15 bg-white/60 px-2.5 text-[0.72rem] font-light text-ink focus:border-gold focus:outline-none"
                    />
                  )}
                </label>
              ))}
            </div>

            <div className="mt-5 border-t border-ink/10 pt-4">
              <p className="mb-2 text-[0.55rem] uppercase tracking-[0.16em] text-stone">Add text</p>
              <div className="grid grid-cols-2 gap-1.5">
                {textPresets.map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => onAddText(preset)}
                    className="border border-ink/12 bg-white/40 px-2 py-2 text-left text-[0.62rem] font-light text-stone transition hover:border-gold hover:text-ink"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {tool === "images" && (
          <div>
            <PanelHeading
              title="Your imagery"
              description="Upload a photograph or monogram, or begin with a piece from our studio library."
            />
            <input ref={fileRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex w-full flex-col items-center justify-center gap-2 border border-dashed border-ink/25 bg-white/30 px-4 py-8 text-center transition hover:border-gold"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-gold-deep">
                <Upload className="h-4 w-4" />
              </span>
              <span className="text-[0.65rem] uppercase tracking-[0.14em] text-stone">
                {uploading ? "Adding…" : "Upload an image"}
              </span>
              <span className="text-[0.58rem] font-light text-mist">JPG, PNG, SVG · under 4MB</span>
            </button>

            <p className="mb-2 mt-5 text-[0.55rem] uppercase tracking-[0.16em] text-stone">Studio art</p>
            <div className="grid grid-cols-2 gap-2">
              {sampleArt.map((art) => (
                <button
                  key={art.src}
                  onClick={() => onAddImage(art.src, art.name)}
                  className="group overflow-hidden border border-ink/10 bg-white/30 p-1.5 text-left transition hover:border-gold"
                >
                  <div
                    className="aspect-square w-full bg-center bg-no-repeat"
                    style={{
                      backgroundColor: art.tone,
                      backgroundImage: `url(${art.src})`,
                      backgroundSize: "72%",
                    }}
                  />
                  <p className="mt-1.5 truncate px-0.5 text-[0.58rem] font-light text-stone group-hover:text-ink">
                    {art.name}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {tool === "elements" && (
          <div className="space-y-5">
            <PanelHeading
              title="Ornament & shape"
              description="Layer flowers, frames, icons and fine lines onto your design."
            />

            <div>
              <p className="mb-2 text-[0.55rem] uppercase tracking-[0.16em] text-stone">Botanical ornaments</p>
              <div className="grid grid-cols-4 gap-1.5">
                {ornamentChoices.map((ornament) => (
                  <button
                    key={ornament.glyph}
                    title={ornament.label}
                    onClick={() => onAddOrnament(ornament.glyph)}
                    className="flex aspect-square items-center justify-center border border-ink/12 bg-white/40 font-serif text-lg text-gold-deep transition hover:border-gold hover:bg-gold hover:text-white"
                  >
                    {ornament.glyph}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[0.55rem] uppercase tracking-[0.16em] text-stone">Frames & shapes</p>
              <div className="grid grid-cols-2 gap-1.5">
                {shapeChoices.map((shape) => (
                  <button
                    key={shape.id}
                    onClick={() => onAddShape(shape.id)}
                    className="border border-ink/12 bg-white/40 px-2 py-2.5 text-[0.6rem] font-light text-stone transition hover:border-gold hover:text-ink"
                  >
                    {shape.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[0.55rem] uppercase tracking-[0.16em] text-stone">Fine icons</p>
              <div className="grid grid-cols-5 gap-1.5">
                {elementIconChoices.map((choice) => {
                  const Icon = iconComponents[choice.id as keyof typeof iconComponents] ?? Heart;
                  return (
                    <button
                      key={choice.id}
                      title={choice.label}
                      onClick={() => onAddIcon(choice.id)}
                      className="flex aspect-square items-center justify-center border border-ink/12 bg-white/40 text-stone transition hover:border-gold hover:text-gold-deep"
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.3} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border border-ink/10 bg-cream/40 p-3">
              <p className="text-[0.58rem] font-light leading-relaxed text-mist">
                Everything can be dragged, resized and layered. Select an element to fine-tune it in
                the properties panel.
              </p>
            </div>
          </div>
        )}

        {tool === "background" && (
          <div>
            <PanelHeading
              title="Canvas & colour"
              description="Set the mood with a signature palette, a custom colour or a subtle texture."
            />
            <p className="mb-2 text-[0.55rem] uppercase tracking-[0.16em] text-stone">Signature palettes</p>
            <div className="grid grid-cols-3 gap-1.5">
              {palettePresets.map((palette) => (
                <button
                  key={palette.name}
                  onClick={() => onApplyPalette(palette)}
                  title={palette.name}
                  className="group overflow-hidden border border-ink/12 p-1 text-left transition hover:border-gold"
                >
                  <div className="h-10 w-full" style={{ background: palette.background }} />
                  <div className="flex items-center gap-1 px-0.5 pt-1">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: palette.accent }} />
                    <span className="truncate text-[0.5rem] text-mist group-hover:text-stone">{palette.name}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-2.5">
              {[
                { key: "background" as const, label: "Background", value: canvas.background },
                { key: "ink" as const, label: "Primary text", value: canvas.ink },
                { key: "accent" as const, label: "Accent", value: canvas.accent },
              ].map((field) => (
                <label key={field.key} className="flex items-center justify-between border border-ink/12 bg-white/40 px-2.5 py-2">
                  <span className="text-[0.6rem] uppercase tracking-[0.12em] text-stone">{field.label}</span>
                  <span className="flex items-center gap-2">
                    <span className="text-[0.55rem] text-mist">{field.value.slice(0, 7)}</span>
                    <input
                      type="color"
                      value={field.value.startsWith("#") ? field.value.slice(0, 7) : "#f4eddd"}
                      onChange={(event) => onSetColor(field.key, event.target.value)}
                      className="h-6 w-6 cursor-pointer border border-ink/15 bg-transparent p-0"
                      aria-label={`${field.label} colour`}
                    />
                  </span>
                </label>
              ))}
            </div>

            <p className="mb-2 mt-4 text-[0.55rem] uppercase tracking-[0.16em] text-stone">Texture</p>
            <div className="grid grid-cols-2 gap-1.5">
              {textureChoices.map((texture) => (
                <button
                  key={texture.id}
                  onClick={() => onSetTexture(texture.id)}
                  className={cn(
                    "border px-2 py-2 text-[0.6rem] font-light transition",
                    canvas.texture === texture.id
                      ? "border-gold bg-gold/10 text-gold-deep"
                      : "border-ink/12 bg-white/40 text-stone hover:border-gold",
                  )}
                >
                  {texture.label}
                </button>
              ))}
            </div>

            <p className="mt-4 text-[0.58rem] font-light leading-relaxed text-mist">
              Custom colours apply to the canvas. To recolour one piece of text, select it and use the
              properties panel.
            </p>
          </div>
        )}

        {tool === "music" && <MusicPanel musicId={musicId} onMusicChange={onMusicChange} />}

        {tool === "templates" && (
          <div>
            <PanelHeading
              title="Signature styles"
              description="Change the palette, typography and ornament of this invitation. Your words stay put."
            />
            <div className="space-y-2">
              {designPresets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => onApplyPreset(preset)}
                  className={cn(
                    "flex w-full items-center gap-3 border p-2 text-left transition hover:border-gold",
                    canvas.variant === preset.variant && canvas.accent === preset.accent
                      ? "border-gold/60 bg-gold/[0.05]"
                      : "border-ink/12 bg-white/35",
                  )}
                >
                  <span
                    className="flex h-12 w-9 shrink-0 items-center justify-center border border-ink/10 font-serif text-sm"
                    style={{ background: preset.background, color: preset.ink }}
                  >
                    Aa
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-serif text-[0.85rem] text-ink">{preset.name}</span>
                    <span className="mt-0.5 block text-[0.55rem] uppercase tracking-[0.1em] text-mist">
                      {preset.style}
                    </span>
                  </span>
                  {canvas.variant === preset.variant && canvas.accent === preset.accent && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-gold" />
                  )}
                </button>
              ))}
            </div>
            <p className="mt-3 border border-ink/10 bg-cream/40 p-3 text-[0.58rem] font-light leading-relaxed text-mist">
              Looking for another starting point?{" "}
              <a href="/gallery" className="text-gold-deep underline underline-offset-2">
                Browse all designs
              </a>
              .
            </p>
          </div>
        )}

        {tool === "layers" && (
          <div>
            <PanelHeading
              title="Layers"
              description="Everything on the canvas, from back to front. Reorder, hide or remove."
            />
            <div className="space-y-1.5">
              {sortedLayers.map((element) => (
                <LayerRow
                  key={element.id}
                  element={element}
                  selected={selectedId === element.id}
                  onSelect={onSelect}
                  onToggleHidden={onToggleHidden}
                  onDelete={onDelete}
                  onDuplicate={onDuplicate}
                  onMoveLayer={onMoveLayer}
                />
              ))}
            </div>
            {sortedLayers.length === 0 && (
              <p className="border border-dashed border-ink/15 px-3 py-8 text-center text-[0.65rem] font-light text-mist">
                The canvas is empty. Add text or an ornament to begin.
              </p>
            )}
          </div>
        )}

        {!purchased && (
          <div className="mt-5 border border-gold/30 bg-gold/[0.06] p-3.5">
            <div className="flex items-center gap-2">
              <Crown className="h-3.5 w-3.5 text-gold-deep" />
              <p className="text-[0.6rem] uppercase tracking-[0.14em] text-gold-deep">Downloads locked</p>
            </div>
            <p className="mt-1.5 text-[0.62rem] font-light leading-relaxed text-stone">
              Purchase this invitation to unlock downloads and remove the preview watermark.
            </p>
            <button
              onClick={onPurchase}
              className="mt-2.5 w-full bg-ink py-2.5 text-[0.58rem] uppercase tracking-[0.16em] text-ivory transition hover:bg-gold-deep"
            >
              Unlock for ${template.price}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function LayerRow({
  element,
  selected,
  onSelect,
  onToggleHidden,
  onDelete,
  onDuplicate,
  onMoveLayer,
}: {
  element: CanvasElement;
  selected: boolean;
  onSelect: (id: string) => void;
  onToggleHidden: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onMoveLayer: (id: string, direction: 1 | -1) => void;
}) {
  const label =
    element.type === "text"
      ? element.content?.slice(0, 26) || "Text"
      : element.type === "image"
        ? "Image"
        : element.type === "icon"
          ? `${element.icon ?? "Icon"} icon`
          : element.type === "shape"
            ? `${element.shape ?? "Shape"}`
            : element.content ?? "Ornament";
  const kind = element.role ? element.role : element.type;

  return (
    <div
      className={cn(
        "group flex items-center gap-1.5 border px-1.5 py-1.5 transition",
        selected ? "border-gold/60 bg-gold/[0.06]" : "border-ink/10 bg-white/40 hover:border-ink/25",
      )}
    >
      <button
        onClick={() => onToggleHidden(element.id)}
        aria-label={element.hidden ? "Show layer" : "Hide layer"}
        className="flex h-6 w-6 shrink-0 items-center justify-center text-mist hover:text-ink"
      >
        {element.hidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
      </button>
      <button onClick={() => onSelect(element.id)} className="min-w-0 flex-1 text-left">
        <span className={cn("block truncate text-[0.66rem] font-light text-ink", element.hidden && "opacity-40")}>
          {label}
        </span>
        <span className="block truncate text-[0.48rem] uppercase tracking-[0.1em] text-mist">{kind}</span>
      </button>
      <div className="flex shrink-0 opacity-0 transition group-hover:opacity-100">
        <button
          onClick={() => onMoveLayer(element.id, 1)}
          aria-label="Move layer up"
          className="flex h-5 w-5 items-center justify-center text-mist hover:text-ink"
        >
          <ChevronUp className="h-3 w-3" />
        </button>
        <button
          onClick={() => onMoveLayer(element.id, -1)}
          aria-label="Move layer down"
          className="flex h-5 w-5 items-center justify-center text-mist hover:text-ink"
        >
          <ChevronDown className="h-3 w-3" />
        </button>
        <button
          onClick={() => onDuplicate(element.id)}
          aria-label="Duplicate layer"
          className="flex h-5 w-5 items-center justify-center text-mist hover:text-ink"
        >
          <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.2">
            <rect x="5.5" y="5.5" width="8" height="8" />
            <path d="M10.5 5.5v-3h-8v8h3" />
          </svg>
        </button>
        <button
          onClick={() => onDelete(element.id)}
          aria-label="Delete layer"
          className="flex h-5 w-5 items-center justify-center text-mist hover:text-[#9b3f33]"
        >
          <Trash2 className="h-2.5 w-2.5" />
        </button>
      </div>
    </div>
  );
}
