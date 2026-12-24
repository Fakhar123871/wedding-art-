/**
 * Generates the Haveli per-section emblems (original line art, gold on
 * transparent). Each invitation section gets its own emblem file so no
 * artwork is reused across unrelated sections.
 *
 * Run: node scripts/generate-haveli-emblems.mjs
 */
import fs from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "public", "templates", "haveli", "art");
fs.mkdirSync(outDir, { recursive: true });

const wrap = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#c9a24a" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>\n`;

const emblems = {
  // Couple page: a medallion monogram.
  names: `<circle cx="32" cy="32" r="17"/><circle cx="32" cy="32" r="12" stroke-opacity=".5"/><path d="M32 22l3.4 6.6L42 32l-6.6 3.4L32 42l-3.4-6.6L22 32l6.6-3.4Z"/><circle cx="32" cy="32" r="1.6" fill="#c9a24a" stroke="none"/>`,
  // Message page: an envelope with a small blossom.
  message: `<rect x="12" y="19" width="40" height="27" rx="3"/><path d="M13 21l19 15 19-15"/><path d="M32 10c2 2.6 2 5.4 0 8-2-2.6-2-5.4 0-8Z"/><path d="M28 14c-2.6 2-4.6 4.4-5 7.4M36 14c2.6 2 4.6 4.4 5 7.4" stroke-opacity=".6"/>`,
  // Mehndi: a dholki drum with sticks.
  mehndi: `<path d="M16 26v13c0 4 7.2 7 16 7s16-3 16-7V26"/><ellipse cx="32" cy="26" rx="16" ry="6.5"/><path d="M16 32c0 4 7.2 7 16 7s16-3 16-7" stroke-opacity=".55"/><path d="M10 18l9 6M54 18l-9 6"/>`,
  // Baraat: a heart with sparkles.
  baraat: `<path d="M32 50S12 38.6 12 27.4C12 21 16.6 17 22 17c4 0 7.4 2.4 10 6 2.6-3.6 6-6 10-6 5.4 0 10 4 10 10.4C52 38.6 32 50 32 50Z"/><path d="M50 12l1.6 4 4 1.6-4 1.6L50 23l-1.6-3.8-4-1.6 4-1.6Z" stroke-opacity=".7"/><path d="M14 14l1 2.4 2.4 1-2.4 1L14 21l-1-2.6-2.4-1 2.4-1Z" stroke-opacity=".5"/>`,
  // Walima: a covered serving dish.
  walima: `<ellipse cx="32" cy="47" rx="22" ry="5"/><path d="M18 47c0-8 6.3-14 14-14s14 6 14 14"/><path d="M32 33v-6"/><circle cx="32" cy="24" r="3.4"/><path d="M26 29h12M14 52h36" stroke-opacity=".55"/>`,
  // Save the date: a calendar.
  calendar: `<rect x="12" y="16" width="40" height="36" rx="3"/><path d="M12 26h40M22 12v8M42 12v8"/><g fill="#c9a24a" stroke="none"><circle cx="22" cy="35" r="1.7"/><circle cx="32" cy="35" r="1.7"/><circle cx="42" cy="35" r="1.7"/><circle cx="22" cy="43" r="1.7"/><circle cx="32" cy="43" r="1.7"/><circle cx="42" cy="43" r="1.7"/></g>`,
  // Countdown: an hourglass.
  countdown: `<path d="M20 10h24M20 54h24"/><path d="M22 10c0 10 8 14 10 18 2-4 10-8 10-18M22 54c0-10 8-14 10-18 2 4 10 8 10 18"/><path d="M26 52c0-5 4-7 6-9 2 2 6 4 6 9" fill="#c9a24a" fill-opacity=".25"/>`,
  // Contacts: a phone.
  contacts: `<path d="M22 12h14a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4Z" transform="translate(-2)"/><path d="M29 46h6" stroke-opacity=".6"/><path d="M44 22c4 4 4 12 0 16M49 17c7 7 7 22 0 29" stroke-opacity=".55"/>`,
  // Wishes: a star in a circle.
  wishes: `<circle cx="32" cy="32" r="18"/><path d="M32 18l4 9.4 10 .9-7.6 6.6 2.3 9.8L32 39.6l-8.7 5.1 2.3-9.8-7.6-6.6 10-.9Z"/>`,
  // Dua: a crescent and star.
  dua: `<path d="M38 12a20 20 0 1 0 0 40 16 16 0 1 1 0-40Z"/><path d="M45 26l1.8 4.4 4.4 1.8-4.4 1.8L45 38l-1.8-4-4.4-1.8 4.4-1.8Z"/>`,
  // Any other function: a generic arch lantern.
  event: `<path d="M26 14h12l-2 6h-8Z"/><path d="M24 22h16v22a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6Z"/><path d="M28 30h8v10h-8Z" stroke-opacity=".6"/><path d="M32 10v4M20 52h24" stroke-opacity=".6"/>`,
};

for (const [key, body] of Object.entries(emblems)) {
  fs.writeFileSync(path.join(outDir, `em-${key}.svg`), wrap(body));
}
console.log(`${Object.keys(emblems).length} emblems written to ${path.relative(process.cwd(), outDir)}/`);
