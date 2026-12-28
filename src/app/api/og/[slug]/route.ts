import { promises as fs } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { ImageResponse } from "next/og";
import { getPublishedInvitation } from "@/data/published-invitations";
import { findRegistryEntry } from "@/data/template-registry";
import { invitationEvents, invitationNames } from "@/lib/invitation-meta";
import { OgCard } from "@/lib/og-card";

type Props = { params: Promise<{ slug: string }> };

const PUBLIC_ROOT = path.resolve(process.cwd(), "public");
const FONT_DIR = path.join(PUBLIC_ROOT, "fonts");
const TEMPLATE_ID_RE = /^[a-z0-9][a-z0-9-]*$/;

/** Read a font shipped in public/fonts as an ArrayBuffer (cached per process). */
const fontCache = new Map<string, Promise<ArrayBuffer>>();
function readFont(file: string): Promise<ArrayBuffer> {
  let pending = fontCache.get(file);
  if (!pending) {
    pending = fs
      .readFile(path.join(FONT_DIR, file))
      .then((buffer) =>
        buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer,
      );
    fontCache.set(file, pending);
  }
  return pending;
}

/**
 * Template artwork for the left panel: the registry's preview image, with the
 * standard card/poster assets as fallbacks. Returns null when none exist.
 */
async function artworkDataUri(templateId: string): Promise<string | null> {
  if (!TEMPLATE_ID_RE.test(templateId)) return null;
  const candidates = [
    findRegistryEntry(templateId)?.cover,
    `/templates/${templateId}/card-cover.png`,
    `/templates/${templateId}/poster.jpg`,
  ];
  for (const candidate of candidates) {
    if (!candidate || !candidate.startsWith("/")) continue;
    const filePath = path.join(PUBLIC_ROOT, candidate.slice(1));
    if (!filePath.startsWith(PUBLIC_ROOT + path.sep)) continue;
    try {
      const buffer = await fs.readFile(filePath);
      const mime = /\.jpe?g$/i.test(candidate) ? "image/jpeg" : "image/png";
      return `data:${mime};base64,${buffer.toString("base64")}`;
    } catch {
      // Fall through to the next candidate.
    }
  }
  return null;
}

/**
 * Convert the rendered PNG to JPEG to keep the preview well under 300 KB.
 * `sharp` ships with Next.js itself (its image optimizer) — no new dependency.
 * If it is ever unavailable, the PNG is served as-is so the preview still works.
 */
async function encodePng(png: Buffer): Promise<{ data: Buffer; type: string }> {
  try {
    const sharp = (await import("sharp")).default;
    const jpeg = await sharp(png).jpeg({ quality: 84 }).toBuffer();
    return { data: jpeg, type: "image/jpeg" };
  } catch {
    return { data: png, type: "image/png" };
  }
}

export async function GET(_request: Request, { params }: Props): Promise<Response> {
  const { slug } = await params;
  const entry = getPublishedInvitation(slug);

  // Unknown or not-yet-approved slugs never expose invitation data.
  if (!entry || entry.status !== "approved") {
    return new Response("Not found", { status: 404 });
  }

  const [cinzel, jost, greatVibes, artwork] = await Promise.all([
    readFont("og-cinzel-600.woff"),
    readFont("og-jost-400.woff"),
    readFont("og-great-vibes-400.woff"),
    artworkDataUri(entry.templateId),
  ]);

  const names = invitationNames(entry.data) || "You are invited";
  const events = invitationEvents(entry.data);

  const image = new ImageResponse(createElement(OgCard, { names, events, artwork }), {
    width: 1200,
    height: 630,
    fonts: [
      { name: "Cinzel", data: cinzel, weight: 600 },
      { name: "Jost", data: jost, weight: 400 },
      { name: "Great Vibes", data: greatVibes, weight: 400 },
    ],
  });

  const encoded = await encodePng(Buffer.from(await image.arrayBuffer()));
  return new Response(new Uint8Array(encoded.data), {
    status: 200,
    headers: {
      "Content-Type": encoded.type,
      "Cache-Control":
        process.env.NODE_ENV === "development" ? "no-cache, no-store" : "public, max-age=0, must-revalidate",
    },
  });
}
