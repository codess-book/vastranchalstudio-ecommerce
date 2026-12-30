import { Lock } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';
import { Link, Navigate, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { CheckoutSteps } from '@/components/cart/CheckoutSteps';
import { Container } from '@/components/ui/Container';
import { site } from '@/config/site';
import { useCart } from '@/features/cart/useCart';
import { PrivateSeo } from '@/components/seo/PrivateSeo';
import { InstantPageScroll } from '@/components/layout/InstantPageScroll';
import { PaperGrain } from '@/components/layout/PaperGrain';

/**
 * Distraction-free checkout: logo, progress and a security note only (no
 * menu or footer links to wander off to). An empty bag goes back to /cart.
 */
export function CheckoutLayout() {
  const { t } = useTranslation('orders');
  const { pathname } = useLocation();
  const { count } = useCart();
  const step = pathname.endsWith('/payment') ? 2 : 1;

  if (count === 0) return <Navigate to="/cart" replace />;

  return (
    <div className="flex min-h-screen flex-col">
      <PaperGrain />
      <PrivateSeo />
      <header className="sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur-md">
        <Container className="flex h-16 items-center justify-between gap-4 lg:h-20">
          <Link to="/" aria-label={t('checkout.home')}>
            <Logo height={36} className="lg:h-11" />
          </Link>
          <div className="hidden md:block">
            <CheckoutSteps current={step} />
          </div>
          <p className="flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-ink uppercase">
            <Lock className="size-4 text-gold-dark" />
            <Trans
              t={t}
              i18nKey="checkout.secure"
              components={[<span className="hidden sm:inline" />]}
            />
          </p>
        </Container>
      </header>

      <div className="border-b border-line py-4 md:hidden">
        <CheckoutSteps current={step} />
      </div>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-line py-6 pb-28 text-center text-xs text-muted lg:pb-6">
        {t('checkout.help')}{' '}
        <a href={site.phoneHref} className="font-medium text-ink hover:text-gold-dark">
          {site.phoneDisplay}
        </a>
      </footer>
      <InstantPageScroll />
      <ScrollRestoration />
    </div>
  );
}
