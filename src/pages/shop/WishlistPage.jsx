import { Heart, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { Price } from '@/components/ui/Price';
import { MoveToBagModal } from '@/components/wishlist/MoveToBagModal';
import { useWishlist } from '@/features/wishlist/useWishlist';
import { useAuth } from '@/features/auth/session';

function WishlistCard({ item, onRemove, onMoveToBag }) {
  const href = `/products/${item.slug}`;
  return (
    <article className="group flex h-full flex-col">
      <div className="relative">
        <Link to={href} className="block aspect-[3/4] overflow-hidden bg-cream-dark">
          <img
            src={item.images[0]}
            alt={item.name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </Link>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${item.name} from wishlist`}
          className="absolute top-2.5 right-2.5 flex size-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-soft backdrop-blur-sm transition-colors hover:text-danger"
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-1 pt-3">
        {item.categoryLabel && (
          <p className="text-[11px] tracking-[0.14em] text-muted uppercase">{item.categoryLabel}</p>
        )}
        <h3 className="font-sans text-sm font-normal text-ink">
          <Link to={href} className="line-clamp-1 hover:text-gold-dark">
            {item.name}
          </Link>
        </h3>
        <Price price={item.price} mrp={item.mrp} size="sm" />
        <Button variant="secondary" size="sm" fullWidth onClick={onMoveToBag} className="mt-3">
          <ShoppingBag className="size-3.5" />
          Move to bag
        </Button>
      </div>
    </article>
  );
}

export default function WishlistPage() {
  const wishlist = useWishlist();
  const { isLoggedIn } = useAuth();
  const [moving, setMoving] = useState(null);

  const remove = (item) => {
    const index = wishlist.items.findIndex((i) => i.slug === item.slug);
    wishlist.remove(item.slug);
    toast(`${item.name} removed`, {
      action: { label: 'Undo', onClick: () => wishlist.restore(item, index) },
    });
  };

  return (
    <Container className="pt-10 pb-20 lg:pt-14 lg:pb-28">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="mb-3 flex items-center gap-3 text-[11px] font-medium tracking-[0.28em] text-gold-dark uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            Saved for later
          </p>
          <h1 className="font-serif text-4xl font-light text-ink lg:text-5xl">
            My <em className="text-gold-dark">wishlist</em>
            {wishlist.count > 0 && !isLoggedIn && (
              <span className="ml-3 align-middle font-sans text-sm text-muted">
                {wishlist.count} {wishlist.count === 1 ? 'item' : 'items'}
              </span>
            )}
          </h1>
        </div>
        {wishlist.count > 0 && !isLoggedIn && (
          <p className="text-xs text-muted">
            Saved on this device.{' '}
            <Link
              to="/login"
              state={{ from: '/wishlist' }}
              className="font-medium text-gold-dark underline underline-offset-4"
            >
              Log in
            </Link>{' '}
            to keep it on all your devices.
          </p>
        )}
      </div>

      {wishlist.count === 0 ? (
        <EmptyState
          className="py-20"
          icon={<Heart />}
          title="Your wishlist is empty"
          description="Tap the heart on any piece to save it here and come back to it later."
          action={
            <Button as={Link} to="/collections/all">
              Explore the collection
            </Button>
          }
        />
      ) : (
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {wishlist.items.map((item, index) => (
            <Reveal as="li" key={item.slug} delay={(index % 4) * 0.06}>
              <WishlistCard
                item={item}
                onRemove={() => remove(item)}
                onMoveToBag={() => setMoving(item.slug)}
              />
            </Reveal>
          ))}
        </ul>
      )}

      <MoveToBagModal slug={moving} onOpenChange={(open) => !open && setMoving(null)} />
    </Container>
  );
}
