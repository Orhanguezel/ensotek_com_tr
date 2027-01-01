import { afterEach, expect, mock, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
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
    const pdf = Buffer.from(await response.arrayBuffer());
    expect(pdf.toString('latin1').startsWith('%PDF-')).toBe(true);
    const text = extract(pdf);
    expect(text).toContain('Nozul');
    expect(text).not.toContain('FRP / CTP composite body');
    expect(pdf.toString('latin1').trimEnd().endsWith('%%EOF')).toBe(true);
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

function extract(pdf) {
  return execFileSync('pdftotext', ['-', '-'], { input: pdf, encoding: 'utf8' });
}

test('Turkish text survives PDF extraction across pages', async () => {
  const { buildDatasheetPdf } = await import('./datasheet-pdf');
  const title = 'Su Dağıtım Sistemi';
  const pdf = await buildDatasheetPdf({
    title, slug: 'su-dagitim-sistemi',
    description: 'ÇĞİÖŞÜ çğıöşü Iı İi '.repeat(350) + 'Titreşim Şalteri',
    specifications: { sicaklikEsigi: '35 °C' },
  }, 'tr', { company_name: 'Örnek AŞ' }, 'site.invalid');
  const text = extract(pdf);
  expect(text.split('\f').filter(page => page.trim()).length).toBeGreaterThan(1);
  for (const phrase of [title, 'ÇĞİÖŞÜ çğıöşü Iı İi', 'Titreşim Şalteri', 'Sıcaklık eşiği', '35 °C', 'İletişim', 'Örnek AŞ']) {
    expect(text.replace(/\s+/g, ' ')).toContain(phrase);
  }
});

test('English labels and technical units survive extraction', async () => {
  const { buildDatasheetPdf } = await import('./datasheet-pdf');
  const text = extract(await buildDatasheetPdf({ title: 'Water Distribution', slug: 'water', summary: '10 m³/h' }, 'en', {}, 'site.invalid'));
  for (const phrase of ['Technical Datasheet', 'Water Distribution', '10 m³/h', 'Contact']) expect(text).toContain(phrase);
});

test('specification labels preserve model codes and localized keys', async () => {
  const { specificationLabel } = await import('./specificationLabel');
  expect(specificationLabel('baglanti', 'tr')).toBe('Bağlantı');
  expect(specificationLabel('cellType', 'en')).toBe('Cell type');
  expect(specificationLabel('CF-30', 'en')).toBe('CF-30');
  expect(specificationLabel('Güç', 'tr')).toBe('Güç');
});
