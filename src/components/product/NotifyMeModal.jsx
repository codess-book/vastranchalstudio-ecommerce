import { useMutation } from '@tanstack/react-query';
import { BellRing, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { FormAlert } from '@/components/auth/FormAlert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { cleanPhone, phoneField } from '@/features/auth/schemas';
import { useAuth } from '@/features/auth/session';
import { subscribeStockAlert, useStockAlerts } from '@/features/catalog/stockAlerts';
import { cn } from '@/utils/cn';
import { sized } from '@/utils/image';

function NotifyForm({ product, initialSize, onClose }) {
  const { user } = useAuth();
  const soldOutSizes = product.sizeOptions.filter((o) => !o.available).map((o) => o.value);
  const [size, setSize] = useState(initialSize ?? soldOutSizes[0]);
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [touched, setTouched] = useState(false);
  const { isWatching } = useStockAlerts(product.slug);
  const valid = phoneField.safeParse(phone).success;
  const subscribe = useMutation({ mutationFn: subscribeStockAlert });

  if (subscribe.isSuccess) {
    return (
      <div className="flex flex-col items-center py-4 text-center">
        <CheckCircle2 className="size-12 text-gold-dark" />
        <p className="mt-4 font-serif text-2xl text-ink">You&apos;re on the list</p>
        <p className="mt-2 max-w-xs text-sm text-muted">
          We&apos;ll WhatsApp you on +91 {phone} as soon as size {size} is back. Restocks sell fast,
          so keep an eye out!
        </p>
        <Button variant="outline" className="mt-6" onClick={onClose}>
          Continue shopping
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        setTouched(true);
        if (valid && size) subscribe.mutate({ slug: product.slug, size, phone });
      }}
    >
      <div className="flex gap-4">
        <img
          src={sized(product.images[0], 160)}
          alt=""
          className="aspect-[3/4] w-16 shrink-0 bg-cream-dark object-cover"
        />
        <div className="text-sm">
          <p className="text-ink">{product.name}</p>
          <p className="mt-1 text-xs text-muted">{product.categoryLabel}</p>
        </div>
      </div>

      {soldOutSizes.length > 1 && (
        <fieldset>
          <legend className="mb-2.5 text-xs font-medium tracking-wide text-ink">
            Which size do you need?
          </legend>
          <div className="flex flex-wrap gap-2">
            {soldOutSizes.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={size === value}
                onClick={() => setSize(value)}
                className={cn(
                  'h-10 min-w-11 rounded-full border px-4 text-sm font-medium transition-colors',
                  size === value
                    ? 'border-primary bg-primary text-white'
                    : 'border-line bg-white text-ink hover:border-primary',
                )}
              >
                {value}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {isWatching(size) ? (
        <p className="flex items-center gap-2 bg-cream px-4 py-3 text-sm text-ink">
          <BellRing className="size-4 text-gold-dark" />
          You&apos;ll already be notified when size {size} is back.
        </p>
      ) : (
        <>
          <Input
            label="WhatsApp number"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            leftIcon={<span className="text-[15px] text-ink">+91</span>}
            inputClassName="pl-13"
            value={phone}
            onChange={(event) => setPhone(cleanPhone(event.target.value))}
            error={touched && !valid ? 'Enter a valid 10-digit mobile number.' : undefined}
            hint="One message when it's back. No spam."
          />
          <FormAlert>{subscribe.error?.message}</FormAlert>
          <Button type="submit" fullWidth size="lg" loading={subscribe.isPending}>
            <BellRing className="size-4" /> Notify me
          </Button>
        </>
      )}
    </form>
  );
}

/** "Notify me when back in stock" for sold-out sizes. */
export function NotifyMeModal({ product, size, open, onOpenChange }) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Get notified"
      description="This size is sold out right now. We'll tell you the moment it's back."
    >
      {open && (
        <NotifyForm
          key={size ?? 'any'}
          product={product}
          initialSize={size}
          onClose={() => onOpenChange(false)}
        />
      )}
    </Modal>
  );
}
