import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { MapPin, PackageSearch, Truck } from 'lucide-react';
import { m } from 'motion/react';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { z } from '@/lib/zod';
import { ItemThumbs, StatusBadge } from '@/components/account/OrderBits';
import { OrderTimeline } from '@/components/account/OrderTimeline';
import { FormAlert } from '@/components/auth/FormAlert';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Input } from '@/components/ui/Input';
import { cleanPhone, phoneField } from '@/features/auth/schemas';
import { useAuth } from '@/features/auth/session';
import { trackOrder } from '@/features/checkout/checkoutApi';
import { orderHeadline } from '@/features/checkout/orderStatus';
import { apiErrorText, errorText } from '@/i18n';
import { formatDate, formatDay, formatPrice } from '@/utils/format';

const schema = z.object({
  orderId: z
    .string()
    .trim()
    .regex(/^#?\s*VS\d{10}$/i, 'orders:track.numberFormat'),
  phone: phoneField,
});

function Result({ order }) {
  const { t } = useTranslation('orders');
  return (
    <m.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-line bg-white"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-cream/50 px-5 py-4 sm:px-6">
        <div>
          <p className="text-sm font-medium tracking-wide text-ink">
            {t('track.order', { number: order.id })}
          </p>
          <p className="text-xs text-muted">
            {t('track.placed', { date: formatDate(order.createdAt) })} ·{' '}
            {formatPrice(order.summary.total)}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </header>
      <div className="grid gap-8 p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_14rem]">
        <div>
          <p className="mb-5 text-lg font-medium text-ink">{orderHeadline(order, formatDay, t)}</p>
          <OrderTimeline order={order} />
        </div>
        <div className="space-y-5 text-sm">
          <ItemThumbs items={order.items} max={4} />
          <p className="flex items-start gap-2 text-muted">
            <MapPin className="mt-0.5 size-4 shrink-0 text-gold-dark" />
            {t('track.shipTo', {
              name: order.shipTo.name,
              city: order.shipTo.city,
              pincode: order.shipTo.pincode,
            })}
          </p>
          {order.courier && order.status !== 'cancelled' && (
            <p className="flex items-start gap-2 text-muted">
              <Truck className="mt-0.5 size-4 shrink-0 text-gold-dark" />
              {order.courier.name} · <span className="text-ink">{order.courier.awb}</span>
            </p>
          )}
        </div>
      </div>
      <footer className="border-t border-line px-5 py-4 text-xs text-muted sm:px-6">
        {t('track.manage')}{' '}
        <Link
          to={`/account/orders/${order.id}`}
          className="font-medium text-gold-dark underline-offset-4 hover:underline"
        >
          {t('track.manageLink')}
        </Link>
      </footer>
    </m.div>
  );
}

export default function TrackOrderPage() {
  // Field messages are account text keys (features/auth/schemas.js).
  const { t } = useTranslation(['orders', 'account']);
  const { isLoggedIn } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { orderId: '', phone: '' } });
  const track = useMutation({ mutationFn: trackOrder });
  const phone = register('phone');

  return (
    <section className="relative overflow-hidden bg-cream">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 -right-24 hidden h-[30rem] w-80 rounded-t-full border border-gold/25 md:block"
      />
      <Container className="relative max-w-4xl py-12 lg:py-20">
        <div className="text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-white text-gold-dark">
            <PackageSearch className="size-6" />
          </span>
          <h1 className="mt-5 font-serif text-4xl font-light text-ink sm:text-5xl">
            <Trans t={t} i18nKey="track.title" components={[<em className="text-gold-dark" />]} />
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted">{t('track.text')}</p>
        </div>

        <form
          onSubmit={handleSubmit((values) => track.mutate(values))}
          noValidate
          className="mx-auto mt-10 grid max-w-2xl gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start"
        >
          <Input
            label={t('track.number')}
            placeholder="VS2612091234"
            autoCapitalize="characters"
            error={errorText(errors.orderId)}
            {...register('orderId')}
          />
          <Input
            label={t('track.phone')}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            leftIcon={<span className="text-[15px] text-ink">+91</span>}
            inputClassName="pl-13"
            error={errorText(errors.phone)}
            {...phone}
            onChange={(event) => {
              event.target.value = cleanPhone(event.target.value);
              phone.onChange(event);
            }}
          />
          <Button type="submit" size="lg" loading={track.isPending} className="sm:mt-[1.6rem]">
            {t('track.button')}
          </Button>
        </form>

        <div className="mx-auto mt-8 max-w-2xl">
          <FormAlert>{track.error && apiErrorText(track.error)}</FormAlert>
        </div>

        {track.data && (
          <div className="mt-8">
            <Result order={track.data} />
          </div>
        )}

        <p className="mt-10 text-center text-sm text-muted">
          {isLoggedIn ? (
            <Link
              to="/account/orders"
              className="font-medium text-gold-dark underline-offset-4 hover:underline"
            >
              {t('track.seeAll')}
            </Link>
          ) : (
            <>
              {t('track.haveAccount')}{' '}
              <Link
                to="/login"
                state={{ from: '/account/orders' }}
                className="font-medium text-gold-dark underline-offset-4 hover:underline"
              >
                {t('track.login')}
              </Link>
            </>
          )}
        </p>
      </Container>
    </section>
  );
}
