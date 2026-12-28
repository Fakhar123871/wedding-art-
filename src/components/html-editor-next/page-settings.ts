/**
 * Maps a rendered invitation page to the schema sections that edit it, and
 * finds fields by data path. Everything is derived from the page content
 * and the template's schema; nothing is hardcoded per template.
 */

import type {
  HtmlField,
  HtmlRepeatSection,
  HtmlSchemaSection,
  HtmlTemplateSchema,
} from "@/data/html-schemas/haveli";
import type { InvitationPage, PageKind } from "./types";

/** What a rendered invitation page is about, from its own content. */
export function pageKind(element: Element): PageKind {
  if (element.querySelector("#rsvp, .cd")) return "rsvp";
  if (element.querySelector(".cal")) return "date";
  if (element.querySelector(".ctc")) return "contacts";
  if (element.querySelector("#wl")) return "wishes";
  if (element.querySelector(".sch")) return "events";
  if (element.querySelector('[data-ia-field="dua"]')) return "dua";
  if (element.querySelector('[data-ia-field="message"]')) return "message";
  // Common-v1 templates don't use data-ia-field for dua/message; detect by structure.
  const hasIt = !!element.querySelector(".it");
  const hasNm = !!element.querySelector(".nm");
  const hasBis = !!element.querySelector(".bis");
  const kText = (element.querySelector(".k")?.textContent || "").trim().toLowerCase();
  if (hasIt && kText === "dua") return "dua";
  if (element.querySelector('[data-ia-field*="verse"]') || (element.querySelector(".ar") && hasIt)) return "verse";
  if (hasIt && !hasNm && !hasBis && !element.querySelector(".sch") && !element.querySelector(".cal")) return "message";
  if (hasBis) return "hosts";
  if (hasNm) return "couple";
  return "other";
}

/** First schema section that contains a field under a path prefix. */
function sectionForField(schema: HtmlTemplateSchema, prefix: string): HtmlSchemaSection | undefined {
  const matches = (path: string) => path === prefix || path.startsWith(`${prefix}.`);
  return schema.sections.find((section) => {
    if (section.kind === "repeat") {
      return matches(section.path) || section.itemFields.some((field) => matches(field.path));
    }
    return section.fields.some((field) => matches(field.path));
  });
}

/** Existing schema sections shown for a page kind (never invented ones). */
export function sectionsForKind(schema: HtmlTemplateSchema, kind: PageKind): HtmlSchemaSection[] {
  const pick = (prefixes: string[]) => {
    const sections: HtmlSchemaSection[] = [];
    for (const prefix of prefixes) {
      const section = sectionForField(schema, prefix);
      if (section && !sections.includes(section)) sections.push(section);
    }
    return sections;
  };
  switch (kind) {
    case "couple":
      return pick(["couple.groom", "hosts.relation", "occasion"]);
    case "message":
      return pick(["message"]);
    case "hosts":
      return pick(["hosts.line", "families.groom.parents"]);
    case "events":
      return pick(["events"]);
    case "date":
      return pick(["mainDate"]);
    case "rsvp":
      return pick(["rsvp.enabled"]);
    case "contacts":
      return pick(["contacts", "contact.name"]);
    case "wishes":
      return pick(["wishes.enabled"]);
    case "dua":
      return pick(["dua"]);
    case "verse":
      return pick(["verse.arabic"]);
    default:
      return [];
  }
}

/**
 * Schema sections that no page, tab or panel shows. Keeps every existing
 * section reachable (e.g. Faakhta's Verse) instead of silently dropping it.
 */
export function unmappedSections(schema: HtmlTemplateSchema, pages: InvitationPage[]): HtmlSchemaSection[] {
  const shown = new Set<HtmlSchemaSection>();
  for (const item of pages) {
    for (const section of sectionsForKind(schema, item.kind)) shown.add(section);
  }
  for (const section of schema.sections) {
    if (section.kind !== "fields") continue;
    // Style + Section art live in Design, Music fields in Music.
    if (section.group === "Style" || section.group === "Section art" || section.group === "Music") shown.add(section);
  }
  return schema.sections.filter((section) => !shown.has(section));
}

/** Data path of the page's enable/disable switch, when the schema has one. */
export function togglePathFor(kind: PageKind): string | null {
  if (kind === "rsvp") return "rsvp.enabled";
  if (kind === "wishes") return "wishes.enabled";
  return null;
}

/**
 * Resolves a data path from the preview (`events[0].schedule[1].label`) back
 * to the schema field that describes it. Repeat indices are stripped.
 */
export function findFieldMeta(schema: HtmlTemplateSchema, dataPath: string): HtmlField | undefined {
  const normalized = dataPath.replace(/\[\d+\]/g, "");
  for (const section of schema.sections) {
    if (section.kind === "fields") {
      const field = section.fields.find((item) => item.path === normalized);
      if (field) return field;
      continue;
    }
    const base = section.path;
    if (normalized !== base && !normalized.startsWith(`${base}.`)) continue;
    const rest = normalized.slice(base.length + 1);
    const field = section.itemFields.find((item) => item.path === rest);
    if (field) return field;
    for (const nested of section.itemRepeats ?? []) {
      const nestedBase = `${base}.${nested.path}`;
      if (!normalized.startsWith(`${nestedBase}.`)) continue;
      const nestedField = nested.itemFields.find(
        (item) => item.path === normalized.slice(nestedBase.length + 1),
      );
      if (nestedField) return nestedField;
    }
  }
  return undefined;
}

/** Repeat sections in a schema, for callers that need their paths. */
export function repeatSections(schema: HtmlTemplateSchema): HtmlRepeatSection[] {
  return schema.sections.filter((section): section is HtmlRepeatSection => section.kind === "repeat");
}
