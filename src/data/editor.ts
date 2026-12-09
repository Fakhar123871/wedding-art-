import { getTemplate } from "@/data/templates";
import type { FontFamily, Texture } from "@/types";

export const designPresetIds = [
  "aurelia",
  "garden-of-eden",
  "noor-and-aman",
  "the-modern-vow",
  "meher",
  "midnight-gilded",
  "blush-sonnet",
  "sage-and-ivory",
  "rose-atelier",
] as const;

export const designPresets = designPresetIds
  .map((id) => getTemplate(id))
  .filter((template): template is NonNullable<typeof template> => Boolean(template))
  .map((template) => ({
    id: template.id,
    name: template.title,
    style: template.style,
    background: template.theme.background,
    ink: template.theme.ink,
    accent: template.theme.accent,
    muted: template.theme.muted,
    texture: template.theme.texture,
    headingFont: template.theme.headingFont,
    bodyFont: template.theme.bodyFont,
    variant: template.theme.variant,
  }));

export type PalettePreset = {
  name: string;
  background: string;
  ink: string;
  accent: string;
  muted: string;
  texture: Texture;
};

export type DesignPreset = (typeof designPresets)[number];
export type TextPreset = (typeof textPresets)[number];

export const palettePresets: PalettePreset[] = designPresets.map((preset) => ({
  name: preset.name,
  background: preset.background,
  ink: preset.ink,
  accent: preset.accent,
  muted: preset.muted,
  texture: preset.texture,
}));

export const textureChoices: { id: Texture; label: string }[] = [
  { id: "grain", label: "Paper grain" },
  { id: "linen", label: "Linen" },
  { id: "jali", label: "Jali" },
  { id: "wash", label: "Watercolour" },
  { id: "none", label: "None" },
];

export const ornamentChoices = [
  { glyph: "❦", label: "Floral heart" },
  { glyph: "✿", label: "Bloom" },
  { glyph: "❁", label: "Petal" },
  { glyph: "❧", label: "Curl" },
  { glyph: "❖", label: "Diamond" },
  { glyph: "✦", label: "Star" },
  { glyph: "✧", label: "Spark" },
  { glyph: "⁂", label: "Asterism" },
  { glyph: "❋", label: "Flower" },
  { glyph: "☙", label: "Fleuron" },
  { glyph: "∞", label: "Infinity" },
  { glyph: "☾", label: "Crescent" },
] as const;

export const sampleArt = [
  { src: "/art/floral-corner.svg", name: "Floral corner", tone: "#F1E6D4" },
  { src: "/art/botanical-branch.svg", name: "Botanical branch", tone: "#E8ECDF" },
  { src: "/art/pampas.svg", name: "Pampas grass", tone: "#F0E7D6" },
  { src: "/art/arch-frame.svg", name: "Gilded arch", tone: "#F5ECDC" },
  { src: "/art/laurel-wreath.svg", name: "Laurel wreath", tone: "#F2EBDD" },
  { src: "/art/watercolor-bloom.svg", name: "Watercolour bloom", tone: "#F9E9E5" },
];

export const shapeChoices = [
  { id: "line", label: "Divider line" },
  { id: "rectangle", label: "Rectangle" },
  { id: "circle", label: "Circle" },
  { id: "arch", label: "Arch" },
] as const;

export const textPresets: { label: string; content: string; font: FontFamily; size: number; role?: string }[] = [
  { label: "Wedding name", content: "Eleanor", font: "cormorant", size: 8.4, role: "bride" },
  { label: "Partner name", content: "James", font: "cormorant", size: 8.4, role: "groom" },
  { label: "Heading", content: "A New Chapter", font: "playfair", size: 5.2 },
  { label: "Body text", content: "Add a line about your celebration.", font: "jost", size: 2.1 },
  { label: "Quote", content: "And so, the adventure begins.", font: "great-vibes", size: 4.2 },
  { label: "Details", content: "Reception to follow", font: "jost", size: 1.9 },
];

export const fontWeights = [
  { value: 300, label: "Light" },
  { value: 400, label: "Regular" },
  { value: 500, label: "Medium" },
  { value: 600, label: "Semibold" },
];
