import type { Product } from './api';
import { API_BASE_URL } from './utils';

async function fetchByItemType(slug: string, locale: string, itemType: 'product' | 'sparepart'): Promise<Product | null> {
  const res = await fetch(
    `${API_BASE_URL}/products/by-slug/${encodeURIComponent(slug)}?item_type=${itemType}&locale=${encodeURIComponent(locale)}`,
    { next: { revalidate: 3600 } },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Product API: ${res.status}`);
  return res.json();
}

export async function fetchProduct(slug: string, locale: string): Promise<Product | null> {
  const product = await fetchByItemType(slug, locale, 'product');
  if (product) return product;
  return fetchByItemType(slug, locale, 'sparepart');
}
