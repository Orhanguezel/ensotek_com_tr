import { fetchProduct } from '@/lib/fetchProduct';
import { AVAILABLE_LOCALES } from '@/i18n/locales';
import { fetchSetting } from '@/i18n/server';
import type { ContactInfo, Product } from '@/lib/api';
import { SITE_URL } from '@/lib/utils';
import { buildDatasheetPdf } from '@/lib/datasheet-pdf';

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = new URL(req.url).searchParams.get('locale') || 'tr';
  if (!AVAILABLE_LOCALES.includes(locale) || !slug || /[/\\]/.test(slug) || slug === '.' || slug === '..') {
    return Response.json({ error: 'invalid_request' }, { status: 400 });
  }
  let product: Product | null;
  try {
    product = await fetchProduct(slug, locale);
  } catch {
    return Response.json({ error: 'product_unavailable' }, { status: 502 });
  }
  if (!product) return Response.json({ error: 'not_found' }, { status: 404 });
  const setting = await fetchSetting('contact_info', locale, { revalidate: 3600 });
  const contact = (setting?.value && typeof setting.value === 'object' ? setting.value : {}) as ContactInfo;
  const pdf = await buildDatasheetPdf(product, locale, contact, new URL(SITE_URL).host);
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(slug)}-datasheet.pdf"`,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
