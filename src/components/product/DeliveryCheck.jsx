import { useMutation } from '@tanstack/react-query';
import { MapPin, Truck } from 'lucide-react';
import { useId, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { lookupPincode } from '@/features/checkout/pincode';
import { apiErrorText } from '@/i18n';
import { deliveryDates } from '@/utils/deliveryDates';

/**
 * Pincode check on the product page: the place (from India Post, through our
 * API) and when a parcel usually arrives (Settings → Delivery days).
 */
export function DeliveryCheck() {
  const { t } = useTranslation('catalog');
  const id = useId();
  const [pincode, setPincode] = useState('');
  const [badPin, setBadPin] = useState(false);
  const lookup = useMutation({ mutationFn: lookupPincode });

  const check = (event) => {
    event.preventDefault();
    if (!/^[1-9]\d{5}$/.test(pincode)) {
      setBadPin(true);
      return;
    }
    lookup.mutate(pincode);
  };

  const place = lookup.data;
  const problem = badPin
    ? t('delivery.badPin')
    : lookup.error
      ? apiErrorText(lookup.error)
      : place?.found === false
        ? t('delivery.notFound')
        : null;
  const dates = place && !problem ? deliveryDates() : null;
  const where = place && [place.city, place.state].filter(Boolean).join(', ');

  return (
    <div className="border border-line bg-white p-4 sm:p-5">
      <label
        htmlFor={id}
        className="flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-ink uppercase"
      >
        <MapPin className="size-4 text-gold-dark" />
        {t('delivery.title')}
      </label>
      <form onSubmit={check} className="mt-3 flex border-b border-line focus-within:border-primary">
        <input
          id={id}
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          placeholder={t('delivery.placeholder')}
          value={pincode}
          onChange={(event) => {
            setPincode(event.target.value.replace(/\D/g, ''));
            setBadPin(false);
            lookup.reset();
          }}
          className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-muted/70"
        />
        <button
          type="submit"
          disabled={lookup.isPending}
          className="px-2 text-xs font-semibold tracking-[0.18em] text-gold-dark uppercase disabled:opacity-60"
        >
          {t('delivery.check')}
        </button>
      </form>
      <div aria-live="polite" className="text-sm">
        {problem && <p className="mt-3 text-danger">{problem}</p>}
        {dates && (
          <div className="mt-3 space-y-1.5 text-muted">
            {where && <p className="pl-6 font-medium text-ink">{where}</p>}
            <p className="flex items-center gap-2">
              <Truck className="size-4 shrink-0 text-ink" />
              <span>
                <Trans
                  t={t}
                  i18nKey="delivery.by"
                  values={dates}
                  components={[<span key="d" className="font-medium text-ink" />]}
                />
              </span>
            </p>
            {place.cod && <p className="pl-6">{t('delivery.cod')}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
