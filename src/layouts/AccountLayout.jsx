import {
  ChevronRight,
  Heart,
  LayoutGrid,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  UserRound,
} from 'lucide-react';
import { m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet } from 'react-router';
import { toast } from 'sonner';
import { VerifyEmailNotice } from '@/components/account/VerifyEmailNotice';
import { Container } from '@/components/ui/Container';
import { site } from '@/config/site';
import { useAuth } from '@/features/auth/session';
import { useAddresses } from '@/features/checkout/addresses';
import { useOrders } from '@/features/checkout/checkoutApi';
import { isActive } from '@/features/checkout/orderStatus';
import { useWishlist } from '@/features/wishlist/useWishlist';
import { apiErrorText } from '@/i18n';
import { cn } from '@/utils/cn';
import { titleCase } from '@/utils/format';

const NAV = [
  { to: '/account', key: 'overview', icon: LayoutGrid, end: true },
  { to: '/account/orders', key: 'orders', icon: Package },
  { to: '/wishlist', key: 'wishlist', icon: Heart },
  { to: '/account/addresses', key: 'addresses', icon: MapPin },
  { to: '/account/profile', key: 'profile', icon: UserRound },
];

const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'V';

/** Arch-shaped monogram, echoing the brand's arch motif. */
function Monogram({ name }) {
  return (
    <div className="relative shrink-0">
      <span
        aria-hidden="true"
        className="absolute -inset-1.5 rounded-t-full border border-gold/50"
      />
      <span className="relative grid h-20 w-16 place-items-center rounded-t-full bg-primary pt-2 font-serif text-2xl text-gold lg:h-24 lg:w-20 lg:text-3xl">
        {initials(name)}
      </span>
    </div>
  );
}

function Stat({ to, value, label }) {
  return (
    <Link
      to={to}
      className="group flex flex-col items-center border-l border-line px-1 text-center first:border-l-0 sm:px-6 lg:px-8"
    >
      <span className="font-serif text-2xl text-ink lining-nums transition-colors group-hover:text-gold-dark sm:text-3xl">
        {value ?? '–'}
      </span>
      <span className="mt-1 text-[9px] leading-tight font-medium tracking-[0.15em] text-muted uppercase sm:text-[10px] sm:tracking-[0.2em]">
        {label}
      </span>
    </Link>
  );
}

/**
 * The account area: greeting header with counts, then a side menu
 * (a scrolling tab row on phones) beside the page.
 */
export function AccountLayout() {
  const { t } = useTranslation('account');
  const { user, logout } = useAuth();
  const { data: orders, total: orderTotal } = useOrders(user);
  const { count: wishlistCount } = useWishlist();
  const { addresses } = useAddresses();
  const firstName = titleCase(user.name).split(' ')[0];

  const signOut = () =>
    logout().then(
      () => toast(t('nav.loggedOut')),
      (error) => toast.error(apiErrorText(error)),
    );

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-cream">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-8 -right-24 hidden h-[26rem] w-80 rounded-t-full border border-gold/25 md:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 -right-8 hidden h-[26rem] w-80 rounded-t-full border border-gold/15 md:block"
        />
        <Container className="relative flex flex-col gap-8 py-10 lg:flex-row lg:items-end lg:justify-between lg:py-14">
          <m.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-end gap-5 lg:gap-7"
          >
            <Monogram name={user.name} />
            <div className="min-w-0 pb-1">
              <p className="flex items-center gap-3 text-[11px] font-medium tracking-[0.3em] text-gold-dark uppercase">
                <span aria-hidden="true" className="h-px w-8 bg-gold" />
                {t('nav.eyebrow')}
              </p>
              <h1 className="mt-2 font-serif text-4xl leading-tight font-light text-ink lg:text-5xl">
                {t('nav.hello')} <em className="text-gold-dark">{firstName}</em>
              </h1>
              <p className="mt-1.5 truncate text-sm text-muted">
                {[user.phone && `+91 ${user.phone}`, user.email].filter(Boolean).join('  ·  ')}
              </p>
            </div>
          </m.div>

          <m.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="grid grid-cols-4 border border-line bg-white/70 py-4 backdrop-blur-sm lg:flex lg:w-fit"
          >
            <Stat
              to="/account/orders"
              value={orders?.filter(isActive).length}
              label={t('nav.inProgress')}
            />
            <Stat
              to="/account/orders"
              value={orderTotal ?? orders?.length}
              label={t('nav.orderCount')}
            />
            <Stat to="/wishlist" value={wishlistCount} label={t('nav.wishlist')} />
            <Stat to="/account/addresses" value={addresses.length} label={t('nav.addresses')} />
          </m.div>
        </Container>
      </section>

      <Container className="grid grid-cols-[minmax(0,1fr)] gap-8 py-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12 lg:py-12">
        <nav aria-label={t('nav.eyebrow')} className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border lg:border-line lg:bg-white lg:px-0 [&::-webkit-scrollbar]:hidden">
            {NAV.map(({ to, key, icon: Icon, end }) => (
              <li key={to} className="shrink-0 lg:border-b lg:border-line">
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive: active }) =>
                    cn(
                      'group flex h-10 items-center gap-2.5 rounded-full border px-4 text-xs font-medium tracking-wide whitespace-nowrap transition-colors',
                      'lg:h-13 lg:rounded-none lg:border-0 lg:border-l-2 lg:px-5 lg:text-sm lg:tracking-normal',
                      active
                        ? 'border-primary bg-primary text-cream lg:border-gold lg:bg-cream lg:text-ink'
                        : 'border-line bg-white text-muted hover:text-ink lg:border-transparent lg:hover:bg-cream/60',
                    )
                  }
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="flex-1">{t(`nav.${key}`)}</span>
                  <ChevronRight className="hidden size-4 text-muted/60 lg:block" />
                </NavLink>
              </li>
            ))}
            <li className="hidden lg:block lg:border-b lg:border-line">
              <a
                href={site.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="flex h-13 items-center gap-2.5 border-l-2 border-transparent px-5 text-sm text-muted transition-colors hover:bg-cream/60 hover:text-ink"
              >
                <MessageCircle className="size-4" />
                <span className="flex-1">{t('nav.help')}</span>
              </a>
            </li>
            <li className="shrink-0">
              <button
                type="button"
                onClick={signOut}
                className="flex h-10 items-center gap-2.5 rounded-full border border-line bg-white px-4 text-xs font-medium whitespace-nowrap text-muted transition-colors hover:text-danger lg:h-13 lg:w-full lg:rounded-none lg:border-0 lg:border-l-2 lg:border-transparent lg:px-5 lg:text-sm"
              >
                <LogOut className="size-4" />
                {t('nav.logout')}
              </button>
            </li>
          </ul>
        </nav>

        <div className="min-w-0">
          <VerifyEmailNotice user={user} className="mb-8" />
          <Outlet />
        </div>
      </Container>
    </>
  );
}
