"use client";

import { useMemo, useRef, useState } from "react";
import {
  AudioLines,
  Film,
  Image as ImageIcon,
  Link2,
  Play,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import type { MediaAsset } from "@/data/admin";
import { mediaAssets } from "@/data/admin";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { AdminPageHeader, AdminStatCard, AdminEmpty } from "@/components/admin/AdminUI";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

const types = ["All", "Image", "Video", "GIF", "Audio", "Decoration"] as const;

const typeIcon = {
  Image: ImageIcon,
  Video: Video,
  GIF: Film,
  Audio: AudioLines,
  Decoration: Sparkles,
};

const typeVariant = {
  Image: "outline",
  Video: "gold",
  GIF: "rose",
  Audio: "sage",
  Decoration: "muted",
} as const;

export function AdminMedia() {
  const { toast } = useStore();
  const [assets, setAssets] = useState<MediaAsset[]>(() => mediaAssets);
  const [filter, setFilter] = useState<(typeof types)[number]>("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<MediaAsset | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [uploading, setUploading] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () =>
      assets.filter((asset) => {
        const matchesType = filter === "All" || asset.type === filter;
        const matchesQuery = !query.trim() || asset.name.toLowerCase().includes(query.toLowerCase());
        return matchesType && matchesQuery;
      }),
    [assets, filter, query],
  );

  const counts = {
    Image: assets.filter((asset) => asset.type === "Image").length,
    Video: assets.filter((asset) => asset.type === "Video").length,
    GIF: assets.filter((asset) => asset.type === "GIF").length,
    Audio: assets.filter((asset) => asset.type === "Audio").length,
    Decoration: assets.filter((asset) => asset.type === "Decoration").length,
  };

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const file = files[0];
    const kind: MediaAsset["type"] | null = file.type.startsWith("image/")
      ? file.name.toLowerCase().endsWith(".gif")
        ? "GIF"
        : "Image"
      : file.type.startsWith("video/")
        ? "Video"
        : file.type.startsWith("audio/")
          ? "Audio"
          : null;
    if (!kind) {
      toast("That file type isn't supported", "Try an image, video, GIF or audio file.", "error");
      return;
    }
    setUploading(24);
    window.setTimeout(() => setUploading(72), 250);
    window.setTimeout(() => {
      const url = URL.createObjectURL(file);
      const asset: MediaAsset = {
        id: `upload-${Date.now()}`,
        name: file.name.replace(/\.[^.]+$/, ""),
        type: kind,
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        date: "2026-12-07",
        src: kind === "Audio" ? undefined : url,
        audio: kind === "Audio" ? url : undefined,
        tone: "#efe4d3",
        usage: 0,
      };
      setAssets((current) => [asset, ...current]);
      setUploading(null);
      toast("Asset uploaded", `${asset.name} has been added to the library.`);
    }, 750);
  };

  const copyUrl = async (asset: MediaAsset) => {
    const url = asset.src ?? asset.audio ?? "/media/preview";
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${url}`);
      toast("Asset URL copied", "Paste it into your design where needed.");
    } catch {
      toast("Asset URL", url, "info");
    }
  };

  const download = (asset: MediaAsset) => {
    if (!asset.src && !asset.audio) {
      toast("Simulated asset", "This media preview is generated in the browser.", "info");
      return;
    }
    const anchor = document.createElement("a");
    anchor.href = (asset.src ?? asset.audio) as string;
    anchor.download = asset.name;
    anchor.click();
    toast("Asset download started");
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      <AdminPageHeader
        eyebrow="Assets"
        title="Media Library"
        description="All of the photography, motion, audio and decorative artwork used across the collection. Uploads are simulated locally."
        actions={
          <Button variant="primary" size="md" onClick={() => fileRef.current?.click()} icon={<Upload className="h-3.5 w-3.5" />}>
            Upload asset
          </Button>
        }
      />

      <input
        ref={fileRef}
        type="file"
        accept="image/*,video/*,audio/*"
        onChange={(event) => addFiles(event.target.files)}
        className="hidden"
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <AdminStatCard label="Total assets" value={assets.length} note="Across the studio" icon={<ImageIcon className="h-4 w-4" />} />
        <AdminStatCard label="Images & decor" value={counts.Image + counts.Decoration} note="Artwork and ornaments" icon={<Sparkles className="h-4 w-4" />} />
        <AdminStatCard label="Motion" value={counts.Video + counts.GIF} note="Video and GIF previews" icon={<Film className="h-4 w-4" />} />
        <AdminStatCard label="Audio tracks" value={counts.Audio} note="Licensed scores" icon={<AudioLines className="h-4 w-4" />} />
      </div>

      <div className="mt-4 border border-ink/10 bg-ivory p-4">
        <div
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            addFiles(event.dataTransfer.files);
          }}
          className="flex flex-col items-center justify-center border border-dashed border-ink/20 px-4 py-8 text-center transition hover:border-gold"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 text-gold-deep">
            <Upload className="h-4 w-4" />
          </span>
          <p className="mt-3 font-serif text-lg">Drop an asset here, or click to browse.</p>
          <p className="mt-1 text-[0.65rem] font-light text-mist">Images, video, GIFs and audio · demo uploads stay on this device</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => fileRef.current?.click()}>
            Choose a file
          </Button>
          {uploading !== null && (
            <div className="mt-4 w-full max-w-xs">
              <div className="mb-1 flex justify-between text-[0.56rem] text-mist">
                <span>Uploading…</span>
                <span>{uploading}%</span>
              </div>
              <div className="h-1 bg-ink/10">
                <div className="h-full bg-gold transition-all duration-300" style={{ width: `${uploading}%` }} />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex gap-1 overflow-x-auto border border-ink/10 bg-ivory p-1">
          {types.map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={cn(
                "shrink-0 px-3 py-2 text-[0.55rem] uppercase tracking-[0.1em] transition",
                filter === type ? "bg-ink text-ivory" : "text-stone hover:bg-cream",
              )}
            >
              {type}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search assets…"
            className="h-9 w-full border border-ink/12 bg-ivory pl-9 pr-3 text-[0.68rem] font-light text-ink placeholder:text-mist focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      {filtered.length ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((asset) => {
            const Icon = typeIcon[asset.type];
            return (
              <article key={asset.id} className="group overflow-hidden border border-ink/10 bg-ivory">
                <button
                  onClick={() => setSelected(asset)}
                  className="relative block aspect-[4/3] w-full overflow-hidden"
                  style={{ background: asset.tone }}
                >
                  {(asset.type === "Image" || asset.type === "Decoration" || asset.type === "GIF") && asset.src ? (
                    <div
                      className="absolute inset-0 bg-contain bg-center bg-no-repeat transition-transform duration-500 group-hover:scale-[1.04]"
                      style={{ backgroundImage: `url(${asset.src})` }}
                    />
                  ) : asset.type === "Video" ? (
                    <div className="absolute inset-0">
                      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_40%,rgba(255,255,255,0.15),transparent)]" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/20 text-white backdrop-blur">
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </span>
                      </div>
                      <div className="absolute bottom-2 left-2 text-[0.5rem] uppercase tracking-[0.14em] text-white/50">Motion preview</div>
                    </div>
                  ) : asset.type === "Audio" ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 text-gold-deep">
                        <AudioLines className="h-4 w-4" />
                      </span>
                      <div className="flex items-end gap-[3px]">
                        {[8, 16, 11, 22, 14, 18, 9, 20, 12].map((height, index) => (
                          <span key={index} className="w-[2px] bg-gold/50" style={{ height }} />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Icon className="h-7 w-7 text-ink/25" strokeWidth={1.1} />
                    </div>
                  )}
                  <div className="absolute left-2 top-2">
                    <Badge variant={typeVariant[asset.type]}>{asset.type}</Badge>
                  </div>
                </button>
                <div className="p-3">
                  <p className="truncate text-[0.72rem] text-ink">{asset.name}</p>
                  <div className="mt-1 flex items-center justify-between text-[0.55rem] font-light text-mist">
                    <span>{asset.size}</span>
                    <span>{asset.usage} uses</span>
                  </div>
                  <div className="mt-2 flex gap-1.5 opacity-0 transition group-hover:opacity-100">
                    <button
                      onClick={() => setSelected(asset)}
                      className="flex h-6 flex-1 items-center justify-center gap-1 border border-ink/12 text-[0.5rem] uppercase tracking-[0.08em] text-stone hover:border-gold hover:text-gold-deep"
                    >
                      Preview
                    </button>
                    <button
                      onClick={() => copyUrl(asset)}
                      aria-label="Copy asset URL"
                      className="flex h-6 w-7 items-center justify-center border border-ink/12 text-mist hover:border-gold hover:text-gold-deep"
                    >
                      <Link2 className="h-2.5 w-2.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(asset)}
                      aria-label="Delete asset"
                      className="flex h-6 w-7 items-center justify-center border border-ink/12 text-mist hover:border-[#9b3f33]/50 hover:text-[#9b3f33]"
                    >
                      <Trash2 className="h-2.5 w-2.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-4">
          <AdminEmpty
            title="No assets match."
            description="Try a different media type or search."
            action={
              <button
                onClick={() => {
                  setFilter("All");
                  setQuery("");
                }}
                className={buttonClasses({ variant: "outline", size: "md" })}
              >
                Clear filters
              </button>
            }
          />
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        eyebrow={selected ? `${selected.type} asset` : undefined}
        title={selected?.name}
        description={selected ? `${selected.size} · Added ${selected.date} · ${selected.usage} uses` : undefined}
        size="lg"
        footer={
          selected && (
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={() => copyUrl(selected)} icon={<Link2 className="h-3.5 w-3.5" />}>
                Copy URL
              </Button>
              <Button variant="primary" onClick={() => download(selected)}>
                Download asset
              </Button>
            </div>
          )
        }
      >
        {selected && (
          <div className="p-6 sm:p-8">
            <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden border border-ink/10" style={{ background: selected.tone }}>
              {(selected.type === "Image" || selected.type === "Decoration" || selected.type === "GIF") && selected.src ? (
                <div className="h-full w-full bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url(${selected.src})` }} />
              ) : selected.type === "Audio" ? (
                <div className="w-full max-w-md px-6 text-center">
                  <AudioLines className="mx-auto h-8 w-8 text-gold-deep" strokeWidth={1.2} />
                  <p className="mt-3 font-serif text-2xl">A studio score</p>
                  <p className="mt-1 text-[0.7rem] font-light text-stone">Preview the licensed track used by this design.</p>
                  {selected.audio ? (
                    <audio controls src={selected.audio} className="mt-5 w-full" />
                  ) : (
                    <p className="mt-5 text-[0.65rem] text-mist">Audio preview unavailable.</p>
                  )}
                </div>
              ) : selected.type === "Video" && selected.src ? (
                <video controls src={selected.src} className="h-full w-full object-cover" />
              ) : (
                <div className="text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-ink/15 bg-white/30">
                    <Play className="ml-1 h-5 w-5 fill-current text-ink/40" />
                  </span>
                  <p className="mt-3 font-serif text-xl text-ink/70">Motion preview</p>
                  <p className="mt-1 text-[0.65rem] text-ink/40">This preview is generated in the browser.</p>
                </div>
              )}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Type", value: selected.type },
                { label: "File size", value: selected.size },
                { label: "Added", value: selected.date },
                { label: "In use", value: `${selected.usage} designs` },
              ].map((meta) => (
                <div key={meta.label} className="border border-ink/10 px-3 py-2.5">
                  <p className="text-[0.5rem] uppercase tracking-[0.12em] text-mist">{meta.label}</p>
                  <p className="mt-1 text-[0.7rem] text-ink">{meta.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        eyebrow="Delete asset"
        title="Remove this asset?"
        description="Any design still referencing it will fall back to its generated artwork. This is a local demo."
        size="sm"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteTarget(null)}>
              Keep asset
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={() => {
                if (!deleteTarget) return;
                setAssets((current) => current.filter((asset) => asset.id !== deleteTarget.id));
                toast("Asset removed", `${deleteTarget.name} has been deleted.`, "info");
                setDeleteTarget(null);
              }}
            >
              Delete asset
            </Button>
          </div>
        }
      >
        <div className="p-6 text-center">
          <p className="text-sm font-light text-stone">You can upload it again at any time.</p>
        </div>
      </Modal>
    </div>
  );
}
