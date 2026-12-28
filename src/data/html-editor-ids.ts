/**
 * Ids of the live templates that open in the schema-driven HTML editor
 * (`/editor/html/<id>`).
 *
 * Deliberately dependency-free: marketing components (signature cards, the
 * detail page) link to the editor from client bundles and must not pull the
 * schemas, default snapshots and validators along with them. The heavy
 * registry in `src/data/html-templates.ts` asserts at build time that this
 * list matches the real editor entries exactly, so the two cannot drift.
 */

/** Every id that has a working `/editor/html/<id>` route. */
export const htmlEditorIds: readonly string[] = [
  "aasmani",
  "dholki",
  "faakhta",
  "genda",
  "gulnar",
  "haveli",
  "hina",
  "jashn",
  "jharokha",
  "mayun",
  "mehtab",
  "mehtab-mahal",
  "mor-mahal",
  "palace-garden",
  "shalimar",
  "wazir-khan",
  "wisteria",
];

/** Whether `/editor/html/<id>` exists for this template id. */
export function hasHtmlEditor(id: string): boolean {
  return htmlEditorIds.includes(id);
}
