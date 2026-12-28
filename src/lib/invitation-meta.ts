/**
 * Server-side helpers for invitation link metadata (WhatsApp / Open Graph).
 *
 * Pure functions over schema-shaped invitation data — no template knowledge
 * beyond the common `couple` / `events` / `mainDate` shapes shared by every
 * HTML editor template.
 */

const DEFAULT_SITE_URL = "http://localhost:3000";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Absolute site origin from NEXT_PUBLIC_SITE_URL (no trailing slash). */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, "");
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function pickName(...values: unknown[]): string {
  for (const value of values) {
    const name = str(value);
    if (name) return name;
  }
  return "";
}

/**
 * Couple names for titles/og:title, e.g. "Ayesha & Ahmad".
 * Respects the "bride's name first" toggle; falls back across the common
 * field shapes and finally to full names.
 */
export function invitationNames(data: Record<string, unknown>): string {
  const couple = asRecord(data.couple);
  const groom = pickName(couple?.groom, couple?.groomName, couple?.groomFull);
  const bride = pickName(couple?.bride, couple?.brideName, couple?.brideFull);
  if (groom && bride) {
    return couple?.brideFirst === true ? `${bride} & ${groom}` : `${groom} & ${bride}`;
  }
  return groom || bride || "";
}

/** "Mehndi, Baraat & Walima" — Oxford-comma list, max three shown as-is. */
function joinKinds(kinds: string[]): string {
  if (kinds.length === 0) return "";
  if (kinds.length === 1) return kinds[0];
  if (kinds.length === 2) return `${kinds[0]} & ${kinds[1]}`;
  return `${kinds.slice(0, -1).join(", ")} & ${kinds[kinds.length - 1]}`;
}

/** Parse "YYYY-MM-DD" (or ISO prefix) into a local Date; null when invalid. */
function parseDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!year || month < 1 || month > 12 || day < 1 || day > 31) return null;
  return new Date(year, month - 1, day);
}

function formatFull(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function formatShort(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/**
 * Events line for og:description, e.g. "Mehndi, Baraat & Walima · 4 January – 25 February 2027".
 * Falls back to the main wedding date when events have no dates, and to an
 * empty string when there is nothing to describe.
 */
export function invitationEvents(data: Record<string, unknown>): string {
  const kinds: string[] = [];
  const timestamps: number[] = [];

  for (const raw of asArray(data.events)) {
    const event = asRecord(raw);
    if (!event) continue;
    const kind = str(event.kind);
    if (kind) kinds.push(kind);
    const date = parseDate(str(event.date));
    if (date) timestamps.push(date.getTime());
  }

  const kindsLine = joinKinds(kinds);

  const unique = [...new Set(timestamps)].sort((a, b) => a - b);
  let dateLine = "";
  if (unique.length === 1) {
    dateLine = formatFull(new Date(unique[0]));
  } else if (unique.length > 1) {
    const first = new Date(unique[0]);
    const last = new Date(unique[unique.length - 1]);
    dateLine =
      first.getFullYear() === last.getFullYear()
        ? `${formatShort(first)} – ${formatShort(last)} ${last.getFullYear()}`
        : `${formatFull(first)} – ${formatFull(last)}`;
  } else {
    const main = parseDate(str(data.mainDate));
    if (main) dateLine = formatFull(main);
  }

  if (kindsLine && dateLine) return `${kindsLine} · ${dateLine}`;
  return kindsLine || dateLine;
}
