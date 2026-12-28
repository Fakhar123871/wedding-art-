/** Shared types for the new HTML editor (html-editor-next). */

export type EditorTab = "contents" | "design" | "music" | "link";

export type PreviewDevice = "phone" | "desktop";

export type SaveState = "idle" | "saved" | "error";

/** What a rendered invitation page is about, from its own content. */
export type PageKind =
  | "couple"
  | "message"
  | "hosts"
  | "events"
  | "date"
  | "rsvp"
  | "contacts"
  | "wishes"
  | "dua"
  | "verse"
  | "other";

/** One rendered invitation page, read from the live preview deck. */
export type InvitationPage = {
  index: number;
  label: string;
  kind: PageKind;
};

export const EDITOR_TABS: readonly { id: EditorTab; label: string }[] = [
  { id: "contents", label: "Contents" },
  { id: "design", label: "Design" },
  { id: "music", label: "Music" },
  { id: "link", label: "Link" },
];
