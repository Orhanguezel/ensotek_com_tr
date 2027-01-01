export function datasheetUrl(slug: string, locale: string): string {
  return `/datasheets/${encodeURIComponent(slug)}.pdf?locale=${encodeURIComponent(locale)}`;
}
