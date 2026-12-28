/**
 * Shared editing schema for the common-v1 HTML engine family.
 *
 * The section structure mirrors the verified Haveli schema
 * (src/data/html-schemas/haveli.ts). Every default is read from the
 * template's own data snapshot in ./defaults, generated from
 * public/templates/<id>/data/invitation.js by
 * scripts/sync-html-template-defaults.mjs. Nothing is invented:
 * sections are included only when the template's data has them, and
 * template-specific keys (occasion, hosts, wishes, verse, contact vs
 * contacts, event time, nested schedule) follow the data.
 */

import type {
  HtmlField,
  HtmlFieldOption,
  HtmlRepeatSection,
  HtmlSchemaSection,
  HtmlTemplateSchema,
} from "@/data/html-schemas/haveli";
import type { JsonValue } from "@/lib/json-path";
import { styleSection } from "@/data/html-schemas/style-section";

/** Structural JSON object type for template data snapshots. */
export type JsonObject = { [key: string]: JsonValue };

const OCCASION_OPTIONS: readonly HtmlFieldOption[] = [
  { value: "Wedding", label: "Wedding" },
  { value: "Engagement", label: "Engagement" },
  { value: "Mehndi", label: "Mehndi" },
  { value: "Walima", label: "Walima" },
];

/** The engine treats any relation other than "son" as daughter. */
const RELATION_OPTIONS: readonly HtmlFieldOption[] = [
  { value: "daughter", label: "Daughter" },
  { value: "son", label: "Son" },
];

const get = (data: JsonObject, path: string): JsonValue | undefined =>
  path.split(".").reduce<JsonValue | undefined>((value, key) => {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return (value as JsonObject)[key];
    }
    return undefined;
  }, data);

const has = (data: JsonObject, path: string) => get(data, path) !== undefined;

const str = (data: JsonObject, path: string, fallback = "") => {
  const value = get(data, path);
  return typeof value === "string" ? value : fallback;
};

const bool = (data: JsonObject, path: string) => get(data, path) === true;

const num = (data: JsonObject, path: string, fallback = 0) => {
  const value = get(data, path);
  return typeof value === "number" ? value : fallback;
};

const rows = (data: JsonObject, path: string): JsonObject[] => {
  const value = get(data, path);
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is JsonObject => !!item && typeof item === "object" && !Array.isArray(item),
  );
};

const text = (path: string, label: string, group: string, value: string, max: number): HtmlField => ({
  type: "text",
  path,
  label,
  group,
  default: value,
  max,
});

/** Build one template's schema from its own data snapshot. */
export function buildCommonV1Schema(data: JsonObject): HtmlTemplateSchema {
  const sections: HtmlSchemaSection[] = [];

  if (has(data, "occasion")) {
    sections.push({
      kind: "fields",
      group: "Occasion",
      fields: [
        {
          type: "select",
          path: "occasion",
          label: "Occasion",
          group: "Occasion",
          options: OCCASION_OPTIONS,
          default: str(data, "occasion", "Wedding"),
        },
      ],
    });
  }

  sections.push({
    kind: "fields",
    group: "Couple",
    fields: [
      text("couple.groom", "Groom (short name)", "Couple", str(data, "couple.groom"), 40),
      text("couple.bride", "Bride (short name)", "Couple", str(data, "couple.bride"), 40),
      text("couple.groomFull", "Groom (full name)", "Couple", str(data, "couple.groomFull"), 60),
      text("couple.brideFull", "Bride (full name)", "Couple", str(data, "couple.brideFull"), 60),
      {
        type: "toggle",
        path: "couple.brideFirst",
        label: "Show the bride's name first",
        group: "Couple",
        default: bool(data, "couple.brideFirst"),
      },
    ],
  });

  if (has(data, "hosts")) {
    sections.push({
      kind: "fields",
      group: "Hosting",
      fields: [
        text("hosts.line", "Hosts line", "Hosting", str(data, "hosts.line"), 80),
        {
          type: "select",
          path: "hosts.relation",
          label: "Hosting relation",
          group: "Hosting",
          options: RELATION_OPTIONS,
          default: str(data, "hosts.relation", "daughter"),
        },
      ],
    });
  }

  sections.push({
    kind: "fields",
    group: "Family",
    fields: [
      text("families.groom.parents", "Groom's parents", "Family", str(data, "families.groom.parents"), 80),
      text("families.groom.city", "Groom's family city", "Family", str(data, "families.groom.city"), 60),
      text("families.bride.parents", "Bride's parents", "Family", str(data, "families.bride.parents"), 80),
      text("families.bride.city", "Bride's family city", "Family", str(data, "families.bride.city"), 60),
    ],
  });

  sections.push({
    kind: "fields",
    group: "Words",
    fields: [
      {
        type: "textarea",
        path: "message",
        label: "Invitation message",
        group: "Words",
        default: str(data, "message"),
        max: 400,
      },
      {
        type: "toggle",
        path: "bismillah",
        label: "Show Bismillah on the hosts page",
        group: "Words",
        default: bool(data, "bismillah"),
      },
    ],
  });

  sections.push({
    kind: "fields",
    group: "Date",
    fields: [
      { type: "date", path: "mainDate", label: "Main wedding date", group: "Date", default: str(data, "mainDate") },
    ],
  });

  const events = rows(data, "events");
  const hasSchedule = events.some((event) => Array.isArray(event.schedule));
  const hasEventTime = events.some((event) => typeof event.time === "string");
  const scheduleRepeat: HtmlRepeatSection = {
    kind: "repeat",
    group: "Schedule",
    path: "schedule",
    label: "Schedule",
    itemLabel: "Schedule item",
    itemFields: [
      { type: "time", path: "time", label: "Time", group: "Schedule" },
      { type: "text", path: "label", label: "What happens", group: "Schedule", max: 60 },
    ],
    newItem: { time: "", label: "" },
    minItems: 0,
  };
  const newEvent: JsonObject = { kind: "", date: "", venue: "", address: "", map: "", mapEnabled: true, showMapEmbed: false, dress: "" };
  if (hasEventTime) newEvent.time = "";
  if (hasSchedule) newEvent.schedule = [];
  sections.push({
    kind: "repeat",
    group: "Events",
    path: "events",
    label: "Events",
    itemLabel: "Event",
    minItems: 1,
    itemFields: [
      { type: "text", path: "kind", label: "Event name", group: "Events", max: 40 },
      { type: "date", path: "date", label: "Date", group: "Events" },
      ...(hasEventTime ? [{ type: "time" as const, path: "time", label: "Time", group: "Events" }] : []),
      { type: "text", path: "venue", label: "Venue", group: "Events", max: 80 },
      { type: "text", path: "address", label: "Address", group: "Events", max: 120 },
      { type: "text", path: "map", label: "Google Maps link", group: "Events", max: 500, placeholder: "https://maps.google.com/..." },
      { type: "toggle", path: "mapEnabled", label: "Show location button", group: "Events", default: true },
      { type: "toggle", path: "showMapEmbed", label: "Show embedded map", group: "Events", default: false },
      { type: "text", path: "dress", label: "Dress code", group: "Events", max: 80 },
      { type: "toggle", path: "reveal", label: "Hide the date behind “tap to reveal”", group: "Events" },
    ],
    ...(hasSchedule ? { itemRepeats: [scheduleRepeat] } : {}),
    defaultItems: events,
    newItem: newEvent,
  });

  if (Array.isArray(get(data, "contacts"))) {
    sections.push({
      kind: "repeat",
      group: "Contacts",
      path: "contacts",
      label: "Contacts",
      itemLabel: "Contact",
      minItems: 0,
      itemFields: [
        { type: "text", path: "name", label: "Name", group: "Contacts", max: 60, target: { selector: ".ctc > div:nth-child({index}) .big" } },
        { type: "phone", path: "phone", label: "Phone", group: "Contacts", max: 30, target: { selector: ".ctc > div:nth-child({index}) .sm" } },
        { type: "phone", path: "whatsapp", label: "WhatsApp number", group: "Contacts", max: 30 },
      ],
      defaultItems: rows(data, "contacts"),
      newItem: { name: "", phone: "", whatsapp: "" },
    });
  } else if (has(data, "contact")) {
    sections.push({
      kind: "fields",
      group: "Contacts",
      fields: [
        text("contact.name", "Name", "Contacts", str(data, "contact.name"), 60),
        { type: "phone", path: "contact.phone", label: "Phone", group: "Contacts", default: str(data, "contact.phone"), max: 30 },
      ],
    });
  }

  if (has(data, "verse")) {
    sections.push({
      kind: "fields",
      group: "Verse",
      fields: [
        { type: "textarea", path: "verse.arabic", label: "Verse (Arabic)", group: "Verse", default: str(data, "verse.arabic"), max: 400 },
        { type: "textarea", path: "verse.translation", label: "Translation", group: "Verse", default: str(data, "verse.translation"), max: 600 },
        text("verse.source", "Source", "Verse", str(data, "verse.source"), 120),
      ],
    });
  }

  sections.push({
    kind: "fields",
    group: "Words",
    fields: [
      { type: "textarea", path: "dua", label: "Closing dua", group: "Words", default: str(data, "dua"), max: 400 },
    ],
  });

  sections.push({
    kind: "fields",
    group: "Music",
    fields: [
      text("audio.song", "Song file", "Music", str(data, "audio.song"), 200),
      { type: "number", path: "audio.songStart", label: "Song start (seconds)", group: "Music", default: num(data, "audio.songStart"), min: 0, max: 600, step: 1 },
      { type: "number", path: "audio.songVolume", label: "Song volume (0–1)", group: "Music", default: num(data, "audio.songVolume", 0.55), min: 0, max: 1, step: 0.05 },
      text("audio.voice", "Voice message file", "Music", str(data, "audio.voice"), 200),
      { type: "text", path: "audio.voiceFrom", label: "Voice message from", group: "Music", default: str(data, "audio.voiceFrom"), max: 60, when: { path: "audio.voice", notEquals: "" } },
      { type: "toggle", path: "audio.voiceAutoPlay", label: "Play voice message automatically", group: "Music", default: bool(data, "audio.voiceAutoPlay"), when: { path: "audio.voice", notEquals: "" } },
    ],
  });

  sections.push({
    kind: "fields",
    group: "Replies",
    fields: [
      { type: "toggle", path: "rsvp.enabled", label: "Enable RSVP form", group: "Replies", default: bool(data, "rsvp.enabled") },
      { type: "phone", path: "rsvp.whatsapp", label: "RSVP WhatsApp number", group: "Replies", default: str(data, "rsvp.whatsapp"), max: 30, when: { path: "rsvp.enabled", equals: true } },
      { type: "text", path: "rsvp.endpoint", label: "RSVP endpoint (optional)", group: "Replies", default: str(data, "rsvp.endpoint"), placeholder: "https://…", max: 300, when: { path: "rsvp.enabled", equals: true } },
    ],
  });

  if (has(data, "wishes")) {
    sections.push({
      kind: "fields",
      group: "Replies",
      fields: [
        { type: "toggle", path: "wishes.enabled", label: "Enable wishes wall", group: "Replies", default: bool(data, "wishes.enabled") },
        { type: "phone", path: "wishes.whatsapp", label: "Wishes WhatsApp number", group: "Replies", default: str(data, "wishes.whatsapp"), max: 30, when: { path: "wishes.enabled", equals: true } },
        { type: "text", path: "wishes.endpoint", label: "Wishes endpoint (optional)", group: "Replies", default: str(data, "wishes.endpoint"), placeholder: "https://…", max: 300, when: { path: "wishes.enabled", equals: true } },
      ],
    });
  }

  // Template-specific styling the data file cannot express: these fields
  // write straight into the live preview DOM through the schema targets.
  sections.push(styleSection());

  return { sections };
}
