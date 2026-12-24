/**
 * The shared Style section (Phase 3.6, shared since Phase 4.1).
 *
 * These fields are not part of any template's data file: they write
 * straight into the live preview DOM through schema targets. Haveli and
 * every common-v1 template use this same section, so style coverage stays
 * identical across the collection.
 */

import type { HtmlFieldSection } from "@/data/html-schemas/haveli";

export function styleSection(): HtmlFieldSection {
  return {
    kind: "fields",
    group: "Style",
    fields: [
      {
        type: "color",
        path: "style.gold",
        label: "Gold accent",
        group: "Style",
        default: "",
        target: { selector: ":root", property: "variable", attribute: "--gold" },
      },
      {
        type: "color",
        path: "style.deep",
        label: "Deep accent",
        group: "Style",
        default: "",
        target: { selector: ":root", property: "variable", attribute: "--wine" },
      },
      {
        type: "font",
        path: "style.font",
        label: "Heading font",
        group: "Style",
        default: "",
        placeholder: "Cormorant Garamond",
        target: {
          selector: ".k, .big, .h, .mon, .nm",
          property: "style",
          attribute: "font-family",
          all: true,
        },
      },
      {
        type: "image",
        path: "style.backdrop",
        label: "Backdrop image",
        group: "Style",
        default: "",
        placeholder: "/images/backdrop.webp",
        target: { selector: "#world", property: "background" },
      },
    ],
  };
}
