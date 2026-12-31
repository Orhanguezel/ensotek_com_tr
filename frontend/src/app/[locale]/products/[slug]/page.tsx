import { pageTitle, publicUrl, recordLanguages, redirectToLocalizedSlugOrNotFound } from '@/lib/public-seo';
import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { hasLocale } from '@/i18n/locales';
import { notFound, permanentRedirect } from 'next/navigation';
import { API_BASE_URL, SITE_URL, resolvePublicAssetUrl } from '@/lib/utils';
import { Link } from '@/i18n/navigation';
import { ArrowLeft } from 'lucide-react';
import type { Product } from '@/lib/api';
import { productFaqSchema } from '@ensotek/core/product-faq';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { DatasheetRequestButton } from '@/components/products/DatasheetRequestButton';
import { ProductGallery } from '@/components/products/ProductGallery';

async function fetchByItemType(slug: string, locale: string, itemType: 'product' | 'sparepart'): Promise<Product | null> {

    const res = await fetch(
      `${API_BASE_URL}/products/by-slug/${encodeURIComponent(slug)}?item_type=${itemType}&locale=${locale}`,
      { next: { revalidate: 3600 } },
    );
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Product API: ${res.status}`);
    return res.json();

}

async function fetchProduct(slug: string, locale: string): Promise<Product | null> {
  const product = await fetchByItemType(slug, locale, 'product');
  if (product) return product;
  return fetchByItemType(slug, locale, 'sparepart');
}

function jsonLdProduct(product: Product, locale: string, slug: string) {
  const image = product.image_url
    ? product.image_url.startsWith('http')
      ? product.image_url
      : `${SITE_URL}${product.image_url.startsWith('/') ? '' : '/'}${product.image_url}`
    : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.meta_description ?? product.summary ?? product.description ?? undefined,
    image,
    url: publicUrl(locale, `/products/${slug}`),
    brand: { '@type': 'Brand', name: 'Ensotek' },
    manufacturer: { '@type': 'Organization', name: 'Ensotek' },
    category: product.category?.name || undefined,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug: encodedSlug } = await params;
  const slug = decodeURIComponent(encodedSlug);
  const product = await fetchProduct(slug, locale);
  if (!product) return {};
  return {
    title: pageTitle(product.meta_title ?? product.title),
    description: product.meta_description ?? product.summary ?? product.description ?? undefined,
    alternates: {
      canonical: publicUrl(locale, `/products/${slug}`),
      languages: await recordLanguages('products', product.id),
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug: encodedSlug } = await params;
  const slug = decodeURIComponent(encodedSlug);
  if (!hasLocale(locale)) notFound();
  setRequestLocale(locale);

  const [product, t] = await Promise.all([
    fetchProduct(slug, locale),
    getTranslations({ locale, namespace: 'products' }),
  ]);

  if (!product) {
    // Baska dilin slug'i ise ayni urunun istenen dildeki adresine 308; karsiligi yoksa 404.
    await redirectToLocalizedSlugOrNotFound('products', slug, locale);
    return null;
  }
  if (product.slug && product.slug !== slug) {
    // Backend yabanci slug'i cozup istenen dilin kaydini dondurur; adres o dilin gercek slug'ina tasinir.
    permanentRedirect(publicUrl(locale, `/products/${encodeURIComponent(product.slug)}`).replace(SITE_URL, ''));
  }
  const schemas = [jsonLdProduct(product, locale, slug), productFaqSchema(product.content ?? product.description)].filter((schema) => schema !== null);
  const hasSpecs = product.specifications && Object.keys(product.specifications).length > 0;

  const heroImage = resolvePublicAssetUrl(product.image_url);
  const galleryThumbs = (product.images ?? [])
    .map((img) => resolvePublicAssetUrl(img))
    .filter((v): v is string => Boolean(v) && v !== heroImage);
  const fallbackHero = !heroImage ? galleryThumbs[0] : undefined;
  const cover = heroImage ?? fallbackHero;
  const thumbs = heroImage ? galleryThumbs : galleryThumbs.slice(1);

  return (
    <div className="pt-24">
      <script
        id={`jsonld-product-${slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas).replace(/</g, '\\u003c') }}
      />
      <div className="section-py">
        <div className="mx-auto max-w-4xl px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: locale === 'tr' ? 'Ana Sayfa' : 'Home', href: '/' },
              { label: t('backToList'), href: '/products' },
              { label: product.title, href: { pathname: '/products/[slug]', params: { slug } } },
            ]}
          />
          <Link
            href="/products"
            locale={locale}
            className="inline-flex items-center gap-2 text-xs text-(--silver) hover:text-(--cyan) transition-colors uppercase tracking-wider mb-10"
          >
            <ArrowLeft size={14} /> {t('backToList')}
          </Link>

          <span className="section-label-et">{t('detailLabel')}</span>
          <h1 className="section-title-et">{product.title}</h1>
          {product.summary && (
            <p className="section-subtitle-et mb-8">{product.summary}</p>
          )}

          {cover && (
            <ProductGallery hero={cover} thumbs={thumbs} alt={product.alt ?? product.title} />
          )}

          <div className="mb-10 flex flex-wrap gap-3">
            <DatasheetRequestButton locale={locale} productTitle={product.title} productSlug={slug} />
          </div>
          {(product.content ?? product.description) && (
            <div
              className="prose-themed max-w-4xl"
              dangerouslySetInnerHTML={{ __html: (product.content ?? product.description ?? '') }}
            />
          )}
          {hasSpecs && (
            <div className="mt-12 border border-(--color-border)">
              {Object.entries(product.specifications!).map(([key, value], index) => (
                <div
                  key={key}
                  className={`grid gap-3 border-b border-(--color-border) px-5 py-4 last:border-b-0 md:grid-cols-[220px_1fr] ${index % 2 === 0 ? 'bg-(--panel)' : 'bg-transparent'}`}
                >
                  <div className="text-xs font-semibold uppercase tracking-wider text-(--cyan)">{key}</div>
                  <div className="text-sm text-(--mist)">{value}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
