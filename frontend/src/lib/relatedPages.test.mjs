import { expect, test } from 'bun:test';
import { relatedPages } from './relatedPages';

for (const locale of ['tr', 'en']) {
  test(locale + ' selection links connect the calculator and project pages', () => {
    const paths = key => relatedPages(key, locale).map(link => link.path);
    expect(paths('guide')).toContain('/hesap-makinesi');
    expect(paths('calculator')).toContain('/blog/[slug]');
    expect(paths('references')).toContain('/gallery/[slug]');
    expect(paths('contact')).toContain('/references');
    expect(paths('tower')).toContain('/hesap-makinesi');
    expect(paths('guide')).toContain('/products');
    expect(paths('gallery')).toContain('/references');
    for (const key of ['guide', 'calculator', 'references', 'gallery', 'contact', 'products', 'data', 'tower', 'part']) {
      const links = relatedPages(key, locale);
      for (const link of links) {
        expect(link.label.length).toBeGreaterThan(5);
        if (link.path.includes('[slug]')) expect(link.slug).toBeTruthy();
      }
    }
  });
}
