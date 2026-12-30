import { ArrowLeft, Heart, Package, Sparkles } from 'lucide-react';
import { m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, Outlet, ScrollRestoration, useLocation } from 'react-router';
import heroImage from '@/assets/site/auth-photo.webp';
import { Logo } from '@/components/brand/Logo';
import { site } from '@/config/site';
import { Emphasis } from '@/components/ui/Emphasis';
import { safeRedirect, useAuth } from '@/features/auth/session';
import { PrivateSeo } from '@/components/seo/PrivateSeo';
import { InstantPageScroll } from '@/components/layout/InstantPageScroll';
import { PaperGrain } from '@/components/layout/PaperGrain';

const PERKS = [
  { icon: Package, key: 'orders' },
  { icon: Heart, key: 'devices' },
  { icon: Sparkles, key: 'drops' },
];

/**
 * Login / sign-up shell: brand photo on the left (desktop), form on the
 * right. Logged-in shoppers are sent back to where they came from, which
 * is also how a successful login leaves these pages.
 */
export function AuthLayout() {
  const { pathname, state } = useLocation();
  const { isLoggedIn } = useAuth();
  const { t } = useTranslation('account');

  // Links from emails open here whether or not the shopper is signed in.
  const fromEmail = ['/reset-password', '/verify-email'].some((p) => pathname.startsWith(p));
  if (isLoggedIn && !fromEmail) {
    return <Navigate to={safeRedirect(state?.from)} replace />;
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <PaperGrain />
      <PrivateSeo />
      <aside className="relative hidden overflow-hidden bg-primary lg:sticky lg:top-0 lg:block lg:h-screen">
        <m.img
          src={heroImage}
          alt=""
          className="absolute inset-0 size-full object-cover object-top"
          initial={{ scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 6, ease: 'easeOut' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/45 to-primary/20" />
        <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
          <Link to="/" aria-label={t('layout.home')} className="w-fit">
            <Logo variant="full" tone="light" height={72} />
          </Link>
          <m.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="max-w-md text-cream"
          >
            <p className="text-[11px] font-medium tracking-[0.3em] text-gold uppercase">
              {t('layout.eyebrow')}
            </p>
            <h2 className="mt-4 font-serif text-5xl leading-[1.05] font-light">
              <Emphasis text={t('layout.title')} className="text-gold" />
            </h2>
            <ul className="mt-8 space-y-4">
              {PERKS.map(({ icon: Icon, key }) => (
                <li key={key} className="flex items-center gap-3 text-sm text-cream/85">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/40">
                    <Icon className="size-4 text-gold" />
                  </span>
                  {t(`layout.perks.${key}`)}
                </li>
              ))}
            </ul>
          </m.div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="flex h-16 items-center justify-between px-5 sm:px-8 lg:h-20 lg:px-12">
          <Link to="/" aria-label={t('layout.home')} className="lg:invisible">
            <Logo height={38} />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-muted uppercase transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-4" /> {t('layout.back')}
          </Link>
        </header>

        <main
          id="main"
          className="flex flex-1 items-start justify-center px-5 py-6 sm:px-8 lg:items-center lg:py-10"
        >
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </main>

        <footer className="px-5 py-6 text-center text-xs text-muted">
          {t('layout.trouble')}{' '}
          <a href={site.phoneHref} className="font-medium text-ink hover:text-gold-dark">
            {site.phoneDisplay}
          </a>
        </footer>
      </div>
      <InstantPageScroll />
      <ScrollRestoration />
    </div>
  );
}
