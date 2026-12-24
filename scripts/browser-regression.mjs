/**
 * Real-browser regression suite for the 16 schema-driven HTML editors.
 *
 * No test framework is added: it launches the system Chrome headless and
 * drives it over the DevTools protocol using Node's built-in WebSocket
 * (Node 22+). It uses a throwaway browser profile, so the person's own
 * drafts are never touched.
 *
 * Usage:
 *   1. npm run dev            (in another terminal)
 *   2. npm run test:templates
 *
 * Options:
 *   --base <url>   App origin (default http://localhost:3000)
 *   --headed       Show the browser window
 *   --only <ids>   Comma-separated template ids
 *
 * Per template it checks: the editor route loads and hydrates (page list is
 * read from the live preview), the page/settings structure renders, the
 * template-specific control renders, default data matches the template's own
 * data file, a text edit saves to the `invitation-arts-html-next:` draft and
 * reaches the preview DOM, the preview route serves the right template, the
 * draft survives a reload, another template's draft is untouched, and the
 * opt-in classic-draft migration imports without touching the classic key.
 * For the five listed templates it also checks the 390x844 mobile view
 * (tab bar, edit sheet, preview viewport, no horizontal overflow).
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};
const BASE = option("--base", "http://localhost:3000").replace(/\/$/, "");
const HEADED = args.includes("--headed");
const ONLY = option("--only", "").split(",").map((item) => item.trim()).filter(Boolean);
const MOBILE_IDS = ["haveli", "shalimar", "faakhta", "wazir-khan", "mehtab-mahal"];
const SPECIFIC_LABEL = {
  haveli: "Occasion",
  shalimar: "Occasion",
  faakhta: "Verse (Arabic)",
  "wazir-khan": "Dress code",
  "mehtab-mahal": "Occasion",
};
// The editor writes the `next` namespace; the classic key is only read by the
// opt-in migration and must never be modified by these tests.
const DRAFT_KEY = (id) => `invitation-arts-html-next:${id}`;
const CLASSIC_KEY = (id) => `invitation-arts-html-preview:${id}`;

const root = process.cwd();

// ---- templates and their real data ----------------------------------------
const dataOf = (id) => {
  const file = path.join(root, "public", "templates", id, "data", "invitation.js");
  const win = {};
  new Function("window", "document", fs.readFileSync(file, "utf8"))(win, {
    querySelector: () => null,
    addEventListener() {},
  });
  return win.INVITATION;
};
const ids = fs
  .readdirSync(path.join(root, "public", "templates"))
  .filter((id) => id !== "mor-mahal" && fs.existsSync(path.join(root, "public", "templates", id, "data", "invitation.js")))
  .sort()
  .filter((id) => !ONLY.length || ONLY.includes(id));

// ---- Chrome via CDP -------------------------------------------------------
const chromePath = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find((candidate) => candidate && fs.existsSync(candidate));
if (!chromePath) {
  console.error("No Chrome/Edge found. Set CHROME_PATH.");
  process.exit(2);
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "ia-regression-"));
const chrome = spawn(
  chromePath,
  [
    ...(HEADED ? [] : ["--headless=new"]),
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--hide-scrollbars",
    "about:blank",
  ],
  { stdio: "ignore" },
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const cleanup = () => {
  try { chrome.kill(); } catch { /* already gone */ }
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* ignore */ }
};

let ws;
let lastId = 0;
const pending = new Map();
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++lastId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

async function connect() {
  const portFile = path.join(profile, "DevToolsActivePort");
  let port = null;
  for (let i = 0; i < 100 && !port; i += 1) {
    await sleep(200);
    if (fs.existsSync(portFile)) port = fs.readFileSync(portFile, "utf8").split("\n")[0].trim();
  }
  if (!port) throw new Error("Chrome did not expose a DevTools port");
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = list.find((target) => target.type === "page");
  if (!page) throw new Error("No page target");
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = () => reject(new Error("DevTools WebSocket failed"));
  });
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.method === "Runtime.exceptionThrown") {
      const details = message.params?.exceptionDetails;
      pageErrors.push(details?.exception?.description || details?.text || "exception");
      return;
    }
    if (message.method === "Runtime.consoleAPICalled" && message.params?.type === "error") {
      pageErrors.push(message.params.args?.map((arg) => arg.value ?? arg.description ?? "").join(" "));
      return;
    }
    if (!message.id || !pending.has(message.id)) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  };
  await send("Page.enable");
  await send("Runtime.enable");
  // Desktop pass at a real desktop width (the editor defers preview
  // reloads while the preview is hidden behind the mobile Edit tab).
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
}

const evaluate = async (expression) => {
  const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  }
  return result.result.value;
};

const goto = async (url) => {
  await send("Page.navigate", { url });
  await waitFor("document.readyState === 'complete'", 25000, `load ${url}`);
};

const waitFor = async (expression, timeoutMs, label) => {
  const started = Date.now();
  let lastError = null;
  while (Date.now() - started < timeoutMs) {
    try {
      const value = await evaluate(expression);
      if (value) return value;
    } catch (error) {
      lastError = error;
    }
    await sleep(200);
  }
  throw new Error(`timeout waiting for ${label}${lastError ? ` (${lastError.message})` : ""}`);
};

const pageErrors = [];
const waitEditor = async () => {
  try {
    await waitFor(
      "(!!document.querySelector('nav[aria-label=\"Editor sections\"]') && !!document.querySelector('aside[data-editor-panel]') && !!document.querySelector(\"iframe[src*='/preview']\") && document.querySelectorAll('aside[data-editor-panel] ol li > div > button:first-child').length > 0)",
      30000,
      "editor hydration",
    );
  } catch (error) {
    const diagnostics = await evaluate(
      "({ ready: document.readyState, navs: document.querySelectorAll('nav[aria-label=\"Editor sections\"]').length, panel: !!document.querySelector('aside[data-editor-panel]'), pages: document.querySelectorAll('aside[data-editor-panel] ol li > div > button:first-child').length, iframe: !!document.querySelector(\"iframe[src*='/preview']\"), body: document.body.innerText.replace(/\\s+/g, ' ').slice(0, 220) })",
    ).catch(() => null);
    throw new Error(
      `${error.message} :: ${JSON.stringify(diagnostics)} :: errors: ${pageErrors.slice(-4).join(" | ")}`,
    );
  }
};

/** Click a section tab (contents/design/music/link) in the visible nav. */
const clickTab = async (label) => {
  await evaluate(`(() => {
    const nav = Array.from(document.querySelectorAll('nav[aria-label="Editor sections"]')).find((n) => n.getClientRects().length > 0);
    const wanted = ${JSON.stringify(label.toLowerCase())};
    const b = nav && Array.from(nav.querySelectorAll("button")).find((x) => x.textContent.toLowerCase().indexOf(wanted) >= 0);
    if (b) b.click();
    return !!b;
  })()`);
  await sleep(450);
};

// ---- one template ---------------------------------------------------------
const results = [];
const record = (id, check, ok, detail = "") => {
  const row = results.find((item) => item.id === id);
  row.checks[check] = ok ? "PASS" : `FAIL${detail ? ` (${detail})` : ""}`;
  if (!ok) row.failed = true;
};

async function testTemplate(id) {
  const checks = { editor: "", sections: "", specific: "", defaults: "", edit: "", previewRoute: "", previewDom: "", persist: "", isolation: "", migration: "" };
  results.push({ id, checks, failed: false });
  const data = dataOf(id);
  const otherId = id === "haveli" ? "shalimar" : "haveli";
  try {
    await goto(`${BASE}/editor/html/${id}`);
    await waitEditor();
    record(id, "editor", true);

    // ---- one pass: default view + every page detail --------------------
    // The new editor shows one page of fields at a time, so walk the page
    // list to collect labels, inputs and the groom field's location.
    const scan = await evaluate(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const panel = () => document.querySelector("aside[data-editor-panel]");
      const snap = () => {
        const p = panel();
        if (!p) return { labels: [], groom: null, hasInputs: false };
        const labels = Array.from(p.querySelectorAll("label")).map((l) => l.textContent.trim());
        const groom = Array.from(p.querySelectorAll("input")).find((i) => /-couple-groom$/.test(i.id));
        return { labels, groom: groom ? groom.value : null, hasInputs: p.querySelectorAll("input, select, textarea").length > 0 };
      };
      const out = { pages: 0, labels: [], groom: null, groomPage: -2, hasInputs: false };
      const base = snap();
      out.labels.push.apply(out.labels, base.labels);
      out.hasInputs = out.hasInputs || base.hasInputs;
      if (base.groom !== null) { out.groom = base.groom; out.groomPage = -1; }
      let btns = [];
      for (let w = 0; w < 40 && btns.length === 0; w += 1) {
        btns = Array.from(panel().querySelectorAll("ol li > div > button:first-child"));
        if (btns.length === 0) await sleep(200);
      }
      out.pages = btns.length;
      for (let i = 0; i < btns.length; i += 1) {
        btns[i].click();
        await sleep(220);
        const s = snap();
        out.labels.push.apply(out.labels, s.labels);
        if (s.groom !== null && out.groom === null) { out.groom = s.groom; out.groomPage = i; }
        out.hasInputs = out.hasInputs || s.hasInputs;
        const back = Array.from(panel().querySelectorAll("button")).find((b) => /^back/i.test(b.textContent.trim()));
        if (back) {
          back.click();
          await sleep(180);
          btns = Array.from(panel().querySelectorAll("ol li > div > button:first-child"));
        }
      }
      return out;
    })()`);
    record(id, "sections", scan.pages >= 2 && scan.hasInputs, `${scan.pages} pages, inputs ${scan.hasInputs}`);

    const want = SPECIFIC_LABEL[id];
    if (want) {
      const found = Array.isArray(scan.labels) && scan.labels.some((l) => l === want || l.startsWith(want));
      record(id, "specific", found, `"${want}"`);
    } else {
      // Old-editor fallback was "4 style fields + Events section"; the new
      // editor keeps those controls on the Design tab.
      await clickTab("design");
      const design = await evaluate(`(() => {
        const p = document.querySelector("aside[data-editor-panel]");
        if (!p || !p.getClientRects().length) return null;
        const h = p.querySelector("h2");
        return { heading: !!(h && /design/i.test(h.textContent)), controls: p.querySelectorAll("button[aria-pressed], input, select, textarea").length };
      })()`);
      record(id, "specific", !!(design && design.heading && design.controls >= 1), design ? `design heading ${design.heading}, controls ${design.controls}` : "design panel not visible");
      await clickTab("contents");
    }

    const original = await evaluate(`localStorage.getItem(${JSON.stringify(DRAFT_KEY(id))})`);
    const otherBefore = await evaluate(`localStorage.getItem(${JSON.stringify(DRAFT_KEY(otherId))})`);
    const unique = `Regress${id.replace(/[^a-z]/gi, "")}X`;

    record(id, "defaults", scan.groom !== null && scan.groom === data.couple.groom, `form "${scan.groom}" vs data "${data.couple.groom}"`);

    // Bring the groom input back into the DOM: it lives either in a page
    // detail view or in the default view's extra sections.
    const groomReady = async () => {
      const present = () => evaluate(`Array.from(document.querySelectorAll("aside[data-editor-panel] input")).some((i) => /-couple-groom$/.test(i.id))`);
      if (await present()) return true;
      if (scan.groomPage >= 0) {
        // Wait for the page list to be interactive before clicking.
        for (let w = 0; w < 25; w += 1) {
          const n = await evaluate(`document.querySelectorAll("aside[data-editor-panel] ol li > div > button:first-child").length`);
          if (n > scan.groomPage) break;
          await sleep(200);
        }
        await evaluate(`(() => { const p = document.querySelector("aside[data-editor-panel]"); const b = p && Array.from(p.querySelectorAll("ol li > div > button:first-child"))[${scan.groomPage}]; if (b) b.click(); return !!b; })()`);
        await sleep(350);
        return present();
      }
      return false;
    };

    if (scan.groom === null || !(await groomReady())) {
      record(id, "edit", false, "groom input not found");
    } else {
      const edited = await evaluate(`(() => {
        const el = Array.from(document.querySelectorAll("aside[data-editor-panel] input")).find((i) => /-couple-groom$/.test(i.id));
        if (!el) return false;
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, ${JSON.stringify(unique)});
        el.dispatchEvent(new Event("input", { bubbles: true }));
        return true;
      })()`);
      await sleep(1600);
      const stored = await evaluate(`(() => { try { const d = JSON.parse(localStorage.getItem(${JSON.stringify(DRAFT_KEY(id))}) || "null"); return d && d.couple ? d.couple.groom : null; } catch { return null; } })()`);
      record(id, "edit", edited && stored === unique, `stored "${stored}"`);
    }

    try {
      const response = await fetch(`${BASE}/editor/html/${id}/preview`);
      const html = await response.text();
      record(id, "previewRoute", response.ok && html.includes(`<base href="/templates/${id}/">`), `HTTP ${response.status}`);
    } catch (error) {
      record(id, "previewRoute", false, String(error));
    }

    try {
      await waitFor(
        `(() => { const f = [...document.querySelectorAll("iframe")].find((x) => (x.getAttribute("src") || "").includes("/preview")); return !!(f && f.contentDocument && f.contentDocument.body && f.contentDocument.body.textContent.includes(${JSON.stringify(unique)})); })()`,
        20000,
        "preview shows the edit",
      );
      record(id, "previewDom", true);
    } catch {
      const diag = await evaluate(`(() => {
        const f = Array.from(document.querySelectorAll("iframe")).find((x) => (x.getAttribute("src") || "").includes("/preview"));
        let key = null; try { key = localStorage.getItem(${JSON.stringify(DRAFT_KEY(id))}); } catch { key = "READ-ERR"; }
        return { src: f ? f.getAttribute("src") : null, key: key === null ? "MISSING" : String(key).slice(0, 90) };
      })()`).catch(() => null);
      record(id, "previewDom", false, JSON.stringify(diag).slice(0, 160));
    }

    await evaluate("window.__regressBeforeReload = true");
    await send("Page.reload");
    await waitFor("document.readyState === 'complete'", 25000, "reload");
    await waitEditor();
    const freshDocument = await evaluate("typeof window.__regressBeforeReload === 'undefined'");
    let restored = null;
    if (await groomReady()) {
      restored = await evaluate(`(() => { const el = Array.from(document.querySelectorAll("aside[data-editor-panel] input")).find((i) => /-couple-groom$/.test(i.id)); return el ? el.value : null; })()`);
    }
    const keyAfter = await evaluate(`(() => { try { const v = localStorage.getItem(${JSON.stringify(DRAFT_KEY(id))}); return v === null ? "MISSING" : String(v).slice(0, 80); } catch { return "READ-ERR"; } })()`);
    record(id, "persist", freshDocument && restored === unique, `${freshDocument ? "fresh document" : "STALE document"}, value "${restored}", key ${keyAfter}`);

    const otherAfter = await evaluate(`localStorage.getItem(${JSON.stringify(DRAFT_KEY(otherId))})`);
    record(id, "isolation", otherAfter === otherBefore, `${otherId} draft ${otherAfter === otherBefore ? "untouched" : "CHANGED"}`);

    await evaluate(`(() => { const key = ${JSON.stringify(DRAFT_KEY(id))}; const value = ${JSON.stringify(original)}; if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); return true; })()`);

    // ---- opt-in migration smoke: classic draft imports, classic intact --
    const classicOriginal = await evaluate(`localStorage.getItem(${JSON.stringify(CLASSIC_KEY(id))})`);
    const seedGroom = `Classic${id.replace(/[^a-z]/gi, "")}Import`;
    const seedClassic = JSON.stringify({ couple: { groom: seedGroom } });
    try {
      await evaluate(`(() => { localStorage.removeItem(${JSON.stringify(DRAFT_KEY(id))}); localStorage.setItem(${JSON.stringify(CLASSIC_KEY(id))}, ${JSON.stringify(seedClassic)}); return true; })()`);
      await send("Page.reload");
      await waitFor("document.readyState === 'complete'", 25000, "reload for migration");
      await waitEditor();
      await waitFor(`!!document.querySelector('aside[data-editor-panel] [data-migration="available"]')`, 15000, "migration banner");
      await evaluate(`(() => { const b = document.querySelector('aside[data-editor-panel] [data-migration-import]'); if (b) b.click(); return !!b; })()`);
      await waitFor(`!!document.querySelector('aside[data-editor-panel] [data-migration="migrated"]')`, 15000, "migrated banner");
      const classicAfter = await evaluate(`localStorage.getItem(${JSON.stringify(CLASSIC_KEY(id))})`);
      const imported = await evaluate(`(() => { try { const d = JSON.parse(localStorage.getItem(${JSON.stringify(DRAFT_KEY(id))}) || "null"); return d && d.couple ? d.couple.groom : null; } catch { return null; } })()`);
      record(id, "migration", classicAfter === seedClassic && imported === seedGroom, `classic ${classicAfter === seedClassic ? "intact" : "CHANGED"}, imported "${imported}"`);
    } catch (error) {
      record(id, "migration", false, String(error).slice(0, 110));
    } finally {
      await evaluate(`(() => {
        const restore = (key, value) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* ignore */ } };
        restore(${JSON.stringify(CLASSIC_KEY(id))}, ${JSON.stringify(classicOriginal)});
        restore(${JSON.stringify(DRAFT_KEY(id))}, ${JSON.stringify(original)});
        return true;
      })()`).catch(() => {});
    }
  } catch (error) {
    record(id, "editor", false, String(error).slice(0, 120));
  }
}

// ---- mobile pass (390x844) -------------------------------------------------
const mobile = {};
async function testMobile(id) {
  try {
    await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await goto(`${BASE}/editor/html/${id}`);
    await waitEditor();
    // Rail hidden, bottom tab bar visible, no horizontal overflow.
    const layout = await evaluate(`(() => {
      const navs = Array.from(document.querySelectorAll('nav[aria-label="Editor sections"]'));
      const visibleNavs = navs.filter((n) => n.getClientRects().length > 0).length;
      const aside = document.querySelector("aside[data-editor-panel]");
      const asideShown = !!(aside && aside.getClientRects().length > 0);
      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      return { visibleNavs, asideShown, overflow };
    })()`);
    // Tapping a tab opens the bottom edit sheet with the panel inside.
    await evaluate(`(() => {
      const nav = Array.from(document.querySelectorAll('nav[aria-label="Editor sections"]')).find((n) => n.getClientRects().length > 0);
      const b = nav && Array.from(nav.querySelectorAll("button")).find((x) => x.textContent.toLowerCase().indexOf("contents") >= 0);
      if (b) b.click();
      return !!b;
    })()`);
    await waitFor(`!!document.querySelector("[data-editor-sheet]")`, 8000, "mobile edit sheet");
    const viewport = await waitFor(
      `(() => { const f = [...document.querySelectorAll("iframe")].find((x) => (x.getAttribute("src") || "").includes("/preview")); if (!f || !f.contentWindow) return null; return { w: f.contentWindow.innerWidth, h: f.contentWindow.innerHeight }; })()`,
      20000,
      "mobile preview viewport",
    );
    const problems = [];
    if (viewport.w !== 390 || viewport.h !== 844) problems.push(`viewport ${viewport.w}x${viewport.h}`);
    if (layout.visibleNavs !== 1) problems.push(`visibleNavs ${layout.visibleNavs}`);
    if (layout.asideShown) problems.push("desktop panel visible");
    if (layout.overflow > 1) problems.push(`h-overflow ${layout.overflow}px`);
    mobile[id] = problems.length ? `FAIL (${problems.join(", ")})` : "PASS";
  } catch (error) {
    mobile[id] = `FAIL (${String(error).slice(0, 60)})`;
  } finally {
    await send("Emulation.clearDeviceMetricsOverride");
  }
}

// ---- run ------------------------------------------------------------------
try {
  await connect();
  for (const id of ids) {
    await testTemplate(id);
    console.log(`tested ${id}`);
  }
  for (const id of MOBILE_IDS.filter((item) => ids.includes(item))) {
    await testMobile(id);
    console.log(`tested mobile ${id}`);
  }
} finally {
  cleanup();
}

// ---- report ---------------------------------------------------------------
const columns = ["editor", "sections", "specific", "defaults", "edit", "previewRoute", "previewDom", "persist", "isolation", "migration"];
const header = ["TEMPLATE".padEnd(14), ...columns.map((c) => c.padEnd(13)), "MOBILE"].join(" ");
console.log(`\n${header}`);
console.log("-".repeat(header.length));
for (const row of results) {
  console.log([row.id.padEnd(14), ...columns.map((c) => String(row.checks[c]).padEnd(13)), mobile[row.id] ?? "-"].join(" "));
}
const failed = results.filter((row) => row.failed);
console.log(`\n${results.length - failed.length}/${results.length} templates passed${failed.length ? `; failed: ${failed.map((row) => row.id).join(", ")}` : ""}`);
process.exitCode = failed.length ? 1 : 0;
