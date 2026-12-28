/**
 * Registry of HTML templates available to the schema-driven editor
 * (Phase 3A/3.2). Every common-v1 template with a verified data file is
 * registered: its metadata comes from the live collection
 * (src/data/signature.ts), its defaults from the generated snapshots in
 * html-schemas/defaults, and its schema from the shared common-v1 builder
 * (Haveli keeps its hand-verified schema). Mor Mahal is a live builder and
 * is intentionally not schema-driven.
 *
 * Adding a template needs only: its folder under public/templates/, a
 * data snapshot (scripts/sync-html-template-defaults.mjs) and an entry in
 * the live collection. No editor code changes.
 */

import { signatureTemplates } from "@/data/signature";
import { htmlEditorIds } from "@/data/html-editor-ids";
import { haveliSchema } from "@/data/html-schemas/haveli";
import { aasmaniSchema } from "@/data/html-schemas/aasmani";
import type { HtmlTemplateSchema } from "@/data/html-schemas/haveli";
import { buildCommonV1Schema } from "@/data/html-schemas/common-v1";
import { templateDefaults } from "@/data/html-schemas/defaults";
import { validateHtmlTemplateSchema } from "@/data/html-schemas/validate";

/** The shared engine family used by 16 of the 17 supplied templates. */
export type HtmlTemplateEngine = "common-v1";

export type HtmlTemplateEntry = {
  /** Registry id — also the folder name under public/templates/. */
  readonly id: string;
  readonly title: string;
  readonly engine: HtmlTemplateEngine;
  /** Server-rendered preview wrapper used by the editor iframe (Step 2+). */
  readonly previewPath: string;
  /** The untouched template entry point. */
  readonly livePath: string;
  readonly cover: string;
  readonly category: string;
  readonly schema: HtmlTemplateSchema;
};

/** Haveli's schema was hand-verified; the rest are built from real defaults. */
const schemaFor = (id: string): HtmlTemplateSchema | undefined => {
  if (id === "haveli") return haveliSchema;
  if (id === "aasmani") return aasmaniSchema;
  const defaults = templateDefaults[id];
  return defaults ? buildCommonV1Schema(defaults) : undefined;
};

export const htmlTemplates: readonly HtmlTemplateEntry[] = signatureTemplates.flatMap(
  (template): HtmlTemplateEntry[] => {
    const schema = schemaFor(template.id);
    if (!schema) return [];
    return [
      {
        id: template.id,
        title: template.title,
        engine: "common-v1",
        previewPath: `/editor/html/${template.id}/preview`,
        livePath: `/templates/${template.id}/index.html`,
        cover: template.cover,
        category: template.category,
        schema,
      },
    ];
  },
);

// Fail fast (dev server and production build) on any invalid schema.
for (const template of htmlTemplates) {
  const errors = validateHtmlTemplateSchema(template.schema);
  if (errors.length) {
    throw new Error(`Invalid HTML template schema for "${template.id}": ${errors.join("; ")}`);
  }
}

// The lightweight link helper (src/data/html-editor-ids.ts) must list exactly
// the templates registered here — a missing id would 404 the editor, an extra
// one would 404 the route. Both directions are checked so neither list can
// drift when a template is added or removed.
{
  const registered = new Set(htmlTemplates.map((template) => template.id));
  const listed = new Set(htmlEditorIds);
  const missing = [...registered].filter((id) => !listed.has(id));
  const stale = [...listed].filter((id) => !registered.has(id));
  if (missing.length || stale.length) {
    throw new Error(
      "html-editor-ids.ts is out of sync with html-templates.ts" +
        (missing.length ? `; not listed: ${missing.join(", ")}` : "") +
        (stale.length ? `; no editor entry: ${stale.join(", ")}` : ""),
    );
  }
}

/** Safe lookup — returns `undefined` for unknown ids (callers 404). */
export function getHtmlTemplate(id: string): HtmlTemplateEntry | undefined {
  return htmlTemplates.find((template) => template.id === id);
}
