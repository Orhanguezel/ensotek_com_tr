import { expect, test } from 'bun:test';
import nextConfig from '../../next.config.ts';

const rules = await nextConfig.redirects();
const find = source => rules.find(rule => rule.source === source);

test('old addresses without a language reach the Turkish page permanently in one step', () => {
  expect(find('/')).toMatchObject({ destination: '/tr', permanent: true });
  expect(find('/products/:path*')).toMatchObject({ destination: '/tr/urunler/:path*', permanent: true });
  expect(find('/offer')).toMatchObject({ destination: '/tr/teklif-al', permanent: true });
  const sources = rules.map(rule => rule.source.replace('/:path*', ''));
  for (const rule of rules) {
    expect(rule.permanent).toBe(true);
    expect(sources).not.toContain(rule.destination.replace('/:path*', ''));
  }
  expect(new Set(sources).size).toBe(sources.length);
});
