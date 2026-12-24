/**
 * Pure draft logic for the schema-driven HTML invitation editor
 * (Phase 3A Step 3). No React / Next imports — directly unit-testable.
 *
 * - buildSchemaDefaults: initial editor state assembled from the schema
 *   itself; every default is copied verbatim from the template's data file.
 * - mergeDraft: layers a stored draft over defaults using the same merge
 *   semantics as the preview route's override script (objects merge,
 *   arrays and primitives replace, dangerous keys skipped) plus a
 *   corruption guard that keeps the base value on type mismatches.
 * - draftStorage: small adapter over localStorage so a future storage
 *   backend can be swapped in without touching the UI.
 *
 * The preview reads/writes the same key the route injects:
 *   invitation-arts-html-preview:<templateId>
 */

import type {
  HtmlField,
  HtmlFieldWhen,
  HtmlRepeatSection,
  HtmlSchemaSection,
  HtmlTemplateSchema,
} from "@/data/html-schemas/haveli";
import { getJsonPath, setJsonPath } from "@/lib/json-path";
import type { JsonObject, JsonValue } from "@/lib/json-path";

const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/** localStorage key shared with the preview route's override script. */
export function draftStorageKey(templateId: string): string {
  return `invitation-arts-html-preview:${templateId}`;
}

/** Isolated namespace for the new editor (html-editor-next). */
export const NEXT_DRAFT_PREFIX = "invitation-arts-html-next";

export function nextDraftStorageKey(templateId: string): string {
  return `${NEXT_DRAFT_PREFIX}:${templateId}`;
}

export function isPlainObject(value: JsonValue | undefined): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Deep clone for JSON-safe schema data (defaults, new rows). */
function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/* ------------------------------------------------------------------ */
/* Defaults                                                            */
/* ------------------------------------------------------------------ */

/** Assigns at a dot path, creating missing intermediate objects. */
function assignCreating(node: JsonObject, segments: readonly string[], value: JsonValue): JsonObject {
  const [head, ...rest] = segments;
  if (!head) return node;
  const copy: JsonObject = { ...node };
  if (rest.length === 0) {
    copy[head] = deepClone(value);
    return copy;
  }
  const child = isPlainObject(copy[head]) ? copy[head] : {};
  copy[head] = assignCreating(child, rest, value);
  return copy;
}

/**
 * Builds the complete initial invitation object from the schema:
 * field `default`s (dot paths) + repeat `defaultItems` (top-level repeats
 * only — nested repeats live inside their parent item's data).
 */
export function buildSchemaDefaults(schema: HtmlTemplateSchema): JsonObject {
  let root: JsonObject = {};
  for (const section of schema.sections) {
    if (section.kind === "fields") {
      for (const field of section.fields) {
        if (field.default === undefined) continue;
        root = assignCreating(root, field.path.split("."), field.default);
      }
    } else {
      root[section.path] = section.defaultItems
        ? (deepClone(section.defaultItems) as unknown as JsonValue)
        : [];
    }
  }
  return root;
}

/* ------------------------------------------------------------------ */
/* Stored-draft handling                                               */
/* ------------------------------------------------------------------ */

/**
 * Layers a stored draft over the schema defaults.
 *  - plain objects merge recursively;
 *  - arrays and primitives replace wholesale;
 *  - `__proto__` / `constructor` / `prototype` keys are skipped;
 *  - corruption guard: a stored value whose type contradicts the base
 *    (object vs primitive, array vs object…) keeps the base value, so a
 *    hand-edited localStorage can never tear the schema shape apart.
 */
export function mergeDraft(base: JsonObject, stored: JsonObject): JsonObject {
  const out: JsonObject = { ...base };
  for (const key of Object.keys(stored)) {
    if (DANGEROUS_KEYS.has(key)) continue;
    const storedValue = stored[key];
    if (storedValue === undefined) continue;
    const baseValue = out[key];
    if (isPlainObject(baseValue)) {
      out[key] = isPlainObject(storedValue) ? mergeDraft(baseValue, storedValue) : baseValue;
    } else if (Array.isArray(baseValue)) {
      out[key] = Array.isArray(storedValue) ? (deepClone(storedValue) as JsonValue) : baseValue;
    } else if (baseValue === undefined || baseValue === null) {
      out[key] = storedValue;
    } else if (typeof storedValue === typeof baseValue) {
      out[key] = storedValue;
    }
    // otherwise: type mismatch on a leaf → keep the schema default.
  }
  return out;
}

/**
 * Parses a stored draft. Returns `null` for absent, malformed, or
 * non-object JSON — callers keep the defaults and, crucially, do not
 * write anything back until the user actually edits.
 */
export function parseStoredDraft(raw: string | null): JsonObject | null {
  if (typeof raw !== "string" || raw.length === 0) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isPlainObject(parsed as JsonValue | undefined) ? (parsed as JsonObject) : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Storage adapter                                                     */
/* ------------------------------------------------------------------ */

export type DraftStorage = {
  read(templateId: string): string | null;
  write(templateId: string, value: string): void;
  clear(templateId: string): void;
};

/** Builds a storage adapter for one key namespace. */
export function createDraftStorage(keyFor: (templateId: string) => string): DraftStorage {
  return {
    read(templateId) {
      if (typeof window === "undefined") return null;
      try {
        return window.localStorage.getItem(keyFor(templateId));
      } catch {
        return null; // storage unavailable → treat as "no draft"
      }
    },
    write(templateId, value) {
      if (typeof window === "undefined") return;
      window.localStorage.setItem(keyFor(templateId), value); // may throw → caller reports
    },
    clear(templateId) {
      if (typeof window === "undefined") return;
      try {
        window.localStorage.removeItem(keyFor(templateId));
      } catch {
        /* ignore */
      }
    },
  };
}

export const localStorageDraftStorage: DraftStorage = createDraftStorage(draftStorageKey);

/** The new editor's isolated storage (same adapter, separate namespace). */
export const nextDraftStorage: DraftStorage = createDraftStorage(nextDraftStorageKey);

/* ------------------------------------------------------------------ */
/* Conditional visibility                                              */
/* ------------------------------------------------------------------ */

/** Evaluates a schema `when` rule against its container object. */
export function isFieldVisible(
  field: { readonly when?: HtmlFieldWhen },
  container: JsonValue,
): boolean {
  const when = field.when;
  if (!when) return true;
  const actual = getJsonPath(container, when.path);
  const same = (a: JsonValue | undefined, b: JsonValue) => JSON.stringify(a) === JSON.stringify(b);
  if (when.equals !== undefined) return same(actual, when.equals);
  if (when.notEquals !== undefined) return !same(actual, when.notEquals);
  return true;
}

/* ------------------------------------------------------------------ */
/* Progress & navigation labels                                        */
/* ------------------------------------------------------------------ */

export type SectionProgress = {
  readonly filled: number;
  readonly total: number;
  readonly ratio: number;
};

export function sectionProgress(section: HtmlSchemaSection, root: JsonObject): SectionProgress {
  if (section.kind === "fields") {
    const visible = section.fields.filter((field) => isFieldVisible(field, root));
    const filled = visible.filter((field) => {
      const value = getJsonPath(root, field.path);
      if (typeof value === "boolean") return true;
      return value !== undefined && value !== null && value !== "";
    });
    const total = visible.length;
    return { filled: filled.length, total, ratio: total === 0 ? 1 : filled.length / total };
  }
  const value = getJsonPath(root, section.path);
  const items = Array.isArray(value) ? value : [];
  const min = section.minItems ?? 0;
  const complete = items.length > 0 && items.length >= min;
  return { filled: complete ? 1 : 0, total: 1, ratio: complete ? 1 : 0 };
}

/**
 * Display labels for the section navigation, one per section in schema
 * order. Repeat sections use their own label; field sections use their
 * group, except when a group appears more than once — then the section's
 * first field label disambiguates (e.g. Words → "Invitation message" /
 * "Closing dua"). Only existing schema labels are used.
 */
export function sectionNavLabels(schema: HtmlTemplateSchema): string[] {
  const counts = new Map<string, number>();
  for (const section of schema.sections) {
    counts.set(section.group, (counts.get(section.group) ?? 0) + 1);
  }
  return schema.sections.map((section) => {
    if (section.kind === "repeat") return section.label;
    if ((counts.get(section.group) ?? 0) > 1) {
      return section.fields[0]?.label ?? section.group;
    }
    return section.group;
  });
}

/* ------------------------------------------------------------------ */
/* Repeatable sections                                                 */
/* ------------------------------------------------------------------ */

/** Appends a deep-cloned row to the array at `path`. */
export function addItem(root: JsonObject, path: string, newItem: JsonObject): JsonObject {
  const current = getJsonPath(root, path);
  const list: JsonValue[] = Array.isArray(current) ? current.slice() : [];
  list.push(deepClone(newItem));
  return setJsonPath(root, path, list);
}

/** Removes the row at `index` from the array at `path`. */
export function removeItem(root: JsonObject, path: string, index: number): JsonObject {
  const current = getJsonPath(root, path);
  if (!Array.isArray(current)) return root;
  const list: JsonValue[] = [];
  current.forEach((item, i) => {
    if (i !== index) list.push(item);
  });
  return setJsonPath(root, path, list);
}

/* ------------------------------------------------------------------ */
/* Classic → new-editor migration (Phase 10)                           */
/* ------------------------------------------------------------------ */

/**
 * Whether (and how) a classic draft can move into the new editor.
 * - `none`: no classic draft to import.
 * - `available`: classic draft exists, this editor has none → importable.
 * - `kept`: this editor already has a draft → both are left untouched.
 * - `migrated`: an import just completed successfully.
 * - `error`: the import failed; nothing was written.
 */
export type MigrationView =
  | { readonly kind: "none" }
  | { readonly kind: "available" }
  | { readonly kind: "kept" }
  | { readonly kind: "migrated" }
  | { readonly kind: "error"; readonly message: string };

/** Status derived from the two raw keys alone — pure, touches no storage. */
export type MigrationDetection = Extract<MigrationView, { kind: "none" | "available" | "kept" }>;

export function detectMigration(oldRaw: string | null, nextRaw: string | null): MigrationDetection {
  const hasOld = typeof oldRaw === "string" && oldRaw.length > 0;
  const hasNext = typeof nextRaw === "string" && nextRaw.length > 0;
  if (hasOld && hasNext) return { kind: "kept" };
  if (hasOld) return { kind: "available" };
  return { kind: "none" };
}

/**
 * Every data path a schema declares: full field paths plus repeat-array
 * paths at any nesting depth (events → schedule → …). `style.card` is
 * written by the new editor's Design tab but declared by no section, so
 * it is allowed explicitly as compatible style data.
 */
function schemaPaths(schema: HtmlTemplateSchema): { allowed: Set<string>; repeats: Set<string> } {
  const allowed = new Set<string>();
  const repeats = new Set<string>();
  const addFields = (prefix: string, fields: readonly HtmlField[]) => {
    for (const field of fields) allowed.add(prefix ? `${prefix}.${field.path}` : field.path);
  };
  const addRepeat = (prefix: string, section: HtmlRepeatSection) => {
    const base = prefix ? `${prefix}.${section.path}` : section.path;
    allowed.add(base);
    repeats.add(base);
    addFields(base, section.itemFields);
    for (const nested of section.itemRepeats ?? []) addRepeat(base, nested);
  };
  for (const section of schema.sections) {
    if (section.kind === "fields") addFields("", section.fields);
    else addRepeat("", section);
  }
  allowed.add("style.card");
  return { allowed, repeats };
}

/**
 * Keeps only the data the schema declares, at any depth, so an old draft
 * written against an older schema (or hand-edited) can never corrupt the
 * new editor:
 *  - unknown object keys are dropped anywhere (e.g. a removed field);
 *  - declared repeat arrays keep every row — nested schedules included —
 *    filtered to their declared item fields; rows that are entirely
 *    unsupported are dropped;
 *  - arrays or primitives sitting at a path that does not declare them
 *    are dropped (mergeDraft would reject the mismatch anyway).
 * The result is only a patch: callers layer it over the schema defaults
 * with mergeDraft. Deterministic — the same input always yields the same
 * output — and the input is never mutated.
 */
export function sanitizeDraft(schema: HtmlTemplateSchema, stored: JsonObject): JsonObject {
  const { allowed, repeats } = schemaPaths(schema);
  const leadsToAllowed = (path: string) => {
    for (const candidate of allowed) {
      if (candidate === path || candidate.startsWith(`${path}.`)) return true;
    }
    return false;
  };
  const walk = (node: JsonValue, path: string): JsonValue | undefined => {
    if (isPlainObject(node)) {
      const out: JsonObject = {};
      for (const key of Object.keys(node)) {
        if (DANGEROUS_KEYS.has(key)) continue;
        const childPath = path ? `${path}.${key}` : key;
        if (!leadsToAllowed(childPath)) continue;
        const filtered = walk(node[key], childPath);
        if (filtered !== undefined) out[key] = filtered;
      }
      return Object.keys(out).length > 0 ? out : undefined;
    }
    if (Array.isArray(node)) {
      if (!repeats.has(path)) return undefined; // an array where none is declared
      const rows: JsonValue[] = [];
      for (const item of node) {
        if (!isPlainObject(item)) continue; // repeat rows are objects by schema
        const filtered = walk(item, path);
        if (filtered !== undefined) rows.push(filtered);
      }
      return rows;
    }
    return allowed.has(path) ? node : undefined;
  };
  const filtered = walk(stored, "");
  return isPlainObject(filtered) ? filtered : {};
}

/**
 * Outcome of one migration attempt.
 * - `migrated`: the new key now holds the imported draft (`draft` is the
 *   full merged state to load into the editor).
 * - `kept` / `none`: no write happened.
 * - `error`: nothing was written; the classic draft is untouched.
 */
export type MigrationOutcome =
  | { readonly kind: "none" }
  | { readonly kind: "kept" }
  | { readonly kind: "migrated"; readonly draft: JsonObject }
  | { readonly kind: "error"; readonly message: string };

/**
 * Copies the classic draft into the new editor's namespace. Invariants:
 *  - runs only while the new key is absent — an existing new draft is
 *    never overwritten (re-checked immediately before writing, so a
 *    second tab cannot be clobbered either);
 *  - the classic key is read-only here: never written, never cleared;
 *  - only data this template's schema declares survives (no field ever
 *    crosses between templates — the schema passed in is the template's
 *    own);
 *  - deterministic and idempotent: a second run finds the new key and
 *    reports `kept`;
 *  - on any failure the classic draft remains byte-identical and the
 *    error is reported to the caller.
 */
export function migrateClassicDraft(options: {
  readonly schema: HtmlTemplateSchema;
  readonly defaults: JsonObject;
  readonly templateId: string;
  readonly classic: DraftStorage;
  readonly next: DraftStorage;
}): MigrationOutcome {
  const { schema, defaults, templateId, classic, next } = options;
  const oldRaw = classic.read(templateId);
  const detection = detectMigration(oldRaw, next.read(templateId));
  if (detection.kind !== "available") return detection;
  if (typeof oldRaw !== "string") return { kind: "none" }; // unreachable; narrows the type
  let parsed: JsonValue;
  try {
    parsed = JSON.parse(oldRaw);
  } catch {
    return { kind: "error", message: "The classic draft could not be read as JSON." };
  }
  if (!isPlainObject(parsed)) {
    return { kind: "error", message: "The classic draft is not a draft object." };
  }

  const merged = mergeDraft(defaults, sanitizeDraft(schema, parsed));
  const value = JSON.stringify(merged);

  // Re-check right before writing: another tab may have created a draft.
  if (next.read(templateId) !== null) return { kind: "kept" };
  try {
    next.write(templateId, value);
  } catch {
    return { kind: "error", message: "The browser refused to save the imported draft." };
  }
  if (next.read(templateId) !== value) {
    return { kind: "error", message: "The imported draft could not be verified after saving." };
  }
  return { kind: "migrated", draft: merged };
}
