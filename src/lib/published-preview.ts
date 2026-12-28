import { promises as fs } from "node:fs";
import path from "node:path";
import type { HtmlTemplateEntry } from "@/data/html-templates";
import { getHtmlTemplate } from "@/data/html-templates";

const TEMPLATE_ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const DATA_SCRIPT_TAG = '<script src="data/invitation.js"></script>';
const INVITE_SCRIPT_TAG = '<script src="js/invite.js"></script>';

export type PreviewInjection =
  | { readonly ok: true; readonly html: string }
  | { readonly ok: false; readonly error: string };

function buildDataOverrideScript(data: Record<string, unknown>): string {
  // JSON.stringify is safe for embedding in a script tag (escapes <, U+2028/2029 issues handled below).
  const dataLiteral = JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
  return `<script data-invitation-arts-published-override>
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
    var draft = ${dataLiteral};
    if (!isPlainObject(draft)) return;
    if (!isPlainObject(window.INVITATION)) return;
    window.INVITATION = merge(window.INVITATION, draft);
  } catch (err) {
    return;
  }
})();
</script>`;
}

export function injectPublishedPreview(
  html: string,
  template: HtmlTemplateEntry,
  data: Record<string, unknown>,
): PreviewInjection {
  if (!TEMPLATE_ID_RE.test(template.id)) {
    return { ok: false, error: `Preview build failed: template id "${template.id}" is not a safe folder name.` };
  }

  const headRe = /<head(?:\s[^>]*)?>/gi;
  const headMatches = html.match(headRe);
  if (!headMatches || headMatches.length !== 1) {
    return { ok: false, error: `Preview build failed: expected exactly one <head> element, found ${headMatches ? headMatches.length : 0}.` };
  }

  const dataCount = html.split(DATA_SCRIPT_TAG).length - 1;
  if (dataCount !== 1) {
    return { ok: false, error: `Preview build failed: expected exactly one ${DATA_SCRIPT_TAG}, found ${dataCount}.` };
  }

  const inviteCount = html.split(INVITE_SCRIPT_TAG).length - 1;
  if (inviteCount !== 1) {
    return { ok: false, error: `Preview build failed: expected exactly one ${INVITE_SCRIPT_TAG}, found ${inviteCount}.` };
  }

  const headTag = headMatches[0];
  const headEnd = html.indexOf(headTag) + headTag.length;
  const dataIndex = html.indexOf(DATA_SCRIPT_TAG);
  const inviteIndex = html.indexOf(INVITE_SCRIPT_TAG);
  if (dataIndex > inviteIndex) {
    return { ok: false, error: `Preview build failed: ${DATA_SCRIPT_TAG} must appear before ${INVITE_SCRIPT_TAG}.` };
  }

  const override = buildDataOverrideScript(data);
  let injected = html.slice(0, inviteIndex) + "\n" + override + "\n" + html.slice(inviteIndex);
  injected = injected.slice(0, headEnd) + `\n<base href="/templates/${template.id}/">` + injected.slice(headEnd);
  return { ok: true, html: injected };
}

export async function renderPublishedTemplate(templateId: string, data: Record<string, unknown>): Promise<PreviewInjection> {
  if (!TEMPLATE_ID_RE.test(templateId)) return { ok: false, error: "Invalid template id." };
  const template = getHtmlTemplate(templateId);
  if (!template) return { ok: false, error: "Unknown template." };

  const templatesRoot = path.resolve(process.cwd(), "public", "templates");
  const filePath = path.resolve(path.join(templatesRoot, template.id, "index.html"));
  if (!filePath.startsWith(templatesRoot + path.sep)) {
    return { ok: false, error: "Invalid template path." };
  }

  let source: string;
  try {
    source = await fs.readFile(filePath, "utf8");
  } catch {
    return { ok: false, error: "Template file not found." };
  }
  return injectPublishedPreview(source, template, data);
}
