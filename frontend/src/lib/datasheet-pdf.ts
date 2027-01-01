import { specificationLabel } from '@/lib/specificationLabel';
import { join } from 'node:path';
import PDFDocument from 'pdfkit';
import type { ContactInfo } from '@/lib/api';

type DatasheetProduct = {
  title: string;
  slug: string;
  product_code?: string | null;
  summary?: string | null;
  description?: string | null;
  specifications?: Record<string, unknown> | null;
};

function clean(value: unknown): string {
  return String(value ?? '').replace(/<[^>]*>/g, ' ').normalize('NFC').replace(/\s+/g, ' ').trim();
}

export function buildDatasheetPdf(product: DatasheetProduct, locale: string, contact: ContactInfo, website: string): Promise<Buffer> {
  const labels = locale === 'tr'
    ? { title: 'Teknik Bilgi Föyü', code: 'Model Kodu', desc: 'Açıklama', specs: 'Teknik Özellikler', contact: 'İletişim', inquiry: 'Teknik bilgiler için iletişime geçin.' }
    : { title: 'Technical Datasheet', code: 'Model Code', desc: 'Description', specs: 'Technical Specifications', contact: 'Contact', inquiry: 'Contact us for technical specifications.' };
  const title = clean(product.title);
  const company = clean(contact.company_name) || website;
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4', margin: 48, font: join(process.cwd(), 'public', 'NotoSans-Regular.ttf'),
      info: { Title: title, Author: company },
    });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const accent = '#006F80';
    const ink = '#16344B';
    function section(label: string) {
      if (doc.y + 75 > doc.page.height - doc.page.margins.bottom) doc.addPage();
      doc.moveDown().fontSize(14).fillColor(accent).text(label);
      doc.moveDown(0.25).fontSize(11).fillColor(ink);
    }

    doc.fontSize(12).fillColor(accent).text([company, labels.title].join('   /   '));
    doc.moveDown(0.5).fontSize(24).fillColor(ink).text(title);
    doc.fontSize(11).text([labels.code, clean(product.product_code || product.slug)].join('  ·  '));
    const description = clean(product.summary) || clean(product.description);
    if (description) {
      section(labels.desc);
      doc.text(description, { lineGap: 2 });
    }
    section(labels.specs);
    const specs = Object.entries(product.specifications ?? {});
    if (!specs.length) doc.text(labels.inquiry);
    for (const [key, value] of specs) doc.text([specificationLabel(clean(key), locale), clean(value)].join('  ·  '), { paragraphGap: 4 });
    section(labels.contact);
    doc.text([contact.email, contact.phone, website].map(clean).filter(Boolean).join('   |   '));
    doc.end();
  });
}
