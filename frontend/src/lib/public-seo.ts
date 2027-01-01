import { routing } from '@/i18n/routing';
import { withoutBrandSuffix } from '@ensotek/core/seo-title';
import { SITE_URL, API_BASE_URL } from './utils';
import { cache } from 'react';
import { notFound, permanentRedirect } from 'next/navigation';

export function publicUrl(locale: string, path: string): string {
  const [segment, ...rest] = path.replace(/^\//, '').split('/');
  const key = segment ? `/${segment}` : '/';
  const mapping = (routing.pathnames as Record<string, string | Record<string, string>>)[key];
  const localized = typeof mapping === 'string' ? mapping : mapping?.[locale] ?? key;
  return `${SITE_URL}/${locale}${localized === '/' ? '' : localized}${rest.length ? '/' + rest.join('/') : ''}`;
}
const BRAND = 'Ensotek';
/** Düzen şablonu sona markayı ekler; adında marka zaten geçen başlık şablonsuz basılır, ek iki kez yazılmaz. */
export function pageTitle(title: string): string | { absolute: string } {
  const clean = withoutBrandSuffix(title, [BRAND]);
  return clean.toLocaleLowerCase('en').includes(BRAND.toLowerCase()) ? { absolute: clean } : clean;
}
export type PublicRecord = { id: string; slug: string; updated_at?: string; locale?: string; };
export type PublicSection = 'products' | 'gallery' | 'blog';
export const publicRecords = cache(async (section: PublicSection, locale: string): Promise<PublicRecord[]> => {
  const endpoints = section === 'products' ? ['products?item_type=product&is_active=1', 'products?item_type=sparepart&is_active=1'] : section === 'gallery' ? ['galleries?is_active=true'] : ['custom-pages?module_key=blog&is_published=1'];
  // Ürün ve galeri uçları tek yanıtta en çok 100 kayıt verir; daha büyük sayfa boyu 101. kaydı düşürür.
  const PAGE = 100;
  const groups = await Promise.all(endpoints.map(async endpoint => {
    const rows: PublicRecord[] = [];
    for (let offset = 0; ; offset += PAGE) {
      const res = await fetch(`${API_BASE_URL}/${endpoint}&locale=${locale}&limit=${PAGE}&offset=${offset}`, { next: { revalidate: 300 }, headers: {'Accept-Language': locale, 'x-locale': locale} });
      if (!res.ok) throw new Error(`Public inventory ${section}: ${res.status}`);
      const data = await res.json();
      const batch: PublicRecord[] = Array.isArray(data) ? data : data.items ?? [];
      // Backend cevirisi olmayan kayitlarda varsayilan dile (tr) duser ve `locale` alaninda gercek dili bildirir.
      // Sitemap/hreflang/liste yalnizca istenen dilde gercekten var olan kayitlari icermeli.
      rows.push(...batch.filter(item => item.slug && (!item.locale || item.locale === locale)));
      if (batch.length < PAGE) break;
    }
    return rows;
  }));
  return [...new Map(groups.flat().map(item => [item.id, item])).values()];
});
export async function recordLanguages(section: PublicSection, id: string) {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    const row = (await publicRecords(section, locale)).find(item => item.id === id);
    if (row) languages[locale] = publicUrl(locale, `/${section}/${encodeURIComponent(row.slug)}`);
  }
  if (languages.tr) languages['x-default'] = languages.tr;
  return languages;
}

/** Adı değişen sayfaların eski adresleri; yalnız eski adreste kayıt kalmayınca kullanılır. */
const RENAMED_SLUGS: Partial<Record<PublicSection, Record<string, string>>> = {
  products: { 'hava-girisi': 'hava-giris-panjuru' },
};

/** Slug baska bir dile aitse ayni icerik kimliginin istenen dildeki adresine kalici yonlendirir; karsiligi yoksa 404. */
export async function redirectToLocalizedSlugOrNotFound(section: PublicSection, slug: string, locale: string): Promise<never> {
  const current = await publicRecords(section, locale);
  const renamed = current.find((row) => row.slug === RENAMED_SLUGS[section]?.[slug]);
  if (renamed) permanentRedirect(publicUrl(locale, `/${section}/${encodeURIComponent(renamed.slug)}`).replace(SITE_URL, ''));
  for (const other of routing.locales) {
    if (other === locale) continue;
    const original = (await publicRecords(section, other)).find((row) => row.slug === slug);
    const translated = original && current.find((row) => row.id === original.id);
    if (translated && translated.slug !== slug) permanentRedirect(publicUrl(locale, `/${section}/${encodeURIComponent(translated.slug)}`).replace(SITE_URL, ''));
  }
  notFound();
}
