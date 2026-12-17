import {
  ArrowLeft,
  Camera,
  Check,
  ImagePlus,
  LoaderCircle,
  MapPin,
  RotateCcw,
  X,
} from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { SectionCard } from '@/components/account/OrderBits';
import { FormAlert } from '@/components/auth/FormAlert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { REFUND_DAYS } from '@/config/commerce';
import { formatAddress } from '@/features/checkout/addresses';
import {
  canReturn,
  returnableOf,
  uploadReturnPhoto,
  useOrder,
  useRequestReturn,
} from '@/features/checkout/checkoutApi';
import { RETURN_REASONS, returnDaysLeft } from '@/features/checkout/orderStatus';
import { apiErrorText } from '@/i18n';
import { colorName, sizeLine } from '@/i18n/words';
import { cn } from '@/utils/cn';
import { formatPrice } from '@/utils/format';

const MAX_PHOTOS = 4;
const MAX_PHOTO_MB = 10;
// Same rule as the server's (config/returns.js).
const UPI_PATTERN = /^[\w.-]{2,256}@[a-z][a-z0-9]{1,63}$/i;

/** What goes back for these pieces: their price less their share of the coupon (as the server works it out). */
function refundFor(order, line, quantity) {
  const gross = line.price * quantity;
  const { couponDiscount, subtotal } = order.summary;
  if (!couponDiscount || !subtotal) return gross;
  return Math.max(0, gross - Math.round((couponDiscount * gross) / subtotal));
}

/** One order line: tick it, then choose how many and why. */
function LineChoice({ line, left, choice, onChange, showErrors }) {
  const { t } = useTranslation('orders');
  const selected = Boolean(choice);

  if (left === 0) {
    return (
      <div className="flex gap-4 border border-line p-4 opacity-60">
        <img src={line.image} alt="" className="aspect-[3/4] w-16 shrink-0 object-cover" />
        <span className="min-w-0 flex-1 text-sm">
          <span className="block text-ink">{line.name}</span>
          <span className="mt-1 block text-xs text-muted">{t('returns.form.alreadyIn')}</span>
        </span>
      </div>
    );
  }

  return (
    <div className={cn('border transition-colors', selected ? 'border-primary' : 'border-line')}>
      <label className="flex cursor-pointer gap-4 p-4">
        <input
          type="checkbox"
          checked={selected}
          onChange={(event) =>
            onChange(event.target.checked ? { reason: '', quantity: left } : null)
          }
          className="mt-1 size-4 shrink-0 accent-primary"
        />
        <img
          src={line.image}
          alt=""
          className="aspect-[3/4] w-16 shrink-0 bg-cream-dark object-cover"
        />
        <span className="min-w-0 flex-1 text-sm">
          <span className="block text-ink">{line.name}</span>
          <span className="mt-1 block text-xs text-muted">
            {sizeLine(line.size)}
            {line.color && ` · ${colorName(line.color)}`} ·{' '}
            {t('line.qty', { count: line.quantity })}
          </span>
          <span className="mt-1 block font-medium text-ink">{formatPrice(line.price)}</span>
        </span>
      </label>

      <AnimatePresence initial={false}>
        {selected && (
          <m.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="space-y-5 border-t border-line bg-cream/30 p-4 sm:pl-12">
              {left > 1 && (
                <label className="flex items-center gap-2 text-xs text-muted">
                  {t('returns.form.quantity')}
                  <select
                    value={choice.quantity}
                    onChange={(event) =>
                      onChange({ ...choice, quantity: Number(event.target.value) })
                    }
                    className="h-9 border border-line bg-white px-2 text-sm text-ink"
                  >
                    {Array.from({ length: left }, (_, i) => i + 1).map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
              )}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`reason-${line.id}`}
                  className="text-xs font-medium tracking-wide text-ink"
                >
                  {t('returns.form.reason')}
                </label>
                <select
                  id={`reason-${line.id}`}
                  value={choice.reason}
                  onChange={(event) => onChange({ ...choice, reason: event.target.value })}
                  className={cn(
                    'h-11 w-full max-w-sm border bg-white px-3 text-sm text-ink outline-none focus:border-primary',
                    showErrors && !choice.reason ? 'border-danger' : 'border-line',
                  )}
                >
                  <option value="" disabled>
                    {t('returns.form.chooseReason')}
                  </option>
                  {RETURN_REASONS.map((reason) => (
                    <option key={reason.value} value={reason.value}>
                      {t(`returns.reasons.${reason.value}`)}
                    </option>
                  ))}
                </select>
                {showErrors && !choice.reason && (
                  <p role="alert" className="text-xs text-danger">
                    {t('returns.form.tellWhy')}
                  </p>
                )}
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Photos go up as soon as they are picked, so sending the request is quick.
 * Each shows a spinner until Cloudinary has it.
 */
function PhotoPicker({ photos, setPhotos, required, showErrors }) {
  const { t } = useTranslation('orders');
  const [inputKey, setInputKey] = useState(0);

  const add = (files) => {
    const room = MAX_PHOTOS - photos.length;
    const picked = [...files].filter((file) => file.type.startsWith('image/')).slice(0, room);
    const tooBig = picked.filter((file) => file.size > MAX_PHOTO_MB * 1024 * 1024);
    if (tooBig.length) toast.error(t('returns.form.photoTooBig', { mb: MAX_PHOTO_MB }));
    for (const file of picked.filter((f) => !tooBig.includes(f))) {
      const key = `${file.name}-${file.size}-${Math.random()}`;
      const preview = URL.createObjectURL(file);
      setPhotos((all) => [...all, { key, preview, uploading: true }]);
      uploadReturnPhoto(file)
        .then((saved) =>
          setPhotos((all) =>
            all.map((p) => (p.key === key ? { ...p, ...saved, uploading: false } : p)),
          ),
        )
        .catch(() => {
          toast.error(t('returns.form.photoFailed'));
          URL.revokeObjectURL(preview);
          setPhotos((all) => all.filter((p) => p.key !== key));
        });
    }
    setInputKey((k) => k + 1);
  };

  const remove = (photo) => {
    URL.revokeObjectURL(photo.preview);
    setPhotos((all) => all.filter((p) => p.key !== photo.key));
  };

  const missing = showErrors && required && !photos.length;
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {photos.map((photo, index) => (
          <div key={photo.key} className="relative">
            <img
              src={photo.preview}
              alt={t('returns.form.photo', { n: index + 1 })}
              className={cn(
                'size-20 border border-line object-cover',
                photo.uploading && 'opacity-50',
              )}
            />
            {photo.uploading && (
              <LoaderCircle className="absolute inset-0 m-auto size-6 animate-spin text-ink" />
            )}
            <button
              type="button"
              onClick={() => remove(photo)}
              aria-label={t('returns.form.removePhoto', { n: index + 1 })}
              className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-ink text-white"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}
        {photos.length < MAX_PHOTOS && (
          <label
            className={cn(
              'flex size-20 cursor-pointer flex-col items-center justify-center gap-1 border border-dashed text-[10px] tracking-wide text-muted uppercase transition-colors hover:border-gold hover:text-ink',
              missing ? 'border-danger' : 'border-gold/50',
            )}
          >
            <ImagePlus className="size-5" />
            {t('returns.form.addPhoto')}
            <input
              key={inputKey}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(event) => add(event.target.files)}
            />
          </label>
        )}
      </div>
      <p className={cn('mt-2 text-xs', missing ? 'text-danger' : 'text-muted')}>
        {required
          ? t('returns.form.photoNeeded')
          : t('returns.form.photoOptional', { max: MAX_PHOTOS })}
      </p>
    </div>
  );
}

export default function ReturnRequestPage() {
  const { t } = useTranslation('orders');
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { data: order, isPending, error } = useOrder(orderId);
  const submit = useRequestReturn();
  const [choices, setChoices] = useState({});
  const [photos, setPhotos] = useState([]);
  const [comment, setComment] = useState('');
  const [upi, setUpi] = useState('');
  const [showErrors, setShowErrors] = useState(false);

  if (isPending) return <Skeleton className="h-96 w-full" />;
  if (error || !order || !canReturn(order)) {
    return <Navigate to={`/account/orders/${orderId}`} replace />;
  }

  const picked = Object.entries(choices).filter(([, choice]) => choice);
  const lines = new Map(order.items.map((line) => [line.id, line]));
  const needsPhoto = picked.some(
    ([, c]) => RETURN_REASONS.find((r) => r.value === c.reason)?.needsPhoto,
  );
  const refund = picked.reduce(
    (sum, [id, c]) => sum + refundFor(order, lines.get(id), c.quantity),
    0,
  );
  const cod = order.paymentMethod === 'cod';
  const daysLeft = returnDaysLeft(order);
  const uploading = photos.some((p) => p.uploading);
  const upiOk = UPI_PATTERN.test(upi.trim());

  const problems = [
    !picked.length && t('returns.form.problems.items'),
    picked.some(([, c]) => !c.reason) && t('returns.form.problems.reasons'),
    needsPhoto && !photos.length && t('returns.form.problems.photo'),
    cod && !upiOk && t('returns.form.problems.upi'),
  ].filter(Boolean);

  const send = () => {
    setShowErrors(true);
    if (problems.length || uploading) return;
    submit.mutate(
      {
        number: order.number,
        items: picked.map(([lineId, c]) => ({ lineId, quantity: c.quantity, reason: c.reason })),
        comment: comment.trim(),
        photos: photos.map(({ url, publicId }) => ({ url, publicId })),
        upi: cod ? upi.trim() : undefined,
      },
      {
        onSuccess: () => {
          photos.forEach((p) => URL.revokeObjectURL(p.preview));
          toast.success(t('returns.form.sent'));
          navigate(`/account/orders/${order.id}`, { replace: true });
        },
      },
    );
  };

  return (
    <div>
      <Link
        to={`/account/orders/${order.id}`}
        className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-muted uppercase hover:text-ink"
      >
        <ArrowLeft className="size-4" /> {t('returns.form.back', { number: order.id })}
      </Link>
      <div className="mt-5 mb-8">
        <h2 className="font-serif text-3xl font-light text-ink">{t('returns.form.title')}</h2>
        <p className="mt-1 text-sm text-muted">
          <Trans
            t={t}
            i18nKey="returns.form.intro"
            count={daysLeft}
            components={[
              <Link
                key="policy"
                to="/pages/returns"
                className="text-gold-dark underline-offset-4 hover:underline"
              />,
            ]}
          />
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <SectionCard title={t('returns.form.step1')}>
            <div className="space-y-3">
              {order.items.map((line) => (
                <LineChoice
                  key={line.id}
                  line={line}
                  left={returnableOf(order, line.id)}
                  choice={choices[line.id]}
                  showErrors={showErrors}
                  onChange={(choice) => setChoices((all) => ({ ...all, [line.id]: choice }))}
                />
              ))}
            </div>
          </SectionCard>

          <SectionCard title={t('returns.form.step2')}>
            <div className="space-y-5">
              <PhotoPicker
                photos={photos}
                setPhotos={setPhotos}
                required={needsPhoto}
                showErrors={showErrors}
              />
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="return-comment"
                  className="text-xs font-medium tracking-wide text-ink"
                >
                  {t('returns.form.comment')}
                </label>
                <textarea
                  id="return-comment"
                  rows={3}
                  maxLength={500}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  className="w-full resize-y border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary"
                />
              </div>
            </div>
          </SectionCard>

          {cod && (
            <SectionCard title={t('returns.form.step3')}>
              <Input
                label={t('returns.form.upi')}
                placeholder="name@okhdfcbank"
                value={upi}
                autoComplete="off"
                inputMode="email"
                onChange={(event) => setUpi(event.target.value)}
                error={showErrors && !upiOk ? t('returns.form.upiError') : undefined}
                hint={t('returns.form.upiHint')}
                className="max-w-sm"
              />
            </SectionCard>
          )}
        </div>

        <div className="space-y-6 xl:sticky xl:top-28 xl:self-start">
          <SectionCard title={t('returns.form.pickupFrom')}>
            <p className="flex items-start gap-2 text-sm text-muted">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold-dark" />
              <span>
                <span className="block font-medium text-ink">{order.address.name}</span>
                {formatAddress(order.address, t('payment.near'))}
              </span>
            </p>
            <p className="mt-3 text-xs text-muted">{t('returns.form.pickupNote')}</p>
          </SectionCard>

          <SectionCard title={t('returns.form.summary')}>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">{t('returns.form.pieces')}</dt>
                <dd className="text-ink">{picked.reduce((n, [, c]) => n + c.quantity, 0)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base">
                <dt className="font-medium text-ink">{t('returns.form.refund')}</dt>
                <dd className="font-semibold text-ink">{formatPrice(refund)}</dd>
              </div>
            </dl>
            {refund > 0 && (
              <p className="mt-3 text-xs text-muted">
                {t(cod ? 'returns.form.refundUpi' : 'returns.form.refundOriginal', {
                  days: REFUND_DAYS,
                })}
              </p>
            )}
            {order.summary.couponDiscount > 0 && (
              <p className="mt-2 text-xs text-muted">{t('returns.form.couponShare')}</p>
            )}
            {showErrors && problems.length > 0 && (
              <ul className="mt-4 space-y-1 text-xs text-danger" role="alert">
                {problems.map((problem) => (
                  <li key={problem}>• {problem}</li>
                ))}
              </ul>
            )}
            <FormAlert className="mt-4">{submit.error && apiErrorText(submit.error)}</FormAlert>
            <Button
              fullWidth
              size="lg"
              className="mt-5"
              loading={submit.isPending}
              disabled={uploading}
              onClick={send}
            >
              <RotateCcw className="size-4" />{' '}
              {uploading ? t('returns.form.uploading') : t('returns.form.submit')}
            </Button>
          </SectionCard>

          <p className="flex items-start gap-2 px-1 text-xs text-muted">
            <Camera className="mt-0.5 size-4 shrink-0" />
            {t('returns.form.tip')}
          </p>
          <p className="flex items-start gap-2 px-1 text-xs text-muted">
            <Check className="mt-0.5 size-4 shrink-0" />
            {t('returns.form.updates')}
          </p>
        </div>
      </div>
    </div>
  );
}
