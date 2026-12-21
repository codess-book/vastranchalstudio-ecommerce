import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useEffect, useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { cleanPhone } from '@/features/auth/schemas';
import { ADDRESS_TYPES, EMPTY_ADDRESS, addressSchema } from '@/features/checkout/addresses';
import { lookupPincode, STATES } from '@/features/checkout/pincode';
import { errorText } from '@/i18n';
import { cn } from '@/utils/cn';

/**
 * Add / edit a delivery address. Typing a 6-digit pincode looks up the city
 * and state and fills them in; the shopper can change both. The lookup only
 * helps: when it fails or knows nothing, the form is filled by hand.
 */
export function AddressForm({ initial, onSave, onCancel, submitLabel }) {
  const { t } = useTranslation('account');
  const stateId = useId();
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: { ...EMPTY_ADDRESS, ...initial },
    mode: 'onTouched',
  });

  const pincode = useWatch({ control, name: 'pincode' });
  const type = useWatch({ control, name: 'type' });

  const validPin = /^[1-9]\d{5}$/.test(pincode ?? '');
  const lookup = useQuery({
    queryKey: ['pincode', pincode],
    queryFn: () => lookupPincode(pincode),
    enabled: validPin,
    staleTime: Infinity,
  });
  const pin = !validPin
    ? { status: 'idle' }
    : lookup.isPending
      ? { status: 'loading' }
      : lookup.data?.found === false
        ? { status: 'notFound' }
        : lookup.data?.state
          ? { status: 'ok', data: lookup.data }
          : { status: 'unknown' };

  // Fill city and state from the pincode (the shopper can still edit them).
  // A saved address keeps what was typed until its pincode changes, and the
  // answer (a few seconds later) never replaces what the shopper typed.
  const found = pin.status === 'ok' && pincode !== initial?.pincode ? pin.data : null;
  const typedCity = Boolean(dirtyFields.city);
  const typedState = Boolean(dirtyFields.state);
  useEffect(() => {
    if (!found) return;
    if (found.city && !typedCity) setValue('city', found.city, { shouldValidate: true });
    if (!typedState) setValue('state', found.state, { shouldValidate: true });
  }, [found, typedCity, typedState, setValue]);

  /** Registers a numeric field that silently drops anything but digits. */
  const digitsOnly = (name, max) => {
    const field = register(name);
    return {
      ...field,
      inputMode: 'numeric',
      onChange: (event) => {
        event.target.value =
          name === 'phone'
            ? cleanPhone(event.target.value)
            : event.target.value.replace(/\D/g, '').slice(0, max);
        return field.onChange(event);
      },
    };
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSave)} className="space-y-5">
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-xs font-medium tracking-[0.2em] text-ink uppercase">
          {t('address.contact')}
        </legend>
        <Input
          label={t('fields.name')}
          autoComplete="name"
          {...register('name')}
          error={errorText(errors.name)}
        />
        <Input
          label={t('fields.phone')}
          type="tel"
          autoComplete="tel-national"
          leftIcon={<span className="text-sm text-ink">+91</span>}
          inputClassName="pl-12"
          {...digitsOnly('phone', 10)}
          error={errorText(errors.phone)}
          hint={t('address.phoneHint')}
        />
        <Input
          label={t('fields.emailOptional')}
          type="email"
          autoComplete="email"
          className="sm:col-span-2"
          {...register('email')}
          error={errorText(errors.email)}
          hint={t('address.emailHint')}
        />
      </fieldset>

      <div className="border-t border-line pt-6">
        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-4 text-xs font-medium tracking-[0.2em] text-ink uppercase">
            {t('address.address')}
          </legend>
          <div>
            <Input
              label={t('address.pincode')}
              autoComplete="postal-code"
              {...digitsOnly('pincode', 6)}
              error={errorText(errors.pincode)}
              rightSlot={
                pin.status === 'loading' ? (
                  <Spinner className="mr-2 size-4" />
                ) : pin.status === 'ok' ? (
                  <CheckCircle2 className="mr-2 size-4 text-success" />
                ) : null
              }
            />
            <p aria-live="polite" className="mt-1.5 text-xs">
              {pin.status === 'ok' && (
                <span className="text-success">
                  {t('address.weDeliver', { place: pin.data.city || pin.data.state })}
                  {pin.data.cod && ` · ${t('address.cod')}`}
                </span>
              )}
              {pin.status === 'notFound' && (
                <span className="flex items-start gap-1 text-danger">
                  <AlertCircle className="mt-px size-3.5 shrink-0" />
                  {t('address.pinNotFound')}
                </span>
              )}
              {pin.status === 'unknown' && (
                <span className="text-muted">{t('address.fillYourself')}</span>
              )}
            </p>
          </div>
          <div className="hidden sm:block" />
          <Input
            label={t('address.line1')}
            autoComplete="address-line1"
            className="sm:col-span-2"
            {...register('line1')}
            error={errorText(errors.line1)}
          />
          <Input
            label={t('address.line2')}
            autoComplete="address-line2"
            className="sm:col-span-2"
            {...register('line2')}
            error={errorText(errors.line2)}
          />
          <Input
            label={t('address.landmark')}
            className="sm:col-span-2"
            {...register('landmark')}
            error={errorText(errors.landmark)}
          />
          <Input
            label={t('address.city')}
            autoComplete="address-level2"
            {...register('city')}
            error={errorText(errors.city)}
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor={stateId} className="text-xs font-medium tracking-wide text-ink">
              {t('address.state')}
            </label>
            <select
              id={stateId}
              autoComplete="address-level1"
              {...register('state')}
              aria-invalid={errors.state ? true : undefined}
              className={cn(
                'h-12 w-full border bg-white px-3 text-[15px] text-ink outline-none focus:border-primary',
                errors.state ? 'border-danger' : 'border-line',
              )}
            >
              <option value="">{t('address.selectState')}</option>
              {STATES.map((state) => (
                <option key={state}>{state}</option>
              ))}
            </select>
            {errors.state && (
              <p role="alert" className="text-xs text-danger">
                {errorText(errors.state)}
              </p>
            )}
          </div>
        </fieldset>
      </div>

      <div className="flex flex-col gap-4 border-t border-line pt-6">
        <div role="radiogroup" aria-label={t('address.type')} className="flex gap-2">
          {ADDRESS_TYPES.map((value) => (
            <label key={value} className="cursor-pointer">
              <input type="radio" value={value} {...register('type')} className="peer sr-only" />
              <span
                className={cn(
                  'inline-flex h-9 items-center rounded-full border px-4 text-xs font-medium tracking-wide transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-gold',
                  type === value
                    ? 'border-primary bg-primary text-cream'
                    : 'border-line bg-white text-ink hover:border-primary',
                )}
              >
                {t(`address.types.${value}`)}
              </span>
            </label>
          ))}
        </div>
        <Checkbox label={t('address.makeDefault')} {...register('isDefault')} />
      </div>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            {t('profile.cancel')}
          </Button>
        )}
        <Button type="submit" loading={isSubmitting} className="sm:min-w-48">
          {submitLabel ?? t('address.save')}
        </Button>
      </div>
    </form>
  );
}
