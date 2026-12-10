import { Heart, Trash2 } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router';
import { Price } from '@/components/ui/Price';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { MAX_QTY_PER_LINE } from '@/features/cart/useCart';

/** One bag line: photo, name, size + quantity pickers, price and actions. */
export function CartLine({ line, onQuantity, onSize, onRemove, onMoveToWishlist }) {
  const sizeId = useId();
  const href = `/products/${line.slug}`;
  const sizes = line.sizes?.includes(line.size) ? line.sizes : [line.size, ...(line.sizes ?? [])];

  return (
    <article className="flex gap-4 border-b border-line py-6 first:pt-0 sm:gap-6">
      <Link to={href} className="w-24 shrink-0 sm:w-32">
        <img
          src={line.image}
          alt={line.name}
          className="aspect-[3/4] w-full bg-cream-dark object-cover"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {line.categoryLabel && (
              <p className="text-[10px] tracking-[0.2em] text-muted uppercase">
                {line.categoryLabel}
              </p>
            )}
            <h3 className="mt-1 font-sans text-sm font-medium text-ink sm:text-base">
              <Link to={href} className="line-clamp-2 hover:text-gold-dark">
                {line.name}
              </Link>
            </h3>
            {line.color && <p className="mt-1 text-xs text-muted">Colour: {line.color}</p>}
          </div>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${line.name} from bag`}
            className="-mt-1 -mr-2 flex size-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-cream-dark hover:text-danger"
          >
            <Trash2 className="size-4" />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          {sizes.length > 1 ? (
            <label htmlFor={sizeId} className="flex items-center gap-2 text-xs text-muted">
              Size
              <select
                id={sizeId}
                value={line.size}
                onChange={(event) => onSize(event.target.value)}
                className="h-10 cursor-pointer border border-line bg-white px-2.5 text-sm text-ink outline-none focus:border-primary"
              >
                {sizes.map((size) => (
                  <option key={size}>{size}</option>
                ))}
              </select>
            </label>
          ) : (
            <span className="text-xs text-muted">
              Size: <span className="text-ink">{line.size}</span>
            </span>
          )}
          <QuantityStepper value={line.quantity} onChange={onQuantity} max={MAX_QTY_PER_LINE} />
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
          <Price price={line.price * line.quantity} mrp={line.mrp * line.quantity} size="md" />
          <button
            type="button"
            onClick={onMoveToWishlist}
            className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wide text-gold-dark underline-offset-4 hover:underline"
          >
            <Heart className="size-3.5" />
            Move to wishlist
          </button>
        </div>
      </div>
    </article>
  );
}
