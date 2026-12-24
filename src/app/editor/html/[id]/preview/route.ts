/**
 * Phase 3A Step 2 — live preview route for the schema-driven HTML editor.
 *
 *   GET /editor/html/[id]/preview
 *
 * Serves the template's own index.html from `public/templates/<id>/` with
 * exactly two surgical insertions; everything else — HTML structure, CSS,
 * JS, fonts, animations, interactions — is the template's own, byte for byte.
 *
 *   1. `<base href="/templates/<id>/">` immediately after `<head>` opens, so
 *      the template's relative URLs (css/invite.css, data/invitation.js,
 *      js/*.js, art assets) resolve under `/templates/<id>/` even though the
 *      document URL is `/editor/html/<id>/preview`.
 *
 *   2. a synchronous localStorage-override stub placed between
 *      `data/invitation.js` and `js/invite.js`. The Haveli engine captures
 *      `window.INVITATION` exactly once, at `js/invite.js` line 4, so a draft
 *      must be merged before that script executes. The stub is fixed source:
 *      it reads the draft from localStorage at run time inside the browser —
 *      no stored value is ever interpolated into executable JavaScript here.
 *      The only interpolated value is the storage key, built from the
 *      registry id (which must match `/^[a-z0-9][a-z0-9-]*$/` *and* be a
 *      registered template) and serialised with `JSON.stringify`.
 *
 * Security invariants:
 *   - The file-system path is derived from the registry entry, never from
 *     raw request input; unknown ids return 404 before any disk access.
 *   - A strict id pattern plus a containment check make traversal
 *     impossible even if the registry were wrong.
 *   - Missing or duplicated structural markers return a clear 500 instead
 *     of silently producing a broken preview.
 */

import { promises as fs } from "node:fs";
import path from "node:path";

import type { NextRequest } from "next/server";

import type { HtmlTemplateEntry } from "@/data/html-templates";
import { getHtmlTemplate } from "@/data/html-templates";

/** Registry ids double as folder names under `public/templates/`. */
const TEMPLATE_ID_RE = /^[a-z0-9][a-z0-9-]*$/;

/** Prefix for the localStorage key the editor writes draft JSON into. */
const DRAFT_STORAGE_KEY_PREFIX = "invitation-arts-html-preview:";

/** Optional isolated namespace for the new editor (?draft=next). */
const DRAFT_NAMESPACES: Record<string, string> = {
  next: "invitation-arts-html-next:",
};

/** Exact markers verified in `public/templates/haveli/index.html` (lines 44 and 47). */
const DATA_SCRIPT_TAG = '<script src="data/invitation.js"></script>';
const INVITE_SCRIPT_TAG = '<script src="js/invite.js"></script>';

/** Result of the pure injection step — kept separate so it is testable without a server. */
export type PreviewInjection =
  | { readonly ok: true; readonly html: string }
  | { readonly ok: false; readonly error: string };

/**
 * Applies the two insertions to a template's source HTML.
 * Pure: reads nothing, writes nothing, never mutates its input.
 */
export function injectPreview(
  html: string,
  template: HtmlTemplateEntry,
  storageKeyPrefix: string = DRAFT_STORAGE_KEY_PREFIX,
): PreviewInjection {
  if (!TEMPLATE_ID_RE.test(template.id)) {
    return { ok: false, error: `Preview build failed: template id "${template.id}" is not a safe folder name.` };
  }

  const headRe = /<head(?:\s[^>]*)?>/gi;
  const headMatches = html.match(headRe);
  if (!headMatches || headMatches.length !== 1) {
    return {
      ok: false,
      error: `Preview build failed: expected exactly one <head> element, found ${headMatches ? headMatches.length : 0}.`,
    };
  }

  const dataCount = html.split(DATA_SCRIPT_TAG).length - 1;
  if (dataCount !== 1) {
    return {
      ok: false,
      error: `Preview build failed: expected exactly one ${DATA_SCRIPT_TAG}, found ${dataCount}.`,
    };
  }

  const inviteCount = html.split(INVITE_SCRIPT_TAG).length - 1;
  if (inviteCount !== 1) {
    return {
      ok: false,
      error: `Preview build failed: expected exactly one ${INVITE_SCRIPT_TAG}, found ${inviteCount}.`,
    };
  }

  const headTag = headMatches[0];
  const headEnd = html.indexOf(headTag) + headTag.length;
  const dataIndex = html.indexOf(DATA_SCRIPT_TAG);
  const inviteIndex = html.indexOf(INVITE_SCRIPT_TAG);
  if (dataIndex > inviteIndex) {
    return {
      ok: false,
      error: `Preview build failed: ${DATA_SCRIPT_TAG} must appear before ${INVITE_SCRIPT_TAG}.`,
    };
  }

  // Apply the later insertion first so both original offsets stay valid.
  // The override lands immediately before invite.js: after data/invitation.js
  // (so window.INVITATION exists) and before the engine captures it.
  const override = buildOverrideScript(storageKeyPrefix + template.id);
  let injected = html.slice(0, inviteIndex) + "\n" + override + "\n" + html.slice(inviteIndex);
  injected = injected.slice(0, headEnd) + `\n<base href="/templates/${template.id}/">` + injected.slice(headEnd);

  return { ok: true, html: injected };
}

/**
 * The draft-override stub. Fixed source — the only interpolated value is
 * `storageKey`, already constrained to `/^[a-z0-9][a-z0-9-]*$/` by the
 * caller and emitted as a JSON string literal.
 *
 * Merge semantics: nested plain objects merge key-by-key, arrays and
 * primitives replace wholesale, `undefined` is skipped, and
 * `__proto__` / `constructor` / `prototype` keys are ignored so a hostile
 * draft cannot pollute prototypes. Any failure (blocked storage, corrupt
 * JSON, unexpected shapes) leaves the template's own defaults untouched.
 */
function buildOverrideScript(storageKey: string): string {
  const keyLiteral = JSON.stringify(storageKey);
  return `<script data-invitation-arts-preview-override>
(function () {
  "use strict";
  function isPlainObject(v) { return !!v && typeof v === "object" && !Array.isArray(v); }
  function merge(target, patch) {
    var out = {};
    var key;
    for (key in target) {
      if (Object.prototype.hasOwnProperty.call(target, key) && key !== "__proto__") out[key] = target[key];
    }
    for (key in patch) {
      if (!Object.prototype.hasOwnProperty.call(patch, key)) continue;
      if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
      var next = patch[key];
      if (next === undefined) continue;
      if (isPlainObject(next) && isPlainObject(out[key])) out[key] = merge(out[key], next);
      else out[key] = next;
    }
    return out;
  }
  try {
    var KEY = ${keyLiteral};
    var raw = window.localStorage.getItem(KEY);
    if (!raw) return;
    var draft = JSON.parse(raw);
    if (!isPlainObject(draft)) return;
    if (!isPlainObject(window.INVITATION)) return;
    window.INVITATION = merge(window.INVITATION, draft);
  } catch (err) {
    return;
  }
})();
</script>`;
}

function textResponse(status: number, message: string): Response {
  return new Response(message, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await params;

  // Isolated namespace for the new editor; unknown values fall back to the
  // original key so the old editor is unaffected.
  const namespace = request.nextUrl.searchParams.get("draft");
  const storageKeyPrefix = (namespace && DRAFT_NAMESPACES[namespace]) || DRAFT_STORAGE_KEY_PREFIX;

  // Strict id gate before anything else: pattern first (rejects ".", "..",
  // separators and case tricks), then registry membership. The path is always
  // built from the registry entry — never from raw request input.
  if (!TEMPLATE_ID_RE.test(id)) {
    return textResponse(404, `Unknown HTML template: ${JSON.stringify(id)}`);
  }
  const template = getHtmlTemplate(id);
  if (!template) {
    return textResponse(404, `Unknown HTML template: ${JSON.stringify(id)}`);
  }

  const templatesRoot = path.resolve(process.cwd(), "public", "templates");
  const filePath = path.resolve(path.join(templatesRoot, template.id, "index.html"));
  if (!filePath.startsWith(templatesRoot + path.sep)) {
    // Unreachable by construction — belt and braces against traversal.
    return textResponse(500, "Preview build failed: refusing to read outside public/templates.");
  }

  let source: string;
  try {
    source = await fs.readFile(filePath, "utf8");
  } catch {
    return textResponse(500, `Preview build failed: cannot read the entry file for template "${template.id}".`);
  }

  const injected = injectPreview(source, template, storageKeyPrefix);
  if (!injected.ok) {
    return textResponse(500, injected.error);
  }

  return new Response(injected.html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
