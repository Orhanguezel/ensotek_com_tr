import { RelatedPages } from '@/components/patterns/RelatedPages';
import { specificationLabel } from '@/lib/specificationLabel';
import { pageTitle, publicUrl, recordLanguages, redirectToLocalizedSlugOrNotFound } from '@/lib/public-seo';
import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { hasLocale } from '@/i18n/locales';
import { notFound, permanentRedirect } from 'next/navigation';
import { fetchProduct } from '@/lib/fetchProduct';
import { SITE_URL, resolvePublicAssetUrl } from '@/lib/utils';
import { Link } from '@/i18n/navigation';
import { ArrowLeft } from 'lucide-react';
import type { Product } from '@/lib/api';
import { productFaqSchema } from '@ensotek/core/product-faq';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { DatasheetRequestButton } from '@/components/products/DatasheetRequestButton';
import { ProductGallery } from '@/components/products/ProductGallery';

/**
 * Fiyat ve yorum yayınlanmadığı için Product işareti kullanılmaz: Google bu alanlardan en az birini zorunlu tutar
 * ve eksik olduğunda sayfayı hatalı sayar. Sayfa, tanıttığı ürünle birlikte WebPage olarak bildirilir.
 */
function jsonLdProductPage(product: Product, locale: string, slug: string) {
  const image = product.image_url
    ? product.image_url.startsWith('http')
      ? product.image_url
      : `${SITE_URL}${product.image_url.startsWith('/') ? '' : '/'}${product.image_url}`
    : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: product.title,
    description: product.meta_description ?? product.summary ?? undefined,
    primaryImageOfPage: image ? { '@type': 'ImageObject', url: image } : undefined,
    url: publicUrl(locale, `/products/${encodeURIComponent(slug)}`),
    inLanguage: locale,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    publisher: { '@id': `${SITE_URL}/#org` },
    about: { '@type': 'Thing', name: product.title },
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
  const schemas = [jsonLdProductPage(product, locale, slug), productFaqSchema(product.content ?? product.description)].filter((schema) => schema !== null);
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
            locale={locale}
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

          <div className="mb-10 flex flex-wrap gap-3">
            <Link href="/offer" locale={locale} className="btn-fill">
              {locale === 'tr' ? 'Teklif isteyin' : 'Request a quote'}
            </Link>
            <DatasheetRequestButton locale={locale} productTitle={product.title} productSlug={slug} />
          </div>

          {cover && (
            <ProductGallery hero={cover} thumbs={thumbs} alt={product.alt ?? product.title} />
          )}

          {(product.content ?? product.description) && (
            <div
              className="prose-themed max-w-4xl"
              dangerouslySetInnerHTML={{ __html: (product.content ?? product.description ?? '') }}
            />
          )}
          {hasSpecs && (
            <dl className="mt-12 border border-(--color-border)">
              {Object.entries(product.specifications!).map(([key, value], index) => (
                <div
                  key={key}
                  className={`grid gap-3 border-b border-(--color-border) px-5 py-4 last:border-b-0 md:grid-cols-[220px_1fr] ${index % 2 === 0 ? 'bg-(--panel)' : 'bg-transparent'}`}
                >
                  <dt className="text-xs font-semibold uppercase tracking-wider text-(--cyan)">{specificationLabel(key, locale)}</dt>
                  <dd className="text-sm text-(--mist)">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
      <RelatedPages topic={product.item_type === 'sparepart' ? 'part' : 'tower'} locale={locale} />
    </div>
  );
}
