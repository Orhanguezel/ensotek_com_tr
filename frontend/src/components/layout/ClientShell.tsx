'use client';

import dynamic from 'next/dynamic';

const ScrollToTop = dynamic(() => import('./ScrollToTop').then((m) => m.ScrollToTop), { ssr: false });
const WhatsAppFloating = dynamic(
  () => import('@/components/widgets/WhatsAppFloating').then((m) => m.WhatsAppFloating),
  { ssr: false },
);

export function ClientShell({ whatsappHref }: { whatsappHref: string }) {
  return (
    <>
      <WhatsAppFloating href={whatsappHref} />
      <ScrollToTop />
    </>
  );
}
