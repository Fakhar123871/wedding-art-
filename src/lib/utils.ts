import type {
  CanvasElement,
  CanvasState,
  FontFamily,
  Template,
} from "@/types";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export const fontStacks: Record<FontFamily, string> = {
  cormorant: "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
  playfair: "'Playfair Display', Georgia, serif",
  italiana: "'Italiana', Georgia, serif",
  cinzel: "'Cinzel', Georgia, serif",
  jost: "'Jost', 'Helvetica Neue', Arial, sans-serif",
  "great-vibes": "'Great Vibes', 'Snell Roundhand', cursive",
};

export const fontOptions: { id: FontFamily; label: string }[] = [
  { id: "cormorant", label: "Cormorant Garamond" },
  { id: "playfair", label: "Playfair Display" },
  { id: "italiana", label: "Italiana" },
  { id: "cinzel", label: "Cinzel" },
  { id: "jost", label: "Jost" },
  { id: "great-vibes", label: "Great Vibes" },
];

export const formatCurrency = (value: number, decimals = 0) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

export const formatDate = (value: string, options?: Intl.DateTimeFormatOptions) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", options ?? { month: "short", day: "numeric", year: "numeric" }).format(date);
};

export const formatLongDate = (value: string) =>
  formatDate(value, { weekday: "long", month: "long", day: "numeric", year: "numeric" });

export const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const uid = (prefix = "id") => {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${random}`;
};

const baseText = (
  role: string,
  content: string,
  template: Template,
  overrides: Partial<CanvasElement>,
): CanvasElement => ({
  id: `el-${role}`,
  type: "text",
  role,
  content,
  x: 50,
  y: 30,
  width: 80,
  rotation: 0,
  opacity: 1,
  z: 10,
  fontSize: 3,
  fontFamily: template.theme.bodyFont,
  fontWeight: 400,
  fontStyle: "normal",
  letterSpacing: 0,
  lineHeight: 1.35,
  color: template.theme.ink,
  textAlign: "center",
  ...overrides,
});

const isCoupleCategory = (category: string) =>
  ["Wedding", "Nikkah", "Mehndi", "Dholki", "Baraat", "Walima", "Engagement", "Anniversary"].includes(
    category,
  );

export function buildDefaultCanvas(template: Template): CanvasState {
  const { content, theme } = template;
  const editorial = theme.variant === "editorial";
  const couple = isCoupleCategory(template.category);
  const x = editorial ? 14 : 50;
  const align = editorial ? "left" : "center";
  const width = editorial ? 72 : 78;
  const accent = theme.accent;

  const elements: CanvasElement[] = [
    baseText("eyebrow", content.eyebrow.toUpperCase(), template, {
      x,
      y: 11,
      width: editorial ? 60 : 72,
      fontSize: 1.85,
      letterSpacing: 0.32,
      color: theme.muted,
      textAlign: align,
      z: 20,
    }),
  ];

  if (couple) {
    elements.push(
      baseText("bride", content.bride, template, {
        x,
        y: 23,
        width: editorial ? 70 : 82,
        fontFamily: theme.headingFont,
        fontSize: editorial ? 10.4 : 8.9,
        lineHeight: 1,
        letterSpacing: editorial ? 0.01 : 0.02,
        color: theme.ink,
        textAlign: align,
        z: 22,
      }),
      baseText("ampersand", "&", template, {
        x: editorial ? x + 6 : 50,
        y: 31.5,
        width: 20,
        fontFamily: "great-vibes",
        fontSize: 5.2,
        color: accent,
        textAlign: align,
        z: 21,
      }),
      baseText("groom", content.groom, template, {
        x,
        y: 40,
        width: editorial ? 70 : 82,
        fontFamily: theme.headingFont,
        fontSize: editorial ? 10.4 : 8.9,
        lineHeight: 1,
        letterSpacing: editorial ? 0.01 : 0.02,
        color: theme.ink,
        textAlign: align,
        z: 22,
      }),
    );
  } else {
    const main = `${content.bride} ${content.groom}`.replace(/\s+/g, " ").trim();
    elements.push(
      baseText("bride", main, template, {
        x,
        y: 24,
        width: editorial ? 78 : 84,
        fontFamily: theme.headingFont,
        fontSize: editorial ? 10.2 : 8.6,
        lineHeight: 1.02,
        color: theme.ink,
        textAlign: align,
        z: 22,
      }),
    );
  }

  elements.push(
    baseText("eventTitle", content.eventTitle.toUpperCase(), template, {
      x,
      y: couple ? 49 : 39,
      width,
      fontFamily: theme.bodyFont,
      fontSize: 1.9,
      letterSpacing: 0.3,
      color: accent,
      textAlign: align,
      z: 20,
    }),
    {
      id: "el-divider",
      type: "shape",
      role: "divider",
      shape: "line",
      x: editorial ? x + 11 : 50,
      y: couple ? 53.5 : 44.5,
      width: 22,
      rotation: 0,
      opacity: 1,
      z: 18,
      fontSize: 1,
      fontFamily: theme.bodyFont,
      fontWeight: 400,
      fontStyle: "normal",
      letterSpacing: 0,
      lineHeight: 1,
      color: theme.line,
      textAlign: align,
    },
    baseText("date", content.date, template, {
      x,
      y: couple ? 58.4 : 50.5,
      width: editorial ? 64 : 74,
      fontFamily: theme.bodyFont,
      fontSize: 2.15,
      color: theme.ink,
      textAlign: align,
      z: 20,
    }),
    baseText("time", content.time, template, {
      x,
      y: couple ? 63.4 : 55.5,
      width: editorial ? 64 : 74,
      fontSize: 1.85,
      color: theme.muted,
      textAlign: align,
      z: 20,
    }),
    baseText("venue", content.venue, template, {
      x,
      y: couple ? 71 : 64.5,
      width: editorial ? 70 : 80,
      fontFamily: theme.headingFont,
      fontSize: editorial ? 4.3 : 3.5,
      letterSpacing: 0.04,
      color: theme.ink,
      textAlign: align,
      z: 20,
    }),
    baseText("address", content.address, template, {
      x,
      y: couple ? 76 : 70,
      width: editorial ? 64 : 74,
      fontSize: 1.8,
      color: theme.muted,
      textAlign: align,
      z: 20,
    }),
    baseText("message", content.message, template, {
      x,
      y: couple ? 83.5 : 79,
      width: 66,
      fontSize: 1.8,
      fontStyle: "italic",
      lineHeight: 1.5,
      color: theme.muted,
      textAlign: "center",
      z: 20,
    }),
    baseText("family", content.family.toUpperCase(), template, {
      x,
      y: 91.5,
      width: 76,
      fontSize: 1.55,
      letterSpacing: 0.22,
      color: theme.muted,
      textAlign: "center",
      z: 20,
    }),
  );

  return {
    background: theme.background,
    ink: theme.ink,
    accent: theme.accent,
    muted: theme.muted,
    texture: theme.texture,
    variant: theme.variant,
    elements,
  };
}

export const elementsByRole = (canvas: CanvasState) =>
  Object.fromEntries(canvas.elements.filter((el) => el.role).map((el) => [el.role, el]));

export const findTextElement = (canvas: CanvasState, role: string) =>
  canvas.elements.find((el) => el.role === role);

export function buildInvitationHTML(template: Template, recipient = "Guest") {
  const c = template.content;
  const t = template.theme;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${c.bride} &amp; ${c.groom} — ${c.eventTitle}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400&family=Jost:wght@300;400;500&family=Great+Vibes&family=Cinzel:wght@400;500&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #0d1813; padding: 32px 16px; font-family: 'Jost', sans-serif; }
  .invitation { width: min(560px, 100%); aspect-ratio: 3 / 4; position: relative; overflow: hidden; background: ${t.background}; color: ${t.ink}; padding: 8%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
  .invitation::before { content: ""; position: absolute; inset: 22px; border: 1px solid ${t.line}; }
  .corner { position: absolute; width: 26%; opacity: .8; }
  .corner.tl { top: 10px; left: 10px; }
  .corner.br { bottom: 10px; right: 10px; transform: rotate(180deg); }
  .eyebrow { font-size: 10px; letter-spacing: .32em; text-transform: uppercase; color: ${t.muted}; margin-bottom: 26px; }
  .names { font-family: 'Cormorant Garamond', Georgia, serif; font-size: clamp(42px, 12vw, 72px); line-height: .94; margin: 0; font-weight: 400; }
  .amp { font-family: 'Great Vibes', cursive; color: ${t.accent}; font-size: clamp(26px, 7vw, 40px); margin: 4px 0; }
  .event { margin-top: 26px; font-size: 10px; letter-spacing: .3em; text-transform: uppercase; color: ${t.accent}; }
  .rule { width: 90px; height: 1px; background: ${t.line}; margin: 20px auto; }
  .date { font-size: 14px; letter-spacing: .04em; }
  .time, .address, .message, .family { color: ${t.muted}; font-size: 12px; margin-top: 8px; }
  .venue { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 24px; margin-top: 24px; }
  .message { font-style: italic; max-width: 330px; margin: 20px auto 0; line-height: 1.6; }
  .family { margin-top: 22px; font-size: 9px; letter-spacing: .22em; text-transform: uppercase; }
  .foot { position: absolute; bottom: 28px; font-size: 8px; letter-spacing: .18em; text-transform: uppercase; color: ${t.muted}; opacity: .75; }
  .recipient { margin-top: 16px; font-size: 11px; letter-spacing: .12em; color: ${t.accent}; }
</style>
</head>
<body>
  <div class="invitation">
    <img class="corner tl" src="https://invitationarts.example/art/floral-corner.svg" alt="" />
    <div class="eyebrow">${c.eyebrow}</div>
    <h1 class="names">${c.bride}</h1>
    <div class="amp">&amp;</div>
    <h1 class="names">${c.groom}</h1>
    <div class="event">${c.eventTitle}</div>
    <div class="rule"></div>
    <div class="date">${c.date}</div>
    <div class="time">${c.time}</div>
    <div class="venue">${c.venue}</div>
    <div class="address">${c.address}</div>
    <div class="message">“${c.message}”</div>
    <div class="family">${c.family}</div>
    <div class="recipient">Prepared for ${recipient}</div>
    <div class="foot">InvitationArts · Fine Digital Invitations</div>
  </div>
</body>
</html>`;
}

export function downloadInvitation(template: Template, recipient = "Guest") {
  const html = buildInvitationHTML(template, recipient);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${slugify(`${template.title} invitation`)}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function copyToClipboard(text: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    return navigator.clipboard.writeText(text);
  }
  return Promise.reject(new Error("Clipboard unavailable"));
}

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const readableDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
};
