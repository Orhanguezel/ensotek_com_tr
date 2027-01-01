import { ConsentPreferences } from '../../../../../packages/shared-ui/public/components/analytics/ConsentGate';
import { NewsletterForm } from '@/components/sections/NewsletterForm';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useLocale } from 'next-intl';
import { SiteLogo } from './SiteLogo';
import type { ContactInfo } from '@/lib/api';

import type { SocialLink } from '@/lib/social-links';

/** Kule serileri her sayfadan kendi adresine bağlanır. */
const FOOTER_PRODUCTS = [
  { key: 'singleCell', tr: 'acik-devre-sogutma-kuleleri-tek-hucre-ctp-serisi', en: 'open-circuit-cooling-towers-ctp-series' },
  { key: 'doubleCell', tr: 'acik-tip-su-sogutma-kuleleri-iki-hucreli-dctp-serisi', en: 'open-circuit-cooling-towers-double-cell-dctp-series' },
  { key: 'tripleCell', tr: 'uc-hucrelli-acik-tip-su-soğutma-kuleleri-tctp-serisi', en: 'high-performance-open-circuit-cooling-towers-tctp-series' },
  { key: 'closedCircuit', tr: 'kapali-tip-su-sogutma-kuleleri-cc-ctp-cc-dctp', en: 'closed-circuit-cooling-towers-cc-ctp-cc-dctp' },
] as const;

interface Props {
  contactInfo?: ContactInfo;
  socialLinks?: SocialLink[];
}

export function Footer({ contactInfo, socialLinks = [] }: Props) {
  const t = useTranslations('footer');
  const locale = useLocale();
  const year = new Date().getFullYear();

  const address = contactInfo?.address ?? t('address');
  const phone   = contactInfo?.phone   ?? t('phone');
  const phone2  = contactInfo?.phone_2;
  const email   = contactInfo?.email   ?? t('email');

  return (
    <footer className="footer-et">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="footer-top-et">
          {/* Brand column */}
          <div>
            <div className="mb-4">
              <Link href="/" locale={locale} className="flex w-[180px] items-center">
                <SiteLogo />
              </Link>
            </div>
            <p className="text-sm text-(--color-text-secondary) leading-relaxed max-w-xs">
              {t('description')}
            </p>
          </div>

          {/* Products */}
          <div>
            <h3 className="text-xs tracking-[3px] uppercase text-(--color-text-primary) mb-4 font-[family-name:var(--font-display)]">{t('products')}</h3>
            <ul className="space-y-2">
              {FOOTER_PRODUCTS.map(({ key: item, tr, en }) => (
                <li key={item}>
                  <Link href={{ pathname: '/products/[slug]', params: { slug: locale === 'en' ? en : tr } }} locale={locale} className="text-sm text-(--color-text-muted) hover:text-(--color-accent) transition-colors">
                    {t(`product.${item}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-xs tracking-[3px] uppercase text-(--color-text-primary) mb-4 font-[family-name:var(--font-display)]">{t('company')}</h3>
            <ul className="space-y-2">
              <li><Link href="/gallery" locale={locale} className="text-sm text-(--color-text-muted) hover:text-(--color-accent) transition-colors">{t('gallery')}</Link></li>
              <li><Link href="/references" locale={locale} className="text-sm text-(--color-text-muted) hover:text-(--color-accent) transition-colors">{t('references')}</Link></li>
              <li><Link href="/blog" locale={locale} className="text-sm text-(--color-text-muted) hover:text-(--color-accent) transition-colors">{t('blog')}</Link></li>
              <li><Link href="/contact" locale={locale} className="text-sm text-(--color-text-muted) hover:text-(--color-accent) transition-colors">{t('contact')}</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-xs tracking-[3px] uppercase text-(--color-text-primary) mb-4 font-[family-name:var(--font-display)]">{t('contactTitle')}</h3>
            <ul className="space-y-3 text-sm text-(--silver)">
              <li>{address}</li>
              <li>
                <a href={`tel:${phone.replace(/\s/g, '')}`} className="hover:text-(--color-accent) transition-colors">{phone}</a>
                {phone2 && (
                  <> / <a href={`tel:${phone2.replace(/\s/g, '')}`} className="hover:text-(--color-accent) transition-colors">{phone2}</a></>
                )}
              </li>
              <li>
                <a href={`mailto:${email}`} className="hover:text-(--color-accent) transition-colors">{email}</a>
              </li>
            </ul>
          </div>
        </div>

        <NewsletterForm />
        <div className="footer-bottom-et">
          <p className="text-xs text-(--silver)">
            © {year} Ensotek. {t('rights')}
          </p>
          <ConsentPreferences locale={locale} />
          <div className="footer-socials-et" aria-label="Ensotek sosyal medya bağlantıları">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ensotek ${social.label}`}
              >
                {social.label}
              </a>
            ))}
          </div>
          <a
            href="https://guezelwebdesign.com"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-(--color-text-muted) hover:text-(--color-accent) transition-colors"
          >
            GWD | guezelwebdesign.com
          </a>
        </div>
      </div>
    </footer>
  );
}
