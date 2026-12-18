import {
  ArrowUpRight,
  Heart,
  MapPin,
  MessageCircle,
  Package,
  ShoppingBag,
  UserRound,
} from 'lucide-react';
import { m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { PageTitle } from '@/components/account/OrderBits';
import { OrderCard, OrderCardSkeleton } from '@/components/account/OrderCard';
import { Button } from '@/components/ui/Button';
import { site } from '@/config/site';
import { useAuth } from '@/features/auth/session';
import { useOrders } from '@/features/checkout/checkoutApi';
import { isActive } from '@/features/checkout/orderStatus';
import { formatDate } from '@/utils/format';

const TILES = [
  { key: 'orders', to: '/account/orders', icon: Package },
  { key: 'wishlist', to: '/wishlist', icon: Heart },
  { key: 'addresses', to: '/account/addresses', icon: MapPin },
  { key: 'profile', to: '/account/profile', icon: UserRound },
  { key: 'bag', to: '/cart', icon: ShoppingBag },
  { key: 'help', href: site.whatsappHref, icon: MessageCircle },
];

function Tile({ to, href, icon: Icon, tileKey, index }) {
  const { t } = useTranslation('account');
  const title = t(`overview.tiles.${tileKey}.title`);
  const text = t(`overview.tiles.${tileKey}.text`);
  const content = (
    <>
      <span className="grid size-11 place-items-center rounded-full bg-cream text-gold-dark transition-colors group-hover:bg-primary group-hover:text-gold">
        <Icon className="size-5" />
      </span>
      <span className="mt-4 block font-serif text-lg leading-tight text-ink sm:mt-5 sm:text-xl">
        {title}
      </span>
      <span className="mt-1 block text-xs text-muted sm:text-sm">{text}</span>
      <ArrowUpRight className="absolute top-4 right-4 size-4 sm:top-5 sm:right-5 text-muted/50 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-dark" />
    </>
  );
  const className =
    'group relative block h-full border border-line bg-white p-4 transition-all sm:p-6 duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-soft';
  return (
    <m.li
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * index, duration: 0.4 }}
    >
      {href ? (
        <a href={href} target="_blank" rel="noreferrer" className={className}>
          {content}
        </a>
      ) : (
        <Link to={to} className={className}>
          {content}
        </Link>
      )}
    </m.li>
  );
}

export default function AccountPage() {
  const { t } = useTranslation('account');
  const { user } = useAuth();
  const { data: orders, isPending, total } = useOrders(user);
  const latest = orders?.find(isActive) ?? orders?.[0];

  return (
    <div className="space-y-12">
      <section>
        <PageTitle
          title={t(latest && isActive(latest) ? 'overview.onItsWay' : 'overview.latest')}
          action={
            orders?.length > 1 && (
              <Link
                to="/account/orders"
                className="text-xs font-medium tracking-[0.18em] text-gold-dark uppercase hover:text-ink"
              >
                {t('overview.all', { count: total ?? orders.length })}
              </Link>
            )
          }
        />
        {isPending ? (
          <OrderCardSkeleton />
        ) : latest ? (
          <OrderCard order={latest} />
        ) : (
          <div className="flex flex-col items-start gap-4 border border-dashed border-gold/50 bg-white p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-serif text-2xl text-ink">{t('overview.firstTitle')}</p>
              <p className="mt-1 text-sm text-muted">{t('overview.firstText')}</p>
            </div>
            <Button as={Link} to="/collections/new-arrivals">
              {t('overview.shopNew')}
            </Button>
          </div>
        )}
      </section>

      <section>
        <PageTitle title={t('overview.quick')} />
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
          {TILES.map((tile, index) => (
            <Tile
              key={tile.key}
              tileKey={tile.key}
              index={index}
              to={tile.to}
              href={tile.href}
              icon={tile.icon}
            />
          ))}
        </ul>
      </section>

      {user.createdAt && (
        <p className="text-center text-xs tracking-wide text-muted">
          {t('overview.member', { date: formatDate(user.createdAt) })}
        </p>
      )}
    </div>
  );
}
