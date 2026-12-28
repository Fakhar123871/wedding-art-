export type SignatureTemplate = {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  style: string;
  description: string;
  longDescription: string;
  howItOpens: string;
  guestSees: string[];
  features: string[];
  perfectFor: string[];
  cover: string;
  livePath: string;
  price: number;
  featured: boolean;
  premium: boolean;
  bestseller?: boolean;
  couple: { bride: string; groom: string };
  date: string;
  accent: string;
  tone: string;
  builder?: boolean;
  /** Homepage card preview: video trailer (default) or the real HTML opening animation. */
  preview?: "video" | "animation";
  /** For animation previews: after the opening starts, scroll this selector into view (keeps final name scene visible). */
  previewScrollSelector?: string;
  /** Delay before scrolling to previewScrollSelector (ms). */
  previewScrollDelayMs?: number;
};

export const signatureTemplates: SignatureTemplate[] = [
  {
    id: "haveli",
    title: "Haveli",
    subtitle: "A lantern-lit courtyard welcome",
    category: "Wedding",
    style: "Mughal Courtyard",
    description:
      "A carved haveli doorway framed in marigold and lantern light. Tap the doors and the card opens into a complete wedding invitation.",
    longDescription:
      "Haveli opens like an evening arrival at a family home. A carved doorway, marigolds and warm lantern light set the mood before the invitation reveals your names and full wedding details in a rich, traditional layout.",
    howItOpens: "A short video opening plays first, then the carved haveli doors reveal the names and the full invitation.",
    guestSees: ["A cinematic video opening", "Your names and family message", "The full invitation with event details", "Music and a shareable mobile view"],
    features: ["Video opening", "Music & voice note", "Countdown & calendar", "RSVP & wishes", "Mobile-first layout"],
    perfectFor: ["Wedding", "Nikkah", "Traditional families"],
    cover: "/templates/haveli/cover.png",
    livePath: "/templates/haveli/index.html",
    price: 59,
    featured: false,
    premium: true,
    bestseller: true,
    couple: { bride: "Mahnoor", groom: "Saad" },
    date: "2027-03-13",
    accent: "#C98A35",
    tone: "#7E431B",
  },
  {
    id: "shalimar",
    title: "Shalimar",
    subtitle: "A garden of quiet arches",
    category: "Wedding",
    style: "Garden Romance",
    description:
      "Inspired by the gardens of Shalimar - soft ivory arches, trailing botanicals and an unhurried, romantic opening.",
    longDescription:
      "Shalimar is a garden invitation with soft ivory arches and trailing botanicals. It feels calm and romantic, letting your names and ceremony details unfold with a gentle, graceful pace.",
    howItOpens: "A video opening sets the garden scene, then the invitation opens to reveal the names and event details.",
    guestSees: ["A garden-themed video opening", "Couple names with a soft reveal", "Event details and venue information", "A graceful mobile invitation"],
    features: ["Video opening", "Music & voice note", "Countdown & calendar", "RSVP & wishes", "Elegant floral art"],
    perfectFor: ["Wedding", "Nikkah", "Daytime events"],
    cover: "/templates/shalimar/cover.png",
    livePath: "/templates/shalimar/index.html",
    price: 55,
    featured: false,
    premium: false,
    couple: { bride: "Zoya", groom: "Hamza" },
    date: "2027-04-10",
    accent: "#8D9B7E",
    tone: "#E9EBDF",
  },
  {
    id: "genda",
    title: "Genda",
    subtitle: "Marigold, music and celebration",
    category: "Mehndi",
    style: "Marigold Celebration",
    description:
      "A sunlit marigold invitation for the most colourful evening of the week. Warm flower detail, movement and music.",
    longDescription:
      "Genda is bright, festive and full of marigold warmth. It is made for mehndi and dholki nights where the invitation should feel as lively as the celebration itself.",
    howItOpens: "A marigold-toned video opening plays, then the card opens into the colourful invitation and event details.",
    guestSees: ["A festive video opening", "Names in a warm celebratory style", "Mehndi event details", "Music that matches the mood"],
    features: ["Video opening", "Music & voice note", "Countdown & calendar", "RSVP & wishes", "Bright festive palette"],
    perfectFor: ["Mehndi", "Dholki", "Mayun"],
    cover: "/templates/genda/cover.png",
    livePath: "/templates/genda/index.html",
    price: 49,
    featured: false,
    premium: false,
    couple: { bride: "Aiza", groom: "Usman" },
    date: "2027-02-20",
    accent: "#D28A22",
    tone: "#F5E3BE",
  },
  {
    id: "wazir-khan",
    title: "Wazir Khan",
    subtitle: "Frescoed arches in terracotta",
    category: "Wedding",
    style: "Mughal Fresco",
    description:
      "Layered Mughal arches, hand-painted detail and antique gold. A grand entrance for a celebration with history.",
    longDescription:
      "Wazir Khan draws from Lahore's frescoed Mughal architecture. Layered arches, terracotta tones and antique gold give the invitation a historic, grand presence.",
    howItOpens: "A video opening leads into frescoed arches, then the invitation reveals the names and wedding details.",
    guestSees: ["An architectural video opening", "Names framed by Mughal arches", "Full wedding details and venue", "A rich, heritage-inspired layout"],
    features: ["Video opening", "Music & voice note", "Countdown & calendar", "RSVP & wishes", "Heritage Mughal art"],
    perfectFor: ["Wedding", "Baraat", "Traditional ceremonies"],
    cover: "/templates/wazir-khan/cover.png",
    livePath: "/templates/wazir-khan/index.html",
    price: 62,
    featured: false,
    premium: true,
    couple: { bride: "Amna", groom: "Bilal" },
    date: "2027-01-23",
    accent: "#B87943",
    tone: "#E7D4B9",
  },
  {
    id: "jharokha",
    title: "Jharokha",
    subtitle: "A palace window, opened",
    category: "Wedding",
    style: "Rajput Palace",
    description:
      "A rose-stone jharokha framed with fine gold detail. The invitation opens like a private letter from the palace.",
    longDescription:
      "Jharokha feels like opening a palace window to a personal invitation. Rose-stone tones and fine gold detail make the reveal intimate, elegant and distinctly regal.",
    howItOpens: "A video opening frames the palace window, then the jharokha opens to your names and invitation.",
    guestSees: ["A palace-style video opening", "Names revealed through the jharokha", "Wedding details in a refined layout", "Music and mobile-friendly viewing"],
    features: ["Video opening", "Music & voice note", "Countdown & calendar", "RSVP & wishes", "Palace-inspired frame"],
    perfectFor: ["Wedding", "Engagement", "Nikkah"],
    cover: "/templates/jharokha/cover.png",
    livePath: "/templates/jharokha/index.html",
    price: 57,
    featured: false,
    premium: false,
    couple: { bride: "Rida", groom: "Fahad" },
    date: "2027-03-27",
    accent: "#BF8468",
    tone: "#F2E2D8",
  },
  {
    id: "jashn",
    title: "Jashn",
    subtitle: "A joyful Mughal celebration",
    category: "Wedding",
    style: "Royal Celebration",
    description:
      "Jewel-toned celebration art with a rich Mughal frame, made for a wedding week full of music and colour.",
    longDescription:
      "Jashn is made for a loud, happy wedding week. Jewel tones, festive Mughal ornament and a confident layout bring energy while keeping the invitation elegant.",
    howItOpens: "A celebratory video opening plays, then the invitation unfolds into names, events and venue details.",
    guestSees: ["A festive video opening", "Names in a royal frame", "Event schedule and venue details", "A joyful, music-ready invitation"],
    features: ["Video opening", "Music & voice note", "Countdown & calendar", "RSVP & wishes", "Jewel-toned artwork"],
    perfectFor: ["Wedding", "Mehndi", "Reception"],
    cover: "/templates/jashn/cover.png",
    livePath: "/templates/jashn/index.html",
    price: 54,
    featured: false,
    premium: false,
    couple: { bride: "Hiba", groom: "Ali" },
    date: "2027-04-24",
    accent: "#B48B47",
    tone: "#E7D9C4",
  },
  {
    id: "mehtab",
    title: "Mehtab",
    subtitle: "A moonlit reception",
    category: "Walima",
    style: "Moonlit Night",
    description:
      "Midnight blue, silver light and champagne detail for a reception that begins after sunset.",
    longDescription:
      "Mehtab is designed for evening receptions. Midnight blue, silver moonlight and champagne accents create a calm, luxurious atmosphere for a walima or night event.",
    howItOpens: "A moonlit video opening plays, then the invitation reveals the names against a night-sky design.",
    guestSees: ["A moonlit video opening", "Names in a night palette", "Reception details and timing", "An elegant after-dark invitation"],
    features: ["Video opening", "Music & voice note", "Countdown & calendar", "RSVP & wishes", "Night-sky palette"],
    perfectFor: ["Walima", "Reception", "Evening wedding"],
    cover: "/templates/mehtab/cover.png",
    livePath: "/templates/mehtab/index.html",
    price: 58,
    featured: false,
    premium: true,
    couple: { bride: "Alizeh", groom: "Hassan" },
    date: "2027-05-22",
    accent: "#C7AA6D",
    tone: "#172A3A",
  },
  {
    id: "mehtab-mahal",
    title: "Mehtab Mahal",
    subtitle: "A palace under moonlight",
    category: "Walima",
    style: "Royal Night",
    description:
      "An evening palace scene with deep teal, gold domes and a stately, cinematic reveal.",
    longDescription:
      "Mehtab Mahal brings a moonlit palace to the invitation. Deep teal, gold domes and a cinematic opening make it a grand choice for a walima or formal evening reception.",
    howItOpens: "A cinematic night video opening plays, then the palace scene reveals the names and full invitation.",
    guestSees: ["A cinematic palace video opening", "Names over a moonlit scene", "Walima details and venue", "A grand, formal presentation"],
    features: ["Video opening", "Music & voice note", "Countdown & calendar", "RSVP & wishes", "Cinematic night artwork"],
    perfectFor: ["Walima", "Reception", "Formal wedding"],
    cover: "/templates/mehtab-mahal/cover.png",
    livePath: "/templates/mehtab-mahal/index.html",
    price: 65,
    featured: false,
    premium: true,
    couple: { bride: "Mehreen", groom: "Zain" },
    date: "2027-06-19",
    accent: "#C8A35B",
    tone: "#132F2D",
  },
  {
    id: "dholki",
    title: "Dholki",
    subtitle: "Crimson, gold and a dhol",
    category: "Dholki",
    style: "Crimson Celebration",
    description:
      "A dhol drum framed in gold on deep crimson. Made for the night the songs begin and the whole family joins in.",
    longDescription:
      "Dholki is bold and musical. Deep crimson, gold framing and a dhol motif set the tone for the night of songs, laughter and family before the wedding.",
    howItOpens: "A lively video opening plays, then the crimson card opens to reveal the dholki details and names.",
    guestSees: ["A rhythmic video opening", "Names in a bold crimson style", "Dholki date, time and venue", "A festive, music-forward invite"],
    features: ["Video opening", "Music & voice note", "Countdown & calendar", "RSVP & wishes", "Dholki-themed artwork"],
    perfectFor: ["Dholki", "Sangeet night", "Family gathering"],
    cover: "/templates/dholki/cover.png",
    livePath: "/templates/dholki/index.html",
    price: 52,
    featured: true,
    premium: false,
    bestseller: true,
    couple: { bride: "Sana", groom: "Talha" },
    date: "2027-02-27",
    accent: "#D4AD55",
    tone: "#8E1F2A",
  },
  {
    id: "mayun",
    title: "Mayun",
    subtitle: "A sunlit mayun morning",
    category: "Mehndi",
    style: "Sunlit Floral",
    description:
      "Marigold yellow, ivory and hand-painted floral detail for a soft, joyful mayun celebration.",
    longDescription:
      "Mayun is soft, sunny and floral. Marigold yellow and ivory florals make it perfect for a daytime mayun where the mood is warm, close and joyful.",
    howItOpens: "A bright video opening plays, then the floral invitation reveals the names and mayun details.",
    guestSees: ["A sunny video opening", "Names in a floral frame", "Mayun event details", "A light, cheerful mobile invite"],
    features: ["Video opening", "Music & voice note", "Countdown & calendar", "RSVP & wishes", "Hand-painted floral art"],
    perfectFor: ["Mayun", "Mehndi", "Daytime ceremony"],
    cover: "/templates/mayun/cover.png",
    livePath: "/templates/mayun/index.html",
    price: 48,
    featured: false,
    premium: false,
    couple: { bride: "Areeba", groom: "Kashif" },
    date: "2027-11-13",
    accent: "#C99A2E",
    tone: "#F7E8B9",
  },
  {
    id: "hina",
    title: "Hina",
    subtitle: "Henna, warmth and gold",
    category: "Mehndi",
    style: "Henna Bloom",
    description:
      "A henna-inspired invitation in warm terracotta and gold, with an intimate, celebratory opening.",
    longDescription:
      "Hina takes its cues from henna art - warm terracotta, gold details and organic floral patterns. It feels intimate and celebratory, ideal for a mehndi gathering.",
    howItOpens: "A warm video opening plays, then the henna-inspired card reveals the names and celebration details.",
    guestSees: ["A henna-toned video opening", "Names with floral henna detail", "Mehndi details and venue", "A warm, intimate invitation"],
    features: ["Video opening", "Music & voice note", "Countdown & calendar", "RSVP & wishes", "Henna-inspired artwork"],
    perfectFor: ["Mehndi", "Henna night", "Mayun"],
    cover: "/templates/hina/cover.png",
    livePath: "/templates/hina/index.html",
    price: 50,
    featured: false,
    premium: false,
    couple: { bride: "Laiba", groom: "Ahsan" },
    date: "2027-10-16",
    accent: "#BC8747",
    tone: "#E9D4BC",
  },
  {
    id: "faakhta",
    title: "Faakhta",
    subtitle: "Two doves, one gold ribbon",
    category: "Wedding",
    style: "Ivory Dove",
    description:
      "An ivory gatefold tied with a gold ribbon. Two white doves untie the bow and the invitation opens into framed pages.",
    longDescription:
      "Faakhta is gentle and symbolic. An ivory gatefold tied with a gold ribbon opens with doves, revealing a clean, graceful invitation for a wedding or nikkah.",
    howItOpens: "The real dove-tied door opens, then the invitation reveals the couple-name section.",
    guestSees: ["A real door-opening animation", "Doves and a ribbon reveal", "Names and wedding details", "A clean, elegant page layout"],
    features: ["Real opening animation", "Map directions", "Countdown & calendar", "RSVP & wishes", "Gatefold reveal"],
    perfectFor: ["Wedding", "Nikkah", "Walima"],
    cover: "/templates/faakhta/cover.png",
    livePath: "/templates/faakhta/index.html",
    price: 51,
    featured: false,
    premium: false,
    preview: "animation",
    previewScrollSelector: "#names",
    previewScrollDelayMs: 2600,
    couple: { bride: "Noor", groom: "Hamza" },
    date: "2027-02-25",
    accent: "#C4A15A",
    tone: "#F5EDE0",
  },
  {
    id: "palace-garden",
    title: "Palace Garden",
    subtitle: "An ivory gatefold with a wine-gold seal",
    category: "Wedding",
    style: "Ivory Gatefold",
    description:
      "An ivory gatefold card tied with a wine ribbon that two doves untie, opening into framed pages with gold floral borders.",
    longDescription:
      "Palace Garden opens like receiving a formal invitation by post. An ivory gatefold sealed with a deep wine bow parts to reveal framed pages - names, a Quran verse, the families, a save-the-date calendar, every function with directions, a countdown, replies and a closing dua.",
    howItOpens: "A cinematic video opening plays first, then two doves untie the ribbon and the gatefold opens to reveal the names and the full invitation.",
    guestSees: ["A cinematic video opening", "Your names and family message", "The full invitation with event details", "Music and a shareable mobile view"],
    features: ["Video opening", "Music & voice note", "Countdown & calendar", "RSVP & replies", "Mobile-first layout"],
    perfectFor: ["Wedding", "Nikkah", "Traditional families"],
    cover: "/templates/palace-garden/cover.png",
    livePath: "/templates/palace-garden/index.html",
    price: 59,
    featured: false,
    premium: false,
    couple: { bride: "Maryam", groom: "Ahmed" },
    date: "2027-04-18",
    accent: "#B08435",
    tone: "#7A2434",
  },
  {
    id: "aasmani",
    title: "Aasmani",
    subtitle: "A blue night-sky celebration",
    category: "Wedding",
    style: "Night Sky Floral",
    description:
      "A deep blue, floral wedding invitation with a romantic opening, event pages and a soft night-sky mood.",
    longDescription:
      "Aasmani is a night-sky wedding invitation in rich blues with floral detail. It opens with a cinematic door reveal, then guides guests through the couple's names, events, directions and wishes in a graceful, mobile-first flow.",
    howItOpens: "The doors open to a starlit floral scene, then the invitation unfolds page by page with the couple's names and wedding details.",
    guestSees: ["A door-opening reveal", "Couple names and family invitation", "Event details with directions", "Calendar, wishes and a closing blessing"],
    features: ["Door opening", "Scratch-to-reveal date", "Calendar & countdown", "Google Maps links", "Wishes section"],
    perfectFor: ["Wedding", "Nikkah", "Engagement"],
    cover: "/templates/aasmani/cover.png",
    livePath: "/templates/aasmani/index.html",
    price: 59,
    featured: false,
    premium: false,
    couple: { bride: "Zoya", groom: "Arham" },
    date: "2027-02-24",
    accent: "#6f8cc9",
    tone: "#1f355f",
    preview: "animation",
  },
  {
    id: "wisteria",
    title: "Wisteria",
    subtitle: "Lilac blooms and ivory",
    category: "Wedding",
    style: "Floral Wisteria",
    description:
      "Cascading wisteria in soft lilac, a fine ivory frame and a gentle, romantic atmosphere.",
    longDescription:
      "Wisteria is a floral wedding invitation in soft lilac and ivory. It opens with a cinematic reveal, then unfolds the couple's names and full celebration details in a graceful, romantic flow.",
    howItOpens: "A video opening plays first, then the invitation reveals the names and the full wedding details.",
    guestSees: ["A cinematic video opening", "Couple names and family invitation", "Event details with venue information", "Music and a shareable mobile view"],
    features: ["Video opening", "Music & voice note", "Countdown & calendar", "RSVP & wishes", "Mobile-first layout"],
    perfectFor: ["Wedding", "Nikkah", "Walima"],
    cover: "/templates/wisteria/cover.png",
    livePath: "/templates/wisteria/index.html",
    price: 53,
    featured: false,
    premium: false,
    couple: { bride: "Noor", groom: "Haris" },
    date: "2027-04-03",
    accent: "#A58AA8",
    tone: "#EFE7F0",
  },
  {
    id: "gulnar",
    title: "Gulnar",
    subtitle: "Burgundy doors, doves and gold arches",
    category: "Wedding",
    style: "Floral Arch",
    description:
      "A burgundy invitation with opening doors, white doves and floral gold arch frames. A warm, romantic reveal for your wedding celebrations.",
    longDescription:
      "Gulnar is a rich burgundy wedding invitation framed by floral gold arches. It opens with elegant doors and doves, then unfolds your names, events, calendar, contacts and wishes in a graceful, mobile-first flow.",
    howItOpens: "The doors open to reveal the invitation, then the couple names and celebration details unfold page by page.",
    guestSees: ["A door-opening reveal with doves", "Couple names and family invitation", "Event details with directions", "Calendar, wishes and a closing blessing"],
    features: ["Door opening", "Scratch-to-reveal date", "Calendar & countdown", "Google Maps links", "Wishes section"],
    perfectFor: ["Wedding", "Nikkah", "Engagement"],
    cover: "/templates/gulnar/cover.png",
    livePath: "/templates/gulnar/index.html",
    price: 59,
    featured: false,
    premium: false,
    couple: { bride: "Noor", groom: "Hamza" },
    date: "2027-02-25",
    accent: "#b08a4a",
    tone: "#7b1f2f",
    preview: "animation",
  },
  {
    id: "mor-mahal",
    title: "Mor Mahal",
    subtitle: "A Mughal peacock-arch celebration",
    category: "Wedding",
    style: "Mughal Arch",
    description:
      "A royal Mughal invitation with a wax-seal opening, peacock-arch frames and a rich, festive reveal of your wedding celebrations.",
    longDescription:
      "Mor Mahal is a regal Mughal wedding invitation. It opens with a wax-sealed envelope reveal, then guides guests through the couple's names, events and celebration details in a rich, traditional layout.",
    howItOpens: "A wax-sealed envelope opens to reveal the couple's names, then the invitation unfolds page by page with the wedding details.",
    guestSees: ["A real envelope opening animation", "Couple names in Mughal styling", "Event details and venue information", "A shareable mobile invitation"],
    features: ["Envelope opening", "Music & voice note", "Event details", "Countdown", "Mobile-first layout"],
    perfectFor: ["Wedding", "Baraat", "Walima"],
    cover: "/templates/mor-mahal/cover.png",
    livePath: "/templates/mor-mahal/index.html",
    price: 59,
    featured: false,
    premium: false,
    couple: { bride: "Abira", groom: "Zayan" },
    date: "2027-02-24",
    accent: "#B8892E",
    tone: "#7B1F2F",
    preview: "animation",
  },
];

export const featuredSignatureTemplates = signatureTemplates.filter((template) => template.featured);

export const getSignatureTemplate = (id: string) =>
  signatureTemplates.find((template) => template.id === id);

export const signatureCategories = Array.from(
  new Set(signatureTemplates.map((template) => template.category)),
);

