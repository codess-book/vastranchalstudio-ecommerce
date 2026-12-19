import { Phone } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { InstagramIcon, WhatsAppIcon } from '@/components/brand/SocialIcons';
import { Container } from '@/components/ui/Container';
import { footerNav } from '@/config/navigation';
import { site } from '@/config/site';

/** The studio that built the store (VITE_DEVELOPER_URL: its site, optional). */
const DEVELOPER_URL = import.meta.env.VITE_DEVELOPER_URL || null;

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="bg-primary text-cream">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-3 lg:grid-cols-[1.4fr_repeat(3,1fr)] lg:gap-12 lg:py-20">
        <div className="col-span-2 flex flex-col gap-5 md:col-span-3 lg:col-span-1">
          <Logo variant="full" tone="light" height={80} className="self-start" />
          <p className="max-w-xs text-sm leading-relaxed text-cream/75">{t('footer.tagline')}</p>
          <div className="flex flex-col gap-3 text-sm">
            <a href={site.phoneHref} className="flex items-center gap-2.5 hover:text-gold-light">
              <Phone className="size-4" /> {site.phoneDisplay}
            </a>
            <div className="flex gap-3">
              <a
                href={site.whatsappHref}
                target="_blank"
                rel="noreferrer"
                aria-label={t('contact.whatsapp')}
                className="flex size-10 items-center justify-center rounded-full border border-cream/25 transition-colors hover:border-gold hover:text-gold-light"
              >
                <WhatsAppIcon className="size-4.5" />
              </a>
              <a
                href={site.instagramHref}
                target="_blank"
                rel="noreferrer"
                aria-label={t('contact.followInstagram')}
                className="flex size-10 items-center justify-center rounded-full border border-cream/25 transition-colors hover:border-gold hover:text-gold-light"
              >
                <InstagramIcon className="size-4.5" />
              </a>
            </div>
          </div>
        </div>

        {footerNav.map((section) => (
          <nav key={section.id} aria-label={t(`footer.sections.${section.id}`)}>
            <p className="mb-5 font-serif text-xl text-gold-light">
              {t(`footer.sections.${section.id}`)}
            </p>
            <ul className="flex flex-col gap-3">
              {section.links.map((link) => (
                <li key={link.id}>
                  <Link
                    to={link.to}
                    className="text-sm text-cream/75 transition-colors hover:text-cream"
                  >
                    {t(`footer.links.${link.id}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>

      <div className="border-t border-cream/15">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-xs text-cream/60 sm:flex-row">
          <p>{t('footer.rights', { year: new Date().getFullYear(), name: site.name })}</p>
          <p>{t('footer.payments')}</p>
          <p>
            <Trans
              t={t}
              i18nKey="footer.credit"
              values={{ studio: 'codes.book' }}
              components={{
                studio: DEVELOPER_URL ? (
                  <a
                    href={DEVELOPER_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-cream/80 underline-offset-4 hover:text-gold hover:underline"
                  />
                ) : (
                  <span className="font-medium text-cream/80" />
                ),
              }}
            />
          </p>
        </Container>
      </div>
    </footer>
  );
}
