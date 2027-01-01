type Topic = 'tower' | 'part' | 'products' | 'guide' | 'data' | 'references' | 'calculator' | 'contact' | 'gallery';

export function relatedPages(topic: Topic, locale: string) {
  const en = locale === 'en';
  const calculator = { path: '/hesap-makinesi', label: en ? 'Estimate cooling capacity' : 'Soğutma kapasitesini hesaplayın' } as const;
  const data = { path: '/blog/[slug]', slug: en ? 'required-data-for-cooling-tower-selection' : 'kule-secimi-icin-gerekli-bilgiler', label: en ? 'Data needed for tower selection' : 'Kule seçimi için gerekli bilgiler' } as const;
  const projects = { path: '/gallery/[slug]', slug: en ? 'field-installations' : 'saha-uygulamalari', label: en ? 'See site installations' : 'Saha uygulamalarını inceleyin' } as const;
  const open = { path: '/gallery/[slug]', slug: en ? 'open-circuit-cooling-towers' : 'acik-devre-sogutma-kuleleri', label: en ? 'Open-circuit cooling tower photos' : 'Açık devre kule fotoğrafları' } as const;
  const references = { path: '/references', label: en ? 'Customer references' : 'Müşteri referansları' } as const;
  const contact = { path: '/contact', label: en ? 'Contact the technical team' : 'Teknik ekiple iletişime geçin' } as const;
  const products = { path: '/products', label: en ? 'Compare tower models' : 'Kule modellerini karşılaştırın' } as const;
  const basics = { path: '/blog/[slug]', slug: en ? 'what-is-a-cooling-tower-types-and-how-it-works' : 'su-sogutma-kulesi-temelleri', label: en ? 'How cooling towers work' : 'Su soğutma kulesi nasıl çalışır?' } as const;
  const features = { path: '/blog/[slug]', slug: en ? 'features-of-ensotek-cooling-towers' : 'ensotek-sogutma-kulelerinin-ozellikleri', label: en ? 'Materials and fill options' : 'Malzeme ve dolgu seçenekleri' } as const;
  return {
    products: [open, calculator, data],
    tower: [calculator, data, basics, projects],
    part: [features, products, contact],
    guide: [data, calculator, products],
    data: [calculator, contact],
    calculator: [data, products],
    references: [projects, open, contact],
    gallery: [references, products, contact],
    contact: [data, calculator, references],
  }[topic];
}

export type { Topic };
