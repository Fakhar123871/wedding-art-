/**
 * Central template registry (Phase 3.1).
 *
 * One read-only index over every template collection in the project:
 * - Atelier canvas designs (`templates.ts`)
 * - Live HTML invitations (`signature.ts`)
 * - Schema-driven HTML editor templates (`html-templates.ts`)
 *
 * The registry only references the existing collections; it never repeats
 * their definitions. A live HTML template that appears in more than one
 * collection (e.g. Haveli: live viewer + HTML editor) is one entry with
 * several `sources` and the routes it supports.
 *
 * Existing pages keep importing their own collections unchanged. New code
 * should look templates up through this registry.
 */

import { templates } from "@/data/templates";
import { signatureTemplates } from "@/data/signature";
import { htmlTemplates } from "@/data/html-templates";
import type { HtmlTemplateEngine } from "@/data/html-templates";
import type { HtmlTemplateSchema } from "@/data/html-schemas/haveli";

export type TemplateSource = "atelier" | "live" | "html";

export type TemplateRegistryEntry = {
  /** Unique key: `atelier:<id>` for canvas designs, `live:<id>` for invitations. */
  readonly key: string;
  /** Template id inside its collection (also the folder under public/templates/). */
  readonly id: string;
  readonly title: string;
  readonly category: string;
  /** Every collection that knows this template. */
  readonly sources: TemplateSource[];
  /** Public invitation preview route. */
  readonly previewHref: string;
  /** Editor route, when the template is editable. */
  readonly editorHref?: string;
  readonly cover?: string;
  readonly engine?: HtmlTemplateEngine;
  readonly schema?: HtmlTemplateSchema;
};

const entries = new Map<string, TemplateRegistryEntry>();

/** Live HTML templates share one key so the viewer and editor entries merge. */
const liveKey = (id: string) => `live:${id}`;

for (const template of templates) {
  entries.set(`atelier:${template.id}`, {
    key: `atelier:${template.id}`,
    id: template.id,
    title: template.title,
    category: template.category,
    sources: ["atelier"],
    previewHref: `/invitation/${template.id}`,
    editorHref: `/editor/${template.id}`,
  });
}

for (const template of signatureTemplates) {
  entries.set(liveKey(template.id), {
    key: liveKey(template.id),
    id: template.id,
    title: template.title,
    category: template.category,
    sources: ["live"],
    previewHref: `/signature/${template.id}`,
    cover: template.cover,
  });
}

for (const template of htmlTemplates) {
  const key = liveKey(template.id);
  const existing = entries.get(key);
  if (existing) {
    entries.set(key, {
      ...existing,
      sources: [...existing.sources, "html"],
      editorHref: `/editor/html/${template.id}`,
      engine: template.engine,
      schema: template.schema,
      cover: existing.cover ?? template.cover,
    });
  } else {
    entries.set(key, {
      key,
      id: template.id,
      title: template.title,
      category: template.category,
      sources: ["html"],
      previewHref: template.livePath,
      editorHref: `/editor/html/${template.id}`,
      cover: template.cover,
      engine: template.engine,
      schema: template.schema,
    });
  }
}

/** Every template, one entry each (Atelier designs + live invitations). */
export const templateRegistry: readonly TemplateRegistryEntry[] = [...entries.values()];

/** Lookup by registry key (`atelier:<id>` or `live:<id>`). */
export function getRegistryEntry(key: string): TemplateRegistryEntry | undefined {
  return entries.get(key);
}

/** Lookup by template id, preferring the live invitation entry. */
export function findRegistryEntry(id: string): TemplateRegistryEntry | undefined {
  return entries.get(liveKey(id)) ?? entries.get(`atelier:${id}`);
}
