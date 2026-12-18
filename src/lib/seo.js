/**
 * Search-engine helpers shared by <Seo> and the pages: the shop's public
 * address, absolute links, breadcrumbs for Google and short descriptions.
 * Addresses use VITE_SITE_URL (the shop's public address, e.g.
 * https://vastranchalstudio.com) so previews and canonicals never point at
 * a preview deploy; in development it falls back to this browser's origin.
 */
export const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(
  /\/$/,
  '',
);
export const absolute = (path = '/') => (/^https?:/.test(path) ? path : `${SITE_URL}${path}`);

export const TAGLINE = "Women's Ethnic & Western Wear";

/** Home › Ethnic › Sarees, for Google's breadcrumb in results. */
export const breadcrumbs = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: absolute(item.path),
  })),
});

/** Cuts text to about one search-result line, at a word. */
export function snippet(text, max = 158) {
  const clean = String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, clean.lastIndexOf(' ', max - 1) || max - 1)}…`;
}
