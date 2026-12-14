import { MapPin, Truck } from 'lucide-react';
import { useId, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { currentLocale } from '@/i18n';

const addDays = (days) =>
  new Date(Date.now() + days * 86_400_000).toLocaleDateString(currentLocale(), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

/**
 * Pincode check. Demo estimate for now; in the shipping step this calls
 * the backend, which asks Shiprocket for serviceability and COD.
 */
export function DeliveryCheck() {
  const { t } = useTranslation('catalog');
  const id = useId();
  const [pincode, setPincode] = useState('');
  const [result, setResult] = useState(null);

  const check = (event) => {
    event.preventDefault();
    if (!/^[1-9]\d{5}$/.test(pincode)) {
      setResult({ error: t('delivery.badPin') });
      return;
    }
    const metro = /^(11|40|56|60|70|50)/.test(pincode);
    setResult({ from: addDays(metro ? 3 : 5), to: addDays(metro ? 5 : 7), cod: true });
  };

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
            setResult(null);
          }}
          className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-muted/70"
        />
        <button
          type="submit"
          className="px-2 text-xs font-semibold tracking-[0.18em] text-gold-dark uppercase"
        >
          {t('delivery.check')}
        </button>
      </form>
      <div aria-live="polite" className="text-sm">
        {result?.error && <p className="mt-3 text-danger">{result.error}</p>}
        {result?.from && (
          <div className="mt-3 space-y-1.5 text-muted">
            <p className="flex items-center gap-2">
              <Truck className="size-4 shrink-0 text-ink" />
              <span>
                <Trans
                  t={t}
                  i18nKey="delivery.by"
                  values={{ from: result.from, to: result.to }}
                  components={[<span key="d" className="font-medium text-ink" />]}
                />
              </span>
            </p>
            {result.cod && <p className="pl-6">{t('delivery.cod')}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
