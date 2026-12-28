/**
 * Code-managed published invitation registry.
 *
 * Admin workflow (no backend): a customer exports an approval request JSON from
 * the editor Link tab, sends it to admin, admin adds an entry here and deploys.
 * Only entries in this list are served by public custom slug URLs.
 *
 * Approval gate:
 * - `status: "approved"` â€” the slug resolves with the full invitation and the
 *   WhatsApp/Open Graph preview (couple names, events, generated og:image).
 * - `status: "pending"`  â€” the slug resolves to a neutral "awaiting approval"
 *   page with generic metadata only. No couple names, events or other private
 *   data is exposed before approval.
 *
 * Example entry (add, then deploy):
 *
 *   {
 *     slug: "ayesha-zeeshan",
 *     templateId: "haveli",
 *     status: "approved",
 *     data: { ...complete schema-shaped invitation data... },
 *     config: { templateId: "haveli", engine: "common-v1" },
 *     publishedAt: "2027-01-01T00:00:00.000Z",
 *   }
 */
export type PublishedInvitation = {
  /** Public custom slug (path segment), e.g. "ayesha-zeeshan". */
  slug: string;
  /** Template id (folder under public/templates and signature registry id). */
  templateId: string;
  /**
   * Approval state. Only "approved" entries serve the invitation and the
   * social preview; "pending" serves a neutral, non-indexed placeholder page.
   */
  status: "pending" | "approved";
  /** Complete edited invitation data (schema-shaped). */
  data: Record<string, unknown>;
  /** Optional template/editor configuration captured at publish time. */
  config?: Record<string, unknown>;
  /** ISO timestamp when approved/published. */
  publishedAt: string;
};

/** Approved/pending invitations. Admin adds/removes entries via code + deploy. */
export const publishedInvitations: PublishedInvitation[] = [
  {
    slug: "saad-mahnoor",
    templateId: "haveli",
    status: "approved",
    data: {
      occasion: "Wedding",
      couple: {
        groom: "Saad",
        bride: "Mahnoor",
        groomFull: "Saad Imran",
        brideFull: "Mahnoor Tariq",
        brideFirst: false,
      },
      hosts: { line: "Mr. & Mrs. Tariq Javed", relation: "daughter" },
      families: {
        groom: { parents: "Mr. & Mrs. Imran Sheikh", city: "Lahore" },
        bride: { parents: "Mr. & Mrs. Tariq Javed", city: "Lahore" },
      },
      message:
        "In the courtyard where our families have always gathered, we invite you to celebrate our wedding with us.",
      bismillah: true,
      mainDate: "2027-03-13",
      events: [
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
      contacts: [
        { name: "Imran Sheikh", phone: "0300 5550178", whatsapp: "923005550178" },
        { name: "Tariq Javed", phone: "0322 5550231", whatsapp: "923225550231" },
      ],
      dua: "May Allah bless this union, place love and mercy between them, and keep them together in goodness. Ameen.",
      audio: {
        song: "/audio/golden-hour.wav",
        songStart: 0,
        songVolume: 0.55,
        voice: "",
        voiceFrom: "Ammi and Abbu",
        voiceAutoPlay: false,
      },
      rsvp: { enabled: true, whatsapp: "923005550123", endpoint: "" },
      wishes: { enabled: true, whatsapp: "923005550123", endpoint: "" },
    },
    config: {
      templateId: "haveli",
      engine: "common-v1",
      category: "Wedding",
      schema: "common-v1",
    },
    publishedAt: "2026-12-27T00:00:00.000Z",
  },
];

export function getPublishedInvitation(slug: string): PublishedInvitation | undefined {
  const needle = slug.trim().toLowerCase();
  return publishedInvitations.find((entry) => entry.slug.toLowerCase() === needle);
}
