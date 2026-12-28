export const SLUG_MIN = 3;
export const SLUG_MAX = 60;

/** Top-level routes/names that must not be used as custom slugs. */
export const RESERVED_SLUGS = new Set([
  "admin", "api", "dashboard", "editor", "engagement", "gallery", "how-it-works",
  "invitation", "login", "pricing", "privacy", "refund-policy", "services", "signature",
  "signup", "terms", "templates", "about", "contact", "faqs", "i", "invite", "p",
  "_next", "favicon.ico", "robots.txt", "sitemap.xml",
]);

export function normalizeSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, SLUG_MAX);
}

export function validateSlug(value: string): { ok: true; slug: string } | { ok: false; slug: string; reason: string } {
  const slug = normalizeSlug(value);
  if (!slug) return { ok: false, slug, reason: "Enter a custom URL slug." };
  if (slug.length < SLUG_MIN) return { ok: false, slug, reason: `Slug must be at least ${SLUG_MIN} characters.` };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return { ok: false, slug, reason: "Use letters, numbers and hyphens only." };
  if (RESERVED_SLUGS.has(slug)) return { ok: false, slug, reason: "This URL is reserved. Please choose another." };
  return { ok: true, slug };
}

export function slugToUrl(origin: string, slug: string): string {
  const base = origin.replace(/\/$/, "");
  return slug ? `${base}/${slug}` : base;
}
