import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useEffect, useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { cleanPhone } from '@/features/auth/schemas';
import { ADDRESS_TYPES, EMPTY_ADDRESS, addressSchema } from '@/features/checkout/addresses';
import { lookupPincode, STATES } from '@/features/checkout/pincode';
import { cn } from '@/utils/cn';

/**
 * Add / edit a delivery address. Typing a 6-digit pincode looks up the
 * city and state (and whether we deliver there) and fills them in.
 */
export function AddressForm({ initial, onSave, onCancel, submitLabel = 'Save address' }) {
  const stateId = useId();
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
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
    select: (response) => response.data,
    enabled: validPin,
    staleTime: Infinity,
  });
  const pin = !validPin
    ? { status: 'idle' }
    : lookup.isPending
      ? { status: 'loading' }
      : lookup.data?.serviceable
        ? { status: 'ok', data: lookup.data }
        : { status: 'unserviceable' };

  // Fill city and state from the pincode (the shopper can still edit them).
  const found = pin.status === 'ok' ? pin.data : null;
  useEffect(() => {
    if (!found) return;
    if (found.city) setValue('city', found.city, { shouldValidate: true });
    setValue('state', found.state, { shouldValidate: true });
  }, [found, setValue]);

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
          Contact details
        </legend>
        <Input
          label="Full name"
          autoComplete="name"
          {...register('name')}
          error={errors.name?.message}
        />
        <Input
          label="Mobile number"
          type="tel"
          autoComplete="tel-national"
          leftIcon={<span className="text-sm text-ink">+91</span>}
          inputClassName="pl-12"
          {...digitsOnly('phone', 10)}
          error={errors.phone?.message}
          hint="For delivery updates and the courier."
        />
        <Input
          label="Email (optional)"
          type="email"
          autoComplete="email"
          className="sm:col-span-2"
          {...register('email')}
          error={errors.email?.message}
          hint="We'll send your order confirmation here."
        />
      </fieldset>

      <div className="border-t border-line pt-6">
        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-4 text-xs font-medium tracking-[0.2em] text-ink uppercase">
            Address
          </legend>
          <div>
            <Input
              label="Pincode"
              autoComplete="postal-code"
              {...digitsOnly('pincode', 6)}
              error={errors.pincode?.message}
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
                  We deliver to {pin.data.city || pin.data.state}
                  {pin.data.cod && ' · Cash on Delivery available'}
                </span>
              )}
              {pin.status === 'unserviceable' && (
                <span className="inline-flex items-center gap-1 text-danger">
                  <AlertCircle className="size-3.5" />
                  Sorry, we don&apos;t deliver to this pincode yet.
                </span>
              )}
            </p>
          </div>
          <div className="hidden sm:block" />
          <Input
            label="House / flat no., building"
            autoComplete="address-line1"
            className="sm:col-span-2"
            {...register('line1')}
            error={errors.line1?.message}
          />
          <Input
            label="Street, area, locality"
            autoComplete="address-line2"
            className="sm:col-span-2"
            {...register('line2')}
            error={errors.line2?.message}
          />
          <Input
            label="Landmark (optional)"
            className="sm:col-span-2"
            {...register('landmark')}
            error={errors.landmark?.message}
          />
          <Input
            label="City / district"
            autoComplete="address-level2"
            {...register('city')}
            error={errors.city?.message}
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor={stateId} className="text-xs font-medium tracking-wide text-ink">
              State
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
              <option value="">Select state</option>
              {STATES.map((state) => (
                <option key={state}>{state}</option>
              ))}
            </select>
            {errors.state && (
              <p role="alert" className="text-xs text-danger">
                {errors.state.message}
              </p>
            )}
          </div>
        </fieldset>
      </div>

      <div className="flex flex-col gap-4 border-t border-line pt-6">
        <div role="radiogroup" aria-label="Address type" className="flex gap-2">
          {ADDRESS_TYPES.map((option) => (
            <label key={option.value} className="cursor-pointer">
              <input
                type="radio"
                value={option.value}
                {...register('type')}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'inline-flex h-9 items-center rounded-full border px-4 text-xs font-medium tracking-wide transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-gold',
                  type === option.value
                    ? 'border-primary bg-primary text-cream'
                    : 'border-line bg-white text-ink hover:border-primary',
                )}
              >
                {option.label}
              </span>
            </label>
          ))}
        </div>
        <Checkbox label="Make this my default address" {...register('isDefault')} />
      </div>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          loading={isSubmitting}
          disabled={pin.status === 'unserviceable'}
          className="sm:min-w-48"
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
