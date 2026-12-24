/**
 * DOM overlay bridge (Phase 3.6).
 *
 * Applies schema-declared field targets to elements inside the live preview
 * document. The preview iframe is same-origin by design (it must read the
 * shared draft storage), so no postMessage layer is needed; the caller
 * always passes the iframe's own Document.
 *
 * Safety rules:
 * - Never throws: invalid selectors, missing elements and cross-origin
 *   documents are ignored.
 * - Only writes the value the schema field holds; empty optional values
 *   leave the template untouched.
 * - Text is written with textContent (never innerHTML), so stored values
 *   cannot inject markup.
 */

import type {
  HtmlField,
  HtmlFieldTarget,
  HtmlRepeatSection,
  HtmlTemplateSchema,
} from "@/data/html-schemas/haveli";
import { getJsonPath } from "@/lib/json-path";
import type { JsonObject, JsonValue } from "@/lib/json-path";

/** Apply one target to a preview document. Returns how many elements matched. */
export function applyDomTarget(
  doc: Document,
  target: HtmlFieldTarget,
  value: JsonValue | undefined,
  /** 1-based row index for repeat fields; replaces `{index}` in the selector. */
  index?: number,
): number {
  if (!doc || value === undefined || value === null) return 0;
  const text = typeof value === "string" ? value : String(value);
  if (text === "") return 0;

  const selector =
    index === undefined ? target.selector : target.selector.split("{index}").join(String(index));
  let nodes: Element[];
  try {
    nodes = Array.from(doc.querySelectorAll(selector));
  } catch {
    return 0; // invalid selector in a schema must never break the preview
  }
  if (!target.all) nodes = nodes.slice(0, 1);

  for (const node of nodes) {
    const el = node as HTMLElement;
    try {
      switch (target.property ?? "text") {
        case "text":
          el.textContent = text;
          break;
        case "src":
          el.setAttribute("src", text);
          break;
        case "attribute":
          if (target.attribute) el.setAttribute(target.attribute, text);
          break;
        case "style":
          if (target.attribute) el.style.setProperty(target.attribute, text, "important");
          break;
        case "variable":
          if (target.attribute) el.style.setProperty(target.attribute, text);
          break;
        case "background":
          el.style.setProperty("background-image", `url(${JSON.stringify(text)})`, "important");
          break;
      }
    } catch {
      /* a read-only or invalid element must not stop the others */
    }
  }
  return nodes.length;
}

/** Re-apply every targeted field of a schema from the current draft (idempotent). */
export function applySchemaTargets(
  doc: Document,
  schema: HtmlTemplateSchema,
  draft: JsonObject,
): number {
  let applied = 0;

  const applyFields = (fields: readonly HtmlField[], container: JsonObject, index?: number) => {
    for (const field of fields) {
      if (!field.target) continue;
      applied += applyDomTarget(doc, field.target, getJsonPath(container, field.path), index);
    }
  };

  /**
   * Walk a repeat and its nested repeats. `{index}` in a target selector is
   * the 1-based row index inside its own repeat list.
   */
  const applyRepeat = (section: HtmlRepeatSection, value: JsonValue | undefined) => {
    if (!Array.isArray(value)) return;
    value.forEach((item, row) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return;
      const itemObject = item as JsonObject;
      applyFields(section.itemFields, itemObject, row + 1);
      for (const nested of section.itemRepeats ?? []) {
        applyRepeat(nested, getJsonPath(itemObject, nested.path));
      }
    });
  };

  for (const section of schema.sections) {
    if (section.kind === "fields") applyFields(section.fields, draft);
    else applyRepeat(section, getJsonPath(draft, section.path));
  }
  return applied;
}
