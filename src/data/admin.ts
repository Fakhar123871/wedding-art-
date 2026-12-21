import type { Order } from "@/types";

export type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  initials: string;
  orders: number;
  spend: number;
  joined: string;
  status: "Active" | "VIP" | "New" | "Inactive";
  location: string;
};

export const adminCustomers: AdminCustomer[] = [
  { id: "cus-1042", name: "Amara Khan", email: "amara.khan@example.com", initials: "AK", orders: 3, spend: 142, joined: "2026-03-12", status: "VIP", location: "San Francisco, US" },
  { id: "cus-1041", name: "Noor Qureshi", email: "noor.q@example.com", initials: "NQ", orders: 2, spend: 104, joined: "2026-04-02", status: "Active", location: "Lahore, PK" },
  { id: "cus-1040", name: "Elodie Laurent", email: "elodie.l@example.com", initials: "EL", orders: 1, spend: 39, joined: "2026-04-18", status: "Active", location: "Ravello, IT" },
  { id: "cus-1039", name: "Rafael Moreau", email: "rafael.m@example.com", initials: "RM", orders: 2, spend: 89, joined: "2026-05-01", status: "Active", location: "London, UK" },
  { id: "cus-1038", name: "Sofia Rossi", email: "sofia.rossi@example.com", initials: "SR", orders: 1, spend: 38, joined: "2026-05-22", status: "New", location: "Malibu, US" },
  { id: "cus-1037", name: "Meher Sheikh", email: "meher.s@example.com", initials: "MS", orders: 3, spend: 147, joined: "2026-06-09", status: "VIP", location: "Karachi, PK" },
  { id: "cus-1036", name: "Clara Ellison", email: "clara.e@example.com", initials: "CE", orders: 1, spend: 36, joined: "2026-06-27", status: "Active", location: "Sonoma, US" },
  { id: "cus-1035", name: "Zoya Malik", email: "zoya.malik@example.com", initials: "ZM", orders: 2, spend: 55, joined: "2026-07-14", status: "Active", location: "Toronto, CA" },
  { id: "cus-1034", name: "Camille Fontaine", email: "camille.f@example.com", initials: "CF", orders: 1, spend: 32, joined: "2026-08-03", status: "Active", location: "Napa, US" },
  { id: "cus-1033", name: "Anaya Rahman", email: "anaya.r@example.com", initials: "AR", orders: 1, spend: 52, joined: "2026-08-19", status: "New", location: "Dubai, AE" },
  { id: "cus-1032", name: "Freya Ashford", email: "freya.a@example.com", initials: "FA", orders: 0, spend: 0, joined: "2026-09-02", status: "Inactive", location: "Cotswolds, UK" },
  { id: "cus-1031", name: "Iman Haddad", email: "iman.h@example.com", initials: "IH", orders: 2, spend: 96, joined: "2026-09-18", status: "Active", location: "Marrakech, MA" },
];

export const adminOrders: Order[] = [
  { id: "IA-2048", customer: "Amara Khan", email: "amara.khan@example.com", template: "Midnight Gilded", templateId: "midnight-gilded", amount: 55, status: "Paid", method: "Card", date: "2026-12-05" },
  { id: "IA-2047", customer: "Noor Qureshi", email: "noor.q@example.com", template: "Noor & Aman", templateId: "noor-and-aman", amount: 59, status: "Paid", method: "Apple Pay", date: "2026-12-05" },
  { id: "IA-2046", customer: "Anaya Rahman", email: "anaya.r@example.com", template: "Moonlit Mehndi", templateId: "moonlit-mehndi", amount: 52, status: "Paid", method: "Card", date: "2026-12-04" },
  { id: "IA-2045", customer: "Elodie Laurent", email: "elodie.l@example.com", template: "Garden of Eden", templateId: "garden-of-eden", amount: 39, status: "Paid", method: "PayPal", date: "2026-12-03" },
  { id: "IA-2044", customer: "Rafael Moreau", email: "rafael.m@example.com", template: "The Modern Vow", templateId: "the-modern-vow", amount: 35, status: "Pending", method: "Card", date: "2026-12-03" },
  { id: "IA-2043", customer: "Meher Sheikh", email: "meher.s@example.com", template: "Meher", templateId: "meher", amount: 45, status: "Paid", method: "Card", date: "2026-12-02" },
  { id: "IA-2042", customer: "Sofia Rossi", email: "sofia.rossi@example.com", template: "The Golden Hour", templateId: "the-golden-hour", amount: 38, status: "Refunded", method: "Card", date: "2026-12-01" },
  { id: "IA-2041", customer: "Clara Ellison", email: "clara.e@example.com", template: "Dusty Blue Vows", templateId: "dusty-blue-vows", amount: 36, status: "Paid", method: "Apple Pay", date: "2026-11-30" },
  { id: "IA-2040", customer: "Zoya Malik", email: "zoya.malik@example.com", template: "The Ivory Arch", templateId: "the-ivory-arch", amount: 48, status: "Paid", method: "Card", date: "2026-11-29" },
  { id: "IA-2039", customer: "Camille Fontaine", email: "camille.f@example.com", template: "Blush Sonnet", templateId: "blush-sonnet", amount: 32, status: "Failed", method: "Card", date: "2026-11-29" },
  { id: "IA-2038", customer: "Iman Haddad", email: "iman.h@example.com", template: "The Ivory Arch", templateId: "the-ivory-arch", amount: 48, status: "Paid", method: "Card", date: "2026-11-27" },
  { id: "IA-2037", customer: "Freya Ashford", email: "freya.a@example.com", template: "Sage & Ivory", templateId: "sage-and-ivory", amount: 29, status: "Paid", method: "PayPal", date: "2026-11-26" },
];

export type Coupon = {
  id: string;
  code: string;
  type: "Percentage" | "Fixed";
  value: number;
  uses: number;
  limit: number;
  expires: string;
  active: boolean;
};

export const adminCoupons: Coupon[] = [
  { id: "cp-1", code: "ART10", type: "Percentage", value: 10, uses: 184, limit: 500, expires: "2027-03-01", active: true },
  { id: "cp-2", code: "LOVE20", type: "Percentage", value: 20, uses: 96, limit: 200, expires: "2027-02-15", active: true },
  { id: "cp-3", code: "FOREVER15", type: "Fixed", value: 15, uses: 42, limit: 100, expires: "2027-01-31", active: true },
  { id: "cp-4", code: "STUDIO25", type: "Percentage", value: 25, uses: 18, limit: 50, expires: "2026-12-31", active: false },
  { id: "cp-5", code: "WELCOME5", type: "Fixed", value: 5, uses: 310, limit: 1000, expires: "2027-06-30", active: true },
];

export type AdminReview = {
  id: string;
  customer: string;
  initials: string;
  template: string;
  templateId: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  status: "Published" | "Pending" | "Hidden";
};

export const adminReviews: AdminReview[] = [
  { id: "rv-1", customer: "Aria & Julian", initials: "AJ", template: "Aurelia", templateId: "aurelia", rating: 5, title: "Every detail was perfect", body: "We cried when our invitation arrived. It felt like a little film made just for us.", date: "2026-12-04", status: "Published" },
  { id: "rv-2", customer: "Rafael Moreau", initials: "RM", template: "Midnight Gilded", templateId: "midnight-gilded", rating: 5, title: "Genuinely premium", body: "I have never received so many compliments on an invitation. It felt expensive, personal and completely unlike a template.", date: "2026-12-03", status: "Published" },
  { id: "rv-3", customer: "Sofia Rossi", initials: "SR", template: "The Golden Hour", templateId: "the-golden-hour", rating: 4, title: "Beautiful, wanted more fonts", body: "The design is gorgeous. I would love a few more script font options.", date: "2026-12-02", status: "Pending" },
  { id: "rv-4", customer: "Meher Sheikh", initials: "MS", template: "Meher", templateId: "meher", rating: 5, title: "Set the tone for the week", body: "The animations and music made our Mehndi feel alive before it had even begun.", date: "2026-12-01", status: "Published" },
  { id: "rv-5", customer: "Zoya Malik", initials: "ZM", template: "The Ivory Arch", templateId: "the-ivory-arch", rating: 4, title: "Clean and modern", body: "Exactly what I wanted for our Nikkah dinner. Very easy to edit.", date: "2026-11-29", status: "Pending" },
  { id: "rv-6", customer: "Anonymous", initials: "AN", template: "Sage & Ivory", templateId: "sage-and-ivory", rating: 1, title: "not worth it", body: "Spam link in review body — flagged by moderation.", date: "2026-11-28", status: "Hidden" },
];

export type MediaAsset = {
  id: string;
  name: string;
  type: "Image" | "Video" | "GIF" | "Audio" | "Decoration";
  size: string;
  date: string;
  src?: string;
  audio?: string;
  tone: string;
  usage: number;
};

export const mediaAssets: MediaAsset[] = [
  { id: "md-1", name: "Aurelia arch · gold", type: "Decoration", size: "42 KB", date: "2026-11-28", src: "/art/arch-frame.svg", tone: "#EFE2CC", usage: 18 },
  { id: "md-2", name: "Botanical branch · sage", type: "Decoration", size: "38 KB", date: "2026-11-27", src: "/art/botanical-branch.svg", tone: "#E7E9DD", usage: 24 },
  { id: "md-3", name: "Pampas · champagne", type: "Decoration", size: "51 KB", date: "2026-11-26", src: "/art/pampas.svg", tone: "#EFE5D4", usage: 11 },
  { id: "md-4", name: "Laurel wreath · gold", type: "Decoration", size: "36 KB", date: "2026-11-24", src: "/art/laurel-wreath.svg", tone: "#F2EBDD", usage: 16 },
  { id: "md-5", name: "Watercolour bloom · blush", type: "Image", size: "128 KB", date: "2026-11-22", src: "/art/watercolor-bloom.svg", tone: "#F7E5E1", usage: 9 },
  { id: "md-6", name: "Floral corner · heirloom", type: "Decoration", size: "47 KB", date: "2026-11-20", src: "/art/floral-corner.svg", tone: "#F4EBDD", usage: 21 },
  { id: "md-7", name: "Golden Hour · motion preview", type: "Video", size: "6.4 MB", date: "2026-11-18", tone: "#E7D3B2", audio: "/audio/golden-hour.wav", usage: 7 },
  { id: "md-8", name: "Midnight Gilded · motion preview", type: "Video", size: "8.1 MB", date: "2026-11-17", tone: "#23221D", audio: "/audio/velvet-night.wav", usage: 5 },
  { id: "md-9", name: "Mehndi petals · loop", type: "GIF", size: "2.8 MB", date: "2026-11-15", tone: "#E9C17C", usage: 4 },
  { id: "md-10", name: "Golden Hour · piano", type: "Audio", size: "0.76 MB", date: "2026-11-12", tone: "#DCC8A7", audio: "/audio/golden-hour.wav", usage: 32 },
  { id: "md-11", name: "Velvet Night · cello", type: "Audio", size: "0.76 MB", date: "2026-11-12", tone: "#30323A", audio: "/audio/velvet-night.wav", usage: 27 },
  { id: "md-12", name: "Blush Waltz · music box", type: "Audio", size: "0.76 MB", date: "2026-11-12", tone: "#EBD9D5", audio: "/audio/blush-waltz.wav", usage: 19 },
  { id: "md-13", name: "Noir texture · grain", type: "Image", size: "88 KB", date: "2026-11-10", tone: "#2A2925", usage: 13 },
  { id: "md-14", name: "Jali screen · emerald", type: "Decoration", size: "55 KB", date: "2026-11-08", tone: "#173A30", usage: 8 },
];

export const revenueSeries = {
  "7d": [
    { label: "Mon", value: 12 },
    { label: "Tue", value: 18 },
    { label: "Wed", value: 22 },
    { label: "Thu", value: 16 },
    { label: "Fri", value: 28 },
    { label: "Sat", value: 44 },
    { label: "Sun", value: 40 },
  ],
  "30d": [
    { label: "1", value: 18 },
    { label: "4", value: 24 },
    { label: "7", value: 15 },
    { label: "10", value: 32 },
    { label: "13", value: 27 },
    { label: "16", value: 41 },
    { label: "19", value: 34 },
    { label: "22", value: 46 },
    { label: "25", value: 28 },
    { label: "28", value: 55 },
    { label: "30", value: 67 },
  ],
  "12m": [
    { label: "Jan", value: 140 },
    { label: "Feb", value: 160 },
    { label: "Mar", value: 190 },
    { label: "Apr", value: 175 },
    { label: "May", value: 220 },
    { label: "Jun", value: 250 },
    { label: "Jul", value: 205 },
    { label: "Aug", value: 270 },
    { label: "Sep", value: 295 },
    { label: "Oct", value: 280 },
    { label: "Nov", value: 320 },
    { label: "Dec", value: 387 },
  ],
};

export const activityFeed = [
  { id: "a1", text: "Amara Khan purchased Midnight Gilded", time: "12 minutes ago", type: "order" },
  { id: "a2", text: "New review published for Aurelia", time: "48 minutes ago", type: "review" },
  { id: "a3", text: "Noor Qureshi saved a draft of Noor & Aman", time: "2 hours ago", type: "draft" },
  { id: "a4", text: "Coupon LOVE20 reached 96 redemptions", time: "5 hours ago", type: "coupon" },
  { id: "a5", text: "Template Moonlit Mehndi was published", time: "Yesterday", type: "template" },
];
