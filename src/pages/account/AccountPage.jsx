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
  {
    to: '/account/orders',
    icon: Package,
    title: 'My orders',
    text: 'Track, cancel or return your orders',
  },
  { to: '/wishlist', icon: Heart, title: 'Wishlist', text: 'Pieces you saved for later' },
  { to: '/account/addresses', icon: MapPin, title: 'Addresses', text: 'Manage where we deliver' },
  {
    to: '/account/profile',
    icon: UserRound,
    title: 'Profile & security',
    text: 'Name, mobile, email and password',
  },
  { to: '/cart', icon: ShoppingBag, title: 'My bag', text: 'Pick up where you left off' },
  {
    href: site.whatsappHref,
    icon: MessageCircle,
    title: 'Help & support',
    text: 'Chat with us on WhatsApp',
  },
];

function Tile({ to, href, icon: Icon, title, text, index }) {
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
  const { user } = useAuth();
  const { data: orders, isPending } = useOrders(user);
  const latest = orders?.find(isActive) ?? orders?.[0];

  return (
    <div className="space-y-12">
      <section>
        <PageTitle
          title={latest && isActive(latest) ? 'On its way' : 'Latest order'}
          action={
            orders?.length > 1 && (
              <Link
                to="/account/orders"
                className="text-xs font-medium tracking-[0.18em] text-gold-dark uppercase hover:text-ink"
              >
                All orders ({orders.length})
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
              <p className="font-serif text-2xl text-ink">Your first order is waiting</p>
              <p className="mt-1 text-sm text-muted">
                Explore the newest sarees, kurta sets and more.
              </p>
            </div>
            <Button as={Link} to="/collections/new-arrivals">
              Shop new arrivals
            </Button>
          </div>
        )}
      </section>

      <section>
        <PageTitle title="Quick links" />
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
          {TILES.map((tile, index) => (
            <Tile key={tile.title} index={index} {...tile} />
          ))}
        </ul>
      </section>

      {user.createdAt && (
        <p className="text-center text-xs tracking-wide text-muted">
          Member since {formatDate(user.createdAt)} · Thank you for being part of the Vastranchal
          circle.
        </p>
      )}
    </div>
  );
}
