import { useQuery } from '@tanstack/react-query';
import { ChevronRight, Tag, TicketPercent, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { couponDiscount } from '@/features/cart/pricing';
import { fetchAvailableCoupons, useAppliedCoupon } from '@/features/cart/coupons';
import { apiErrorText } from '@/i18n';
import { cn } from '@/utils/cn';
import { formatPrice } from '@/utils/format';

/**
 * Apply / remove a coupon, with a list of available coupons. `problem` is
 * the server's reason the applied coupon can't be used on this bag now.
 * Coupon titles and details are typed in the admin and show as typed.
 */
export function CouponBox({ subtotal, discount, problem }) {
  const { t } = useTranslation('orders');
  const { coupon, apply, remove, pending, error, clearError } = useAppliedCoupon();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const available = useQuery({
    queryKey: ['coupons', 'available'],
    queryFn: fetchAvailableCoupons,
    select: (response) => response.data,
    enabled: open,
  });

  const submit = async (value) => {
    const applied = await apply(value, subtotal);
    if (applied) {
      setOpen(false);
      setCode('');
      toast.success(t('coupon.applied', { code: applied.code }), { description: applied.title });
    }
  };

  if (coupon) {
    const saving = discount ?? couponDiscount(coupon, subtotal);
    return (
      <div
        className={cn(
          'border border-dashed px-4 py-3.5',
          problem ? 'border-danger/50 bg-danger/5' : 'border-gold bg-gold-light/30',
        )}
      >
        <div className="flex items-center gap-3">
          <TicketPercent
            className={cn('size-5 shrink-0', problem ? 'text-danger' : 'text-gold-dark')}
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold tracking-wide text-ink">
              {t('coupon.applied', { code: coupon.code })}
            </p>
            {!problem && (
              <p className="text-xs text-muted">
                {saving > 0 ? t('coupon.youSave', { amount: formatPrice(saving) }) : coupon.title}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={remove}
            className="text-xs font-semibold tracking-[0.15em] text-danger uppercase hover:underline"
          >
            {t('coupon.remove')}
          </button>
        </div>
        {problem && (
          <p role="alert" className="mt-2 text-xs text-danger">
            {apiErrorText(problem)}
          </p>
        )}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          clearError();
          setOpen(true);
        }}
        className="flex w-full items-center gap-3 border border-line bg-white px-4 py-3.5 text-left transition-colors hover:border-primary"
      >
        <Tag className="size-5 shrink-0 text-gold-dark" />
        <span className="flex-1">
          <span className="block text-sm font-medium text-ink">{t('coupon.apply')}</span>
          <span className="block text-xs text-muted">{t('coupon.seeOffers')}</span>
        </span>
        <ChevronRight className="size-4 text-muted" />
      </button>

      <Modal open={open} onOpenChange={setOpen} title={t('coupon.apply')}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (code.trim()) submit(code);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <input
              value={code}
              onChange={(event) => {
                setCode(event.target.value.toUpperCase());
                clearError();
              }}
              placeholder={t('coupon.enter')}
              aria-label={t('coupon.code')}
              aria-invalid={!!error || undefined}
              autoCapitalize="characters"
              className="h-12 w-full border border-line bg-white px-4 text-sm tracking-[0.15em] text-ink uppercase outline-none placeholder:tracking-normal placeholder:normal-case focus:border-primary aria-invalid:border-danger"
            />
            {code && (
              <button
                type="button"
                aria-label={t('coupon.clear')}
                onClick={() => setCode('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
          <Button
            type="submit"
            size="lg"
            loading={pending}
            disabled={!code.trim()}
            className="h-12"
          >
            {t('coupon.applyButton')}
          </Button>
        </form>
        {error && (
          <p role="alert" className="mt-2 text-sm text-danger">
            {apiErrorText(error)}
          </p>
        )}

        <p className="mt-7 mb-3 text-xs font-medium tracking-[0.2em] text-ink uppercase">
          {t('coupon.offers')}
        </p>
        <ul className="space-y-3">
          {(available.data ?? []).map((offer) => {
            const eligible = subtotal >= offer.minOrder;
            return (
              <li
                key={offer.code}
                className={cn('border border-dashed p-4', eligible ? 'border-gold' : 'border-line')}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="inline-block border border-gold-dark/40 px-2 py-0.5 text-xs font-semibold tracking-[0.15em] text-gold-dark">
                      {offer.code}
                    </p>
                    <p className="mt-2 text-sm font-medium text-ink">{offer.title}</p>
                    <p className="mt-0.5 text-xs text-muted">{offer.detail}</p>
                    {!eligible && (
                      <p className="mt-1.5 text-xs text-gold-dark">
                        {t('coupon.addToUnlock', {
                          amount: formatPrice(offer.minOrder - subtotal),
                        })}
                      </p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={!eligible || pending}
                    onClick={() => submit(offer.code)}
                  >
                    {t('coupon.applyButton')}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </Modal>
    </>
  );
}
