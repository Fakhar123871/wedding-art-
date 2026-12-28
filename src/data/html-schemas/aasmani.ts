import { styleSection } from "@/data/html-schemas/style-section";
import type { HtmlField, HtmlRepeatSection, HtmlTemplateSchema } from "@/data/html-schemas/haveli";

const OCCASION_OPTIONS = [
  { value: "Wedding", label: "Wedding" },
  { value: "Engagement", label: "Engagement" },
  { value: "Nikkah", label: "Nikkah" },
  { value: "Walima", label: "Walima" },
] as const;

const RELATION_OPTIONS = [
  { value: "daughter", label: "Daughter" },
  { value: "son", label: "Son" },
] as const;

const text = (path: string, label: string, group: string, def: string, max: number, target?: HtmlField["target"]): HtmlField => ({
  type: "text", path, label, group, default: def, max, ...(target ? { target } : {}),
});

export const aasmaniSchema: HtmlTemplateSchema = {
  sections: [
    {
      kind: "fields",
      group: "Occasion",
      fields: [
        { type: "select", path: "occasion", label: "Occasion", group: "Occasion", options: OCCASION_OPTIONS, default: "Wedding" },
      ],
    },
    {
      kind: "fields",
      group: "Couple",
      fields: [
        text("couple.groom", "Groom first name", "Couple", "Arham", 40, { selector: '[data-ia-field="couple.groom"]', all: true }),
        text("couple.groomLast", "Groom last name", "Couple", "Mehmood", 40, { selector: '[data-ia-field="couple.groomLast"]', all: true }),
        text("couple.bride", "Bride first name", "Couple", "Zoya", 40, { selector: '[data-ia-field="couple.bride"]', all: true }),
        text("couple.brideLast", "Bride last name", "Couple", "Ahmed", 40, { selector: '[data-ia-field="couple.brideLast"]', all: true }),
        text("couple.groomFull", "Groom full name", "Couple", "Arham Mehmood", 60),
        text("couple.brideFull", "Bride full name", "Couple", "Zoya Ahmed", 60),
        { type: "toggle", path: "couple.brideFirst", label: "Show the bride's name first", group: "Couple", default: false },
      ],
    },
    {
      kind: "fields",
      group: "Hosting",
      fields: [
        text("hosts.line", "Hosts line", "Hosting", "Mr. & Mrs. Farooq Ahmed", 80, { selector: '[data-ia-field="hosts.line"]' }),
        { type: "select", path: "hosts.relation", label: "Hosting relation", group: "Hosting", options: RELATION_OPTIONS, default: "daughter" },
        { type: "textarea", path: "message", label: "Invitation message", group: "Hosting", default: "request the pleasure of your gracious presence at the wedding ceremony of their beloved daughter", max: 300, target: { selector: '[data-ia-field="message"]' } },
      ],
    },
    {
      kind: "fields",
      group: "Family",
      fields: [
        text("families.groom.parents", "Groom's parents", "Family", "Mr. & Mrs. Tariq Mehmood", 80),
        text("families.groom.city", "Groom's family city", "Family", "Lahore", 60),
        text("families.bride.parents", "Bride's parents", "Family", "Mr. & Mrs. Farooq Ahmed", 80),
        text("families.bride.city", "Bride's family city", "Family", "Lahore", 60),
      ],
    },
    {
      kind: "fields",
      group: "Verse",
      fields: [
        { type: "textarea", path: "verse.arabic", label: "Verse (Arabic)", group: "Verse", default: "وَخَلَقْنَاكُمْ أَزْوَاجًا", max: 400, target: { selector: '[data-ia-field="verse.arabic"]' } },
        { type: "textarea", path: "verse.translation", label: "Translation", group: "Verse", default: "And We created you in pairs.", max: 400, target: { selector: '[data-ia-field="verse.translation"]' } },
        text("verse.source", "Source", "Verse", "(Surah An-Naba 78:8)", 120, { selector: '[data-ia-field="verse.source"]' }),
      ],
    },
    {
      kind: "fields",
      group: "Date",
      fields: [
        { type: "date", path: "mainDate", label: "Main wedding date", group: "Date", default: "2027-02-24" },
      ],
    },
    {
      kind: "repeat",
      group: "Events",
      path: "events",
      label: "Events",
      itemLabel: "Event",
      minItems: 1,
      itemFields: [
        { type: "text", path: "kind", label: "Event name", group: "Events", max: 40 },
        { type: "date", path: "date", label: "Date", group: "Events" },
        { type: "time", path: "time", label: "Start time", group: "Events" },
        { type: "text", path: "venue", label: "Venue", group: "Events", max: 80 },
        { type: "text", path: "address", label: "Address", group: "Events", max: 120 },
        { type: "text", path: "map", label: "Google Maps link", group: "Events", max: 500, placeholder: "https://maps.google.com/..." },
        { type: "toggle", path: "mapEnabled", label: "Show location button", group: "Events", default: true },
        { type: "toggle", path: "showMapEmbed", label: "Show embedded map", group: "Events", default: false },
        { type: "text", path: "dress", label: "Dress code", group: "Events", max: 80 },
        { type: "toggle", path: "reveal", label: "Hide the date behind \"tap to reveal\" (Baraat)", group: "Events" },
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
          newItem: { time: "", label: "" },
          minItems: 0,
        },
      ],
      defaultItems: [
        { kind: "Mehndi", date: "2027-02-23", time: "19:00", venue: "The Mehmood Family Lawn", address: "House 14, Street 3, Model Town, Lahore", dress: "", schedule: [{ time: "19:00", label: "Arrival" }, { time: "21:00", label: "Rasm-e-hina" }, { time: "22:00", label: "Dinner" }] },
        { kind: "Baraat", date: "2027-02-24", time: "19:30", venue: "Noor Mahal Banquet", address: "Main Boulevard, Gulberg, Lahore", reveal: true, schedule: [{ time: "20:00", label: "Arrival of the Baraat" }, { time: "20:30", label: "Nikkah" }, { time: "22:00", label: "Dinner" }, { time: "23:30", label: "Rukhsati" }] },
        { kind: "Walima", date: "2027-02-25", time: "20:00", venue: "Crystal Hall", address: "Upper Mall, Lahore", schedule: [{ time: "20:00", label: "Arrival" }, { time: "21:30", label: "Dinner" }] },
      ],
      newItem: { kind: "", date: "", time: "", venue: "", address: "", dress: "", schedule: [] },
    } as HtmlRepeatSection,
    {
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
      defaultItems: [{ name: "Rashid Mehmood", phone: "0300 1234567", whatsapp: "923001234567" }],
      newItem: { name: "", phone: "", whatsapp: "" },
    },
    {
      kind: "fields",
      group: "Words",
      fields: [
        { type: "textarea", path: "dua", label: "Closing blessing", group: "Words", default: "May Allah bless you both.", max: 300, target: { selector: '[data-ia-field="dua"]' } },
      ],
    },
    {
      kind: "fields",
      group: "Music",
      fields: [
        { type: "text", path: "audio.song", label: "Song file", group: "Music", default: "", placeholder: "/audio/track.wav", max: 200 },
        { type: "number", path: "audio.songStart", label: "Song start (seconds)", group: "Music", default: 0, min: 0, max: 600, step: 1 },
        { type: "number", path: "audio.songVolume", label: "Song volume (0–1)", group: "Music", default: 0.55, min: 0, max: 1, step: 0.05 },
      ],
    },
    {
      kind: "fields",
      group: "Replies",
      fields: [
        { type: "toggle", path: "wishes.enabled", label: "Enable wishes section", group: "Replies", default: true },
      ],
    },
    styleSection(),
  ],
};
