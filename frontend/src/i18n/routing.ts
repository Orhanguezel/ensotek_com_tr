import { defineRouting } from 'next-intl/routing';
import { AVAILABLE_LOCALES, FALLBACK_LOCALE } from './locales';

export const routing = defineRouting({
  locales: AVAILABLE_LOCALES as [string, ...string[]],
  defaultLocale: FALLBACK_LOCALE,
  localePrefix: 'always',
  // hreflang tek kaynaktan gelir: sayfa metadata'sı ve sitemap. Ara katman kısa adı çevirmeden yanlış adres yazar.
  alternateLinks: false,
  pathnames: {
    '/': '/',
    '/about': {
      tr: '/kurumsal',
      en: '/about',
    },
    '/blog': '/blog',
    '/blog/[slug]': '/blog/[slug]',
    '/contact': {
      tr: '/iletisim',
      en: '/contact',
    },
    '/offer': {
      tr: '/teklif-al',
      en: '/offer',
    },
    '/gallery': {
      tr: '/galeri',
      en: '/gallery',
    },
    '/gallery/[slug]': {
      tr: '/galeri/[slug]',
      en: '/gallery/[slug]',
    },
    '/products': {
      tr: '/urunler',
      en: '/products',
    },
    '/products/[slug]': {
      tr: '/urunler/[slug]',
      en: '/products/[slug]',
    },
    '/references': {
      tr: '/referanslar',
      en: '/references',
    },
    '/hesap-makinesi': {
      tr: '/hesap-makinesi',
      en: '/capacity-calculator',
    },
  },
});

export type Locale = (typeof routing.locales)[number];
