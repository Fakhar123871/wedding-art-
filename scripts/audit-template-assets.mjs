/**
 * Read-only asset audit for every HTML template (Phase 3.3).
 *
 * Scans index.html, its CSS files and its JS files for local asset
 * references (src/href, url(...), and quoted asset paths) and checks each
 * one exists on disk. Also checks the card assets the site uses (cover,
 * card-cover, card-scene, trailer).
 *
 * Absolute paths ("/audio/x.wav") resolve under public/; relative paths
 * resolve against the file that references them.
 *
 * Run: node scripts/audit-template-assets.mjs
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const templatesDir = path.join(root, "public", "templates");
const publicDir = path.join(root, "public");
const ASSET_EXT = /\.(wav|mp3|ogg|m4a|png|jpe?g|webp|svg|gif|mp4|webm|woff2?|ttf|otf|eot|json|css|js)([?#].*)?$/i;
const CARD_ASSETS = ["cover.png", "card-cover.png", "card-scene.png", "trailer.mp4"];

const isLocal = (ref) =>
  ref &&
  !/^(https?:)?\/\//i.test(ref) &&
  !/^(data|mailto|tel|javascript|blob):/i.test(ref) &&
  ref.trim() !== "" &&
  !ref.startsWith("#") &&
  !ref.includes("${") &&
  !ref.startsWith("%23");

const clean = (ref) => ref.trim().replace(/["']/g, "").split(/[?#]/)[0];

const collectFromText = (text) => {
  const refs = new Set();
  for (const match of text.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/g)) refs.add(match[1]);
  for (const match of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) refs.add(match[1]);
  for (const match of text.matchAll(/["']([^"'\s]+\/[^"'\s]*)["']/g)) {
    if (ASSET_EXT.test(match[1])) refs.add(match[1]);
  }
  return [...refs].filter(isLocal).map(clean);
};

const exists = (fromDir, ref) => {
  const target = ref.startsWith("/") ? path.join(publicDir, ref) : path.resolve(fromDir, ref);
  return fs.existsSync(target);
};

let totalMissing = 0;
const ids = fs
  .readdirSync(templatesDir)
  .filter((id) => fs.existsSync(path.join(templatesDir, id, "index.html")))
  .sort();

for (const id of ids) {
  const dir = path.join(templatesDir, id);
  const missing = new Set();

  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  for (const ref of collectFromText(html)) {
    if (!exists(dir, ref)) missing.add(ref);
    if (ref.endsWith(".css")) {
      const cssFile = path.join(dir, ref);
      if (fs.existsSync(cssFile)) {
        const css = fs.readFileSync(cssFile, "utf8");
        for (const cssRef of collectFromText(css)) {
          if (!exists(path.dirname(cssFile), cssRef)) missing.add(`${ref} -> ${cssRef}`);
        }
      }
    }
    if (ref.endsWith(".js")) {
      const jsFile = path.join(dir, ref);
      if (fs.existsSync(jsFile)) {
        const js = fs.readFileSync(jsFile, "utf8");
        for (const jsRef of collectFromText(js)) {
          if (!exists(dir, jsRef)) missing.add(`${ref} -> ${jsRef}`);
        }
      }
    }
  }

  // Fonts referenced by CSS are already covered above (url(...) in CSS).

  const missingCards = CARD_ASSETS.filter((asset) => !fs.existsSync(path.join(dir, asset)));
  totalMissing += missing.size;
  const report = missing.size || missingCards.length
    ? `missing: [${[...missing].join(", ")}] cards: [${missingCards.join(", ")}]`
    : "all assets present";
  console.log(`${id}: ${report}`);
}

console.log(`\n${ids.length} templates audited, ${totalMissing} missing referenced assets`);
