/**
 * Template-specific card styles for the Design tab.
 * Only templates listed here offer a style picker; others keep their own.
 */
import type { JsonObject, JsonValue } from "@/lib/json-path";

export type CardStyle = {
  id: string;
  label: string;
  description: string;
};

export const CARD_STYLES: Record<string, readonly CardStyle[]> = {
  haveli: [
    { id: "arch", label: "Arch", description: "The design's own mihrab frame." },
    { id: "gilt", label: "Gilt border", description: "A double gilt rule, centred." },
    { id: "modern", label: "Modern", description: "No frame, clean lines, set to one side." },
    { id: "ticket", label: "Ticket", description: "A perforated tear-off stub." },
    { id: "viewfinder", label: "Viewfinder", description: "Bracketed corners and a REC light." },
  ],
};

const CLASSES = ["st-arch", "st-gilt", "st-modern", "st-ticket", "st-viewfinder"];

/** The chosen card style from the draft (defaults to the design's own). */
export function cardStyleOf(draft: JsonObject): string {
  const style = draft.style;
  if (style && typeof style === "object" && !Array.isArray(style)) {
    const card = (style as Record<string, JsonValue>).card;
    if (typeof card === "string" && card) return card;
  }
  return "arch";
}

/** Applies the style class to the preview's invitation element. */
export function applyCardStyle(doc: Document, styleId: string): boolean {
  const inv = doc.getElementById("inv");
  if (!inv) return false;
  for (const className of CLASSES) inv.classList.toggle(className, className === `st-${styleId}`);
  return true;
}
