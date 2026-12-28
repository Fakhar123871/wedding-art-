import { styleSection } from "@/data/html-schemas/style-section";

/**
 * Schema for the Haveli HTML template editor pilot (Phase 3A Step 1).
 *
 * Every field name, default value and structure below is copied verbatim
 * from the template's own data file:
 *   public/templates/haveli/data/invitation.js  (window.INVITATION)
 * Nothing is invented; the engine reads these exact keys in js/invite.js.
 *
 * Field-path semantics:
 *  - Top-level fields: `path` is relative to the invitation root.
 *  - Repeat-item fields: `path` is relative to one item (e.g. one event).
 *  - `when.path` is relative to the same container as the field's own path.
 */

import type { JsonValue } from "@/lib/json-path";

/* ------------------------------------------------------------------ */
/* Field model                                                         */
/* ------------------------------------------------------------------ */

export type HtmlFieldType =
  | "text"
  | "textarea"
  | "date"
  | "time"
  | "toggle"
  | "select"
  | "number"
  | "phone"
  | "image"
  | "color"
  | "font";

export type HtmlFieldOption = {
  readonly value: string;
  readonly label: string;
};

/** Conditional visibility: shown only when the comparison holds. */
export type HtmlFieldWhen = {
  /** Path relative to the field's container object. */
  readonly path: string;
  /** Exact-match condition (at least one of equals/notEquals is required). */
  readonly equals?: JsonValue;
  /** Exact non-match condition (at least one of equals/notEquals is required). */
  readonly notEquals?: JsonValue;
};

/**
 * Live-DOM binding for a field (Phase 3.6). The editor applies the value to
 * matching elements inside the same-origin preview document; a selector that
 * matches nothing is ignored, so the preview never breaks.
 */
export type HtmlFieldTarget = {
  /** CSS selector inside the preview document. */
  readonly selector: string;
  /**
   * What to set (default "text"):
   * - text: element textContent
   * - src: the `src` attribute (images, media)
   * - attribute: any attribute named by `attribute`
   * - style: a CSS property named by `attribute`, with !important
   * - variable: a CSS custom property named by `attribute`
   * - background: a background-image url() from the value
   */
  readonly property?: "text" | "src" | "attribute" | "style" | "variable" | "background";
  /** Attribute / CSS property / custom property name, depending on `property`. */
  readonly attribute?: string;
  /** Update every match instead of the first one. */
  readonly all?: boolean;
};

type HtmlFieldBase = {
  /** Path relative to the field's container object. */
  readonly path: string;
  readonly label: string;
  readonly group: string;
  readonly when?: HtmlFieldWhen;
  /** Optional live-DOM binding (Phase 3.6). */
  readonly target?: HtmlFieldTarget;
  readonly placeholder?: string;
  /** Default value copied from the Haveli data file (or absent when the key is optional). */
  readonly default?: JsonValue;
};

export type HtmlField =
  | (HtmlFieldBase & {
      readonly type: "text" | "textarea" | "date" | "time" | "phone";
      /** Maximum length for text-like inputs. */
      readonly max?: number;
    })
  | (HtmlFieldBase & { readonly type: "toggle" })
  | (HtmlFieldBase & {
      readonly type: "select";
      readonly options: readonly HtmlFieldOption[];
    })
  | (HtmlFieldBase & {
      readonly type: "number";
      readonly min?: number;
      readonly max?: number;
      readonly step?: number;
    })
  /** Image source path/URL, font family name. */
  | (HtmlFieldBase & { readonly type: "image" | "font"; readonly max?: number })
  /** Hex colour value, e.g. "#8E1B3A". */
  | (HtmlFieldBase & { readonly type: "color" });

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

/** A plain group of fields (one per top-level invitation section). */
export type HtmlFieldSection = {
  readonly kind: "fields";
  readonly group: string;
  readonly fields: readonly HtmlField[];
};

/**
 * A repeatable array section (events, contacts, and nested schedules).
 * `path` is relative to the schema root for top-level repeats, or to one
 * parent item for nested repeats (e.g. "schedule" inside an event).
 */
export type HtmlRepeatSection = {
  readonly kind: "repeat";
  readonly group: string;
  readonly path: string;
  /** Section title shown in the editor panel. */
  readonly label: string;
  /** Singular label for one row ("Event", "Contact", "Schedule item"). */
  readonly itemLabel: string;
  readonly itemFields: readonly HtmlField[];
  /** Nested repeatable arrays inside one item (schedule inside an event). */
  readonly itemRepeats?: readonly HtmlRepeatSection[];
  /** The template's original rows, copied verbatim from the data file.
   *  Optional for nested repeats: their original rows live inside the
   *  parent item's own data (e.g. each event's `schedule`). */
  readonly defaultItems?: readonly JsonObject[];
  /** Blank structure used when the customer adds a new row (not template content). */
  readonly newItem: JsonObject;
  readonly minItems?: number;
  readonly maxItems?: number;
};

export type HtmlSchemaSection = HtmlFieldSection | HtmlRepeatSection;

export type HtmlTemplateSchema = {
  readonly sections: readonly HtmlSchemaSection[];
};

/** Structural JSON object type (alias kept local so the schema file has no runtime deps). */
type JsonObject = { [key: string]: JsonValue };

/* ------------------------------------------------------------------ */
/* Option lists (values the engine documents or handles)               */
/* ------------------------------------------------------------------ */

/** data/invitation.js line 8: 'Wedding', 'Engagement', 'Mehndi', 'Walima'... */
const OCCASION_OPTIONS: readonly HtmlFieldOption[] = [
  { value: "Wedding", label: "Wedding" },
  { value: "Engagement", label: "Engagement" },
  { value: "Mehndi", label: "Mehndi" },
  { value: "Walima", label: "Walima" },
];

/** js/invite.js line 56: relation !== 'son' is treated as daughter. */
const RELATION_OPTIONS: readonly HtmlFieldOption[] = [
  { value: "daughter", label: "Daughter" },
  { value: "son", label: "Son" },
];

/* ------------------------------------------------------------------ */
/* Sections — exact copy of public/templates/haveli/data/invitation.js */
/* ------------------------------------------------------------------ */

const occasionSection: HtmlFieldSection = {
  kind: "fields",
  group: "Occasion",
  fields: [
    {
      type: "select",
      path: "occasion",
      label: "Occasion",
      group: "Occasion",
      options: OCCASION_OPTIONS,
      default: "Wedding",
    },
  ],
};

const coupleSection: HtmlFieldSection = {
  kind: "fields",
  group: "Couple",
  fields: [
    { type: "text", path: "couple.groom", label: "Groom (short name)", group: "Couple", default: "Saad", max: 40 },
    { type: "text", path: "couple.bride", label: "Bride (short name)", group: "Couple", default: "Mahnoor", max: 40 },
    { type: "text", path: "couple.groomFull", label: "Groom (full name)", group: "Couple", default: "Saad Imran", max: 60 },
    { type: "text", path: "couple.brideFull", label: "Bride (full name)", group: "Couple", default: "Mahnoor Tariq", max: 60 },
    {
      type: "toggle",
      path: "couple.brideFirst",
      label: "Show the bride's name first",
      group: "Couple",
      default: false,
    },
  ],
};

const hostsSection: HtmlFieldSection = {
  kind: "fields",
  group: "Hosting",
  fields: [
    { type: "text", path: "hosts.line", label: "Hosts line", group: "Hosting", default: "Mr. & Mrs. Tariq Javed", max: 80 },
    {
      type: "select",
      path: "hosts.relation",
      label: "Hosting relation",
      group: "Hosting",
      options: RELATION_OPTIONS,
      default: "daughter",
    },
  ],
};

const familiesSection: HtmlFieldSection = {
  kind: "fields",
  group: "Family",
  fields: [
    { type: "text", path: "families.groom.parents", label: "Groom's parents", group: "Family", default: "Mr. & Mrs. Imran Sheikh", max: 80 },
    { type: "text", path: "families.groom.city", label: "Groom's family city", group: "Family", default: "Lahore", max: 60 },
    { type: "text", path: "families.bride.parents", label: "Bride's parents", group: "Family", default: "Mr. & Mrs. Tariq Javed", max: 80 },
    { type: "text", path: "families.bride.city", label: "Bride's family city", group: "Family", default: "Lahore", max: 60 },
  ],
};

const messageSection: HtmlFieldSection = {
  kind: "fields",
  group: "Words",
  fields: [
    {
      type: "textarea",
      path: "message",
      label: "Invitation message",
      group: "Words",
      default:
        "In the courtyard where our families have always gathered, we invite you to celebrate our wedding with us.",
      max: 400,
    },
    { type: "toggle", path: "bismillah", label: "Show Bismillah on the hosts page", group: "Words", default: true },
  ],
};

const mainDateSection: HtmlFieldSection = {
  kind: "fields",
  group: "Date",
  fields: [
    { type: "date", path: "mainDate", label: "Main wedding date", group: "Date", default: "2027-03-13" },
  ],
};

const eventsSection: HtmlRepeatSection = {
  kind: "repeat",
  group: "Events",
  path: "events",
  label: "Events",
  itemLabel: "Event",
  minItems: 1,
  itemFields: [
    { type: "text", path: "kind", label: "Event name", group: "Events", max: 40 },
    { type: "date", path: "date", label: "Date", group: "Events" },
    { type: "text", path: "venue", label: "Venue", group: "Events", max: 80 },
    { type: "text", path: "address", label: "Address", group: "Events", max: 120 },
    { type: "text", path: "map", label: "Google Maps link", group: "Events", max: 500, placeholder: "https://maps.google.com/..." },
    { type: "toggle", path: "mapEnabled", label: "Show location button", group: "Events", default: true },
    { type: "toggle", path: "showMapEmbed", label: "Show embedded map", group: "Events", default: false },
    { type: "text", path: "dress", label: "Dress code", group: "Events", max: 80 },
    {
      type: "toggle",
      path: "reveal",
      label: "Hide the date behind “tap to reveal”",
      group: "Events",
    },
  ],
  itemRepeats: [
    {
      kind: "repeat",
      group: "Schedule",
      path: "schedule",
      label: "Schedule",
      itemLabel: "Schedule item",
      itemFields: [
        { type: "time", path: "time", label: "Time", group: "Schedule" },
        { type: "text", path: "label", label: "What happens", group: "Schedule", max: 60 },
      ],
      // Empty row template for newly added schedule entries (structural, not template content).
      newItem: { time: "", label: "" },
      minItems: 0,
    },
  ],
  defaultItems: [
    {
      kind: "Mehndi",
      date: "2027-03-12",
      venue: "Javed Haveli",
      address: "Gali Surjan Singh, Walled City, Lahore",
      dress: "Yellow, orange and green",
      schedule: [
        { time: "19:00", label: "Arrival" },
        { time: "20:30", label: "Dholki and dances" },
        { time: "22:00", label: "Dinner" },
      ],
    },
    {
      kind: "Baraat",
      date: "2027-03-13",
      venue: "Pearl Continental",
      address: "Shahrah-e-Quaid-e-Azam, Lahore",
      reveal: true,
      schedule: [
        { time: "19:30", label: "Arrival of the Baraat" },
        { time: "20:00", label: "Nikkah" },
        { time: "21:00", label: "Dinner" },
        { time: "22:30", label: "Rukhsati" },
      ],
    },
    {
      kind: "Walima",
      date: "2027-03-15",
      venue: "Nishat Hotel",
      address: "Main Gulberg, Lahore",
      schedule: [
        { time: "20:00", label: "Arrival" },
        { time: "21:30", label: "Dinner" },
      ],
    },
  ],
  // Blank structure for a newly added event (structural, not template content).
  newItem: { kind: "", date: "", venue: "", address: "", map: "", mapEnabled: true, showMapEmbed: false, schedule: [] },
};

const contactsSection: HtmlRepeatSection = {
  kind: "repeat",
  group: "Contacts",
  path: "contacts",
  label: "Contacts",
  itemLabel: "Contact",
  minItems: 0,
  itemFields: [
    { type: "text", path: "name", label: "Name", group: "Contacts", max: 60 },
    { type: "phone", path: "phone", label: "Phone", group: "Contacts", max: 30 },
    { type: "phone", path: "whatsapp", label: "WhatsApp number", group: "Contacts", max: 30 },
  ],
  defaultItems: [
    { name: "Imran Sheikh", phone: "0300 5550178", whatsapp: "923005550178" },
    { name: "Tariq Javed", phone: "0322 5550231", whatsapp: "923225550231" },
  ],
  newItem: { name: "", phone: "", whatsapp: "" },
};

const duaSection: HtmlFieldSection = {
  kind: "fields",
  group: "Words",
  fields: [
    {
      type: "textarea",
      path: "dua",
      label: "Closing dua",
      group: "Words",
      default:
        "May Allah bless this union, place love and mercy between them, and keep them together in goodness. Ameen.",
      max: 400,
    },
  ],
};

const audioSection: HtmlFieldSection = {
  kind: "fields",
  group: "Music",
  fields: [
    {
      type: "text",
      path: "audio.song",
      label: "Song file",
      group: "Music",
      default: "/audio/golden-hour.wav",
      placeholder: "/audio/track.wav",
      max: 200,
    },
    { type: "number", path: "audio.songStart", label: "Song start (seconds)", group: "Music", default: 0, min: 0, max: 600, step: 1 },
    { type: "number", path: "audio.songVolume", label: "Song volume (0–1)", group: "Music", default: 0.55, min: 0, max: 1, step: 0.05 },
    { type: "text", path: "audio.voice", label: "Voice message file", group: "Music", default: "", placeholder: "/audio/voice.wav", max: 200 },
    {
      type: "text",
      path: "audio.voiceFrom",
      label: "Voice message from",
      group: "Music",
      default: "Ammi and Abbu",
      max: 60,
      when: { path: "audio.voice", notEquals: "" },
    },
    {
      type: "toggle",
      path: "audio.voiceAutoPlay",
      label: "Play voice message automatically",
      group: "Music",
      default: false,
      when: { path: "audio.voice", notEquals: "" },
    },
  ],
};

const rsvpSection: HtmlFieldSection = {
  kind: "fields",
  group: "Replies",
  fields: [
    { type: "toggle", path: "rsvp.enabled", label: "Enable RSVP form", group: "Replies", default: true },
    { type: "phone", path: "rsvp.whatsapp", label: "RSVP WhatsApp number", group: "Replies", default: "923005550123", max: 30, when: { path: "rsvp.enabled", equals: true } },
    { type: "text", path: "rsvp.endpoint", label: "RSVP endpoint (optional)", group: "Replies", default: "", placeholder: "https://…", max: 300, when: { path: "rsvp.enabled", equals: true } },
  ],
};

const wishesSection: HtmlFieldSection = {
  kind: "fields",
  group: "Replies",
  fields: [
    { type: "toggle", path: "wishes.enabled", label: "Enable wishes wall", group: "Replies", default: true },
    { type: "phone", path: "wishes.whatsapp", label: "Wishes WhatsApp number", group: "Replies", default: "923005550123", max: 30, when: { path: "wishes.enabled", equals: true } },
    { type: "text", path: "wishes.endpoint", label: "Wishes endpoint (optional)", group: "Replies", default: "", placeholder: "https://…", max: 300, when: { path: "wishes.enabled", equals: true } },
  ],
};

const sectionArtSection: HtmlFieldSection = {
  kind: "fields",
  group: "Section art",
  fields: [
    { type: "image", path: "art.names", label: "Couple page", group: "Section art", default: "/templates/haveli/art/em-names.svg", target: { selector: ".em-names img", property: "src" } },
    { type: "image", path: "art.message", label: "Message page", group: "Section art", default: "/templates/haveli/art/em-message.svg", target: { selector: ".em-message img", property: "src" } },
    { type: "image", path: "art.mehndi", label: "Mehndi page", group: "Section art", default: "/templates/haveli/art/em-mehndi.svg", target: { selector: ".em-mehndi img", property: "src" } },
    { type: "image", path: "art.baraat", label: "Baraat page", group: "Section art", default: "/templates/haveli/art/em-baraat.svg", target: { selector: ".em-baraat img", property: "src" } },
    { type: "image", path: "art.walima", label: "Walima page", group: "Section art", default: "/templates/haveli/art/em-walima.svg", target: { selector: ".em-walima img", property: "src" } },
    { type: "image", path: "art.event", label: "Other function page", group: "Section art", default: "/templates/haveli/art/em-event.svg", target: { selector: ".em-event img", property: "src" } },
    { type: "image", path: "art.calendar", label: "Save the date page", group: "Section art", default: "/templates/haveli/art/em-calendar.svg", target: { selector: ".em-calendar img", property: "src" } },
    { type: "image", path: "art.countdown", label: "Countdown page", group: "Section art", default: "/templates/haveli/art/em-countdown.svg", target: { selector: ".em-countdown img", property: "src" } },
    { type: "image", path: "art.contacts", label: "Assistance page", group: "Section art", default: "/templates/haveli/art/em-contacts.svg", target: { selector: ".em-contacts img", property: "src" } },
    { type: "image", path: "art.wishes", label: "Wishes page", group: "Section art", default: "/templates/haveli/art/em-wishes.svg", target: { selector: ".em-wishes img", property: "src" } },
    { type: "image", path: "art.dua", label: "Closing dua page", group: "Section art", default: "/templates/haveli/art/em-dua.svg", target: { selector: ".em-dua img", property: "src" } },
  ],
};

/* ------------------------------------------------------------------ */
/* Schema — 13 top-level sections in data-file order                   */
/* ------------------------------------------------------------------ */

export const haveliSchema: HtmlTemplateSchema = {
  sections: [
    occasionSection, // 1. occasion
    coupleSection, //   2. couple
    hostsSection, //    3. hosts
    familiesSection, // 4. families
    messageSection, //  5. message + 6. bismillah
    mainDateSection, // 7. mainDate
    eventsSection, //   8. events (+ nested schedule repeat)
    contactsSection, // 9. contacts
    duaSection, //     10. dua
    audioSection, //   11. audio
    rsvpSection, //    12. rsvp
    wishesSection, //  13. wishes
    sectionArtSection, // 14. per-section emblems (image fields)
    styleSection(), // 15. style (DOM-bridge targets, shared with common-v1)
  ],
};
