import { afterEach, expect, mock, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { datasheetUrl } from './datasheetUrl';

mock.module('@/lib/utils', () => ({ API_BASE_URL: 'https://api.invalid/api', SITE_URL: 'https://site.invalid' }));
mock.module('@/i18n/server', () => ({ fetchSetting: async () => ({ value: {} }) }));
const original = globalThis.fetch;
afterEach(() => { globalThis.fetch = original; });

test('public PDF bypasses the backend prefix and locale proxy', () => {
  expect(datasheetUrl('soğutma', 'tr')).toBe('/datasheets/so%C4%9Futma.pdf?locale=tr');
  expect(readFileSync(new URL('../../next.config.ts', import.meta.url), 'utf8')).toContain("source: '/datasheets/:slug.pdf', destination: '/api/datasheets/:slug'");
});

for (const kind of ['product', 'sparepart', 'missing', 'error']) {
  test('datasheet lookup ' + kind, async () => {
    const { GET } = await import('../app/api/datasheets/[slug]/route');
    const calls = [];
    globalThis.fetch = async url => {
      const type = new URL(url).searchParams.get('item_type');
      calls.push(type);
      if (kind === 'error') return new Response(null, { status: 503 });
      if (type !== kind) return new Response(null, { status: 404 });
      return Response.json({ title: 'Nozul', slug: 'nozul' });
    };
    const response = await GET(new Request('https://site.invalid/api/datasheets/nozul?locale=tr'), { params: Promise.resolve({ slug: 'nozul' }) });
    expect(calls).toEqual(['sparepart', 'missing'].includes(kind) ? ['product', 'sparepart'] : ['product']);
    if (kind === 'missing' || kind === 'error') {
      expect(response.status).toBe(kind === 'missing' ? 404 : 502);
      return;
    }
    expect(response.headers.get('content-type')).toBe('application/pdf');
    const pdf = await response.text();
    expect(pdf.startsWith('%PDF-')).toBe(true);
    expect(pdf).toContain('Nozul');
    expect(pdf).not.toContain('FRP / CTP composite body');
    expect(pdf.trimEnd().endsWith('%%EOF')).toBe(true);
  });
}

test('invalid language and path cannot reach the product API', async () => {
  const { GET } = await import('../app/api/datasheets/[slug]/route');
  globalThis.fetch = () => { throw new Error('unexpected network request'); };
  for (const [slug, locale] of [['nozul', 'unsupported'], ['..', 'tr'], ['one/two', 'en']]) {
    const response = await GET(new Request('https://site.invalid/api/datasheets/demo?locale=' + locale), { params: Promise.resolve({ slug }) });
    expect(response.status).toBe(400);
  }
});
