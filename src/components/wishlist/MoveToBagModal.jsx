import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { ColorSwatches } from '@/components/ui/ColorSwatches';
import { Modal } from '@/components/ui/Modal';
import { Price } from '@/components/ui/Price';
import { SizeSelector } from '@/components/ui/SizeSelector';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCart } from '@/features/cart/useCart';
import { flyToBag } from '@/lib/flyToBag';
import { useProduct } from '@/features/catalog/useProduct';
import { useWishlist } from '@/features/wishlist/useWishlist';
import { sizeText } from '@/i18n/words';
import { sized } from '@/utils/image';

/** Loads the product's live sizes and stock, then moves it from wishlist to bag. */
function Picker({ slug, onDone }) {
  const { t } = useTranslation('catalog');
  const navigate = useNavigate();
  const { data, isPending, isError } = useProduct(slug);
  const cart = useCart();
  const wishlist = useWishlist();
  const [size, setSize] = useState(null);
  const [color, setColor] = useState(null);
  const [error, setError] = useState(false);

  if (isError) {
    return <p className="text-sm text-danger">{t('wishlist.gone')}</p>;
  }
  if (isPending) {
    return (
      <div className="flex gap-4">
        <Skeleton className="aspect-[3/4] w-24" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    );
  }

  const { product } = data;
  const onlySize = product.sizeOptions.length === 1 ? product.sizeOptions[0].value : null;
  const chosenSize = size ?? onlySize;
  const chosenColor = color ?? product.colors[0]?.name;
  const soldOut = product.sizeOptions.every((o) => !o.available);

  const move = (event) => {
    if (!chosenSize) {
      setError(true);
      return;
    }
    // Measure from the button before the dialog closes; add once it lands.
    const item = { product, size: chosenSize, color: chosenColor };
    flyToBag({ image: product.images[0], from: event?.currentTarget }).then(() => cart.add(item));
    wishlist.remove(product.slug);
    toast.success(t('wishlist.moved'), {
      description: `${product.name} · ${sizeText(chosenSize)}`,
      action: { label: t('product.viewBag'), onClick: () => navigate('/cart') },
    });
    onDone();
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <img
          src={sized(product.images[0], 160)}
          alt=""
          className="aspect-[3/4] w-24 shrink-0 bg-cream-dark object-cover"
        />
        <div>
          <p className="text-sm font-medium text-ink">{product.name}</p>
          <Price price={product.price} mrp={product.mrp} size="sm" className="mt-2" />
        </div>
      </div>

      {product.colors.length > 1 && (
        <ColorSwatches options={product.colors} value={chosenColor} onChange={setColor} />
      )}

      <div>
        <p className="mb-3 text-xs text-muted">
          {t('product.size')}{' '}
          <span className="font-medium text-ink">
            {chosenSize ? sizeText(chosenSize) : t('product.select')}
          </span>
        </p>
        <SizeSelector
          options={product.sizeOptions}
          value={chosenSize}
          onChange={(value) => {
            setSize(value);
            setError(false);
          }}
        />
        {error && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {t('product.pickSize')}
          </p>
        )}
      </div>

      <Button fullWidth size="lg" onClick={move} disabled={soldOut}>
        {soldOut ? t('product.soldOut') : t('wishlist.move')}
      </Button>
    </div>
  );
}

export function MoveToBagModal({ slug, onOpenChange }) {
  const { t } = useTranslation('catalog');
  return (
    <Modal open={!!slug} onOpenChange={onOpenChange} title={t('wishlist.selectSize')}>
      {slug && <Picker key={slug} slug={slug} onDone={() => onOpenChange(false)} />}
    </Modal>
  );
}
