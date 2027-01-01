import type { ComponentProps } from 'react';
import { Link } from '@/i18n/navigation';
import { publicUrl } from '@/lib/public-seo';

type BreadcrumbItem = {
  label: string;
  href?: ComponentProps<typeof Link>['href'];
};

function toAbsoluteUrl(href: NonNullable<BreadcrumbItem['href']>, locale: string): string {
  if (typeof href === 'string') {
    if (/^https?:\/\//i.test(href)) return href;
    return publicUrl(locale, href);
  }

  const slug = 'params' in href && href.params && 'slug' in href.params ? String(href.params.slug) : '';
  return publicUrl(locale, String(href.pathname).replace('[slug]', encodeURIComponent(slug)));
}

export function Breadcrumbs({ items, locale }: { items: BreadcrumbItem[]; locale: string }) {
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: toAbsoluteUrl(item.href, locale) } : {}),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />
      <nav aria-label="Breadcrumb" className="mb-8 text-xs uppercase tracking-[0.2em] text-(--silver)">
        <ol className="flex flex-wrap items-center gap-2">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li key={`${item.label}-${index}`} className="flex items-center gap-2">
                {item.href && !isLast ? (
                  <Link href={item.href} locale={locale} className="hover:text-(--cyan) transition-colors">
                    {item.label}
                  </Link>
                ) : (
                  <span className={isLast ? 'text-(--white)' : ''}>{item.label}</span>
                )}
                {!isLast && <span aria-hidden="true">/</span>}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
