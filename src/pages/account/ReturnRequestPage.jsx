import { ArrowLeft, Camera, Check, ImagePlus, MapPin, RotateCcw, X } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { SectionCard } from '@/components/account/OrderBits';
import { FormAlert } from '@/components/auth/FormAlert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { REFUND_DAYS } from '@/config/commerce';
import { useAuth } from '@/features/auth/session';
import { formatAddress } from '@/features/checkout/addresses';
import { useOrder, useRequestReturn } from '@/features/checkout/checkoutApi';
import { RETURN_REASONS, returnDaysLeft } from '@/features/checkout/orderStatus';
import { cn } from '@/utils/cn';
import { formatPrice } from '@/utils/format';

const MAX_PHOTOS = 4;
const UPI_PATTERN = /^[\w.-]{2,}@[a-z]{2,}$/i;

function Segmented({ value, onChange, options }) {
  return (
    <div className="inline-grid grid-cols-2 border border-line bg-cream/60 p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'h-9 px-4 text-xs font-medium tracking-wide transition-colors',
            value === option.value ? 'bg-primary text-cream' : 'text-muted hover:text-ink',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** One order line: tick it, then choose return/exchange, size and reason. */
function LineChoice({ line, choice, onChange, showErrors }) {
  const selected = Boolean(choice);
  const otherSizes = line.sizes?.filter((s) => s !== line.size) ?? [];
  const canExchange = otherSizes.length > 0;

  return (
    <div className={cn('border transition-colors', selected ? 'border-primary' : 'border-line')}>
      <label className="flex cursor-pointer gap-4 p-4">
        <input
          type="checkbox"
          checked={selected}
          onChange={(event) =>
            onChange(
              event.target.checked
                ? { action: 'return', reason: '', exchangeSize: '', quantity: line.quantity }
                : null,
            )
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
            Size {line.size}
            {line.color && ` · ${line.color}`} · Qty {line.quantity}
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
              <div className="flex flex-wrap items-center gap-4">
                {canExchange ? (
                  <Segmented
                    value={choice.action}
                    onChange={(action) => onChange({ ...choice, action, exchangeSize: '' })}
                    options={[
                      { value: 'return', label: 'Return for refund' },
                      { value: 'exchange', label: 'Exchange size' },
                    ]}
                  />
                ) : (
                  <p className="flex items-center gap-2 text-xs text-muted">
                    <RotateCcw className="size-3.5 text-gold-dark" />
                    Return for refund
                    {line.size === 'Free Size' && ' · one size, so no size exchange'}
                  </p>
                )}
                {line.quantity > 1 && (
                  <label className="flex items-center gap-2 text-xs text-muted">
                    Quantity
                    <select
                      value={choice.quantity}
                      onChange={(event) =>
                        onChange({ ...choice, quantity: Number(event.target.value) })
                      }
                      className="h-9 border border-line bg-white px-2 text-sm text-ink"
                    >
                      {Array.from({ length: line.quantity }, (_, i) => i + 1).map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              {choice.action === 'exchange' && (
                <div>
                  <p className="mb-2 text-xs font-medium tracking-wide text-ink">New size</p>
                  <div className="flex flex-wrap gap-2">
                    {otherSizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={choice.exchangeSize === size}
                        onClick={() => onChange({ ...choice, exchangeSize: size })}
                        className={cn(
                          'h-10 min-w-11 rounded-full border px-4 text-sm font-medium transition-colors',
                          choice.exchangeSize === size
                            ? 'border-primary bg-primary text-white'
                            : 'border-line bg-white text-ink hover:border-primary',
                        )}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                  {showErrors && !choice.exchangeSize && (
                    <p role="alert" className="mt-2 text-xs text-danger">
                      Choose the size you want instead.
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`reason-${line.id}`}
                  className="text-xs font-medium tracking-wide text-ink"
                >
                  Reason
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
                    Choose a reason
                  </option>
                  {RETURN_REASONS.map((reason) => (
                    <option key={reason.value} value={reason.value}>
                      {reason.label}
                    </option>
                  ))}
                </select>
                {showErrors && !choice.reason && (
                  <p role="alert" className="text-xs text-danger">
                    Please tell us why.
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

/** Photo picker with previews (object URLs freed on remove / leave). */
function PhotoPicker({ photos, setPhotos, required, showErrors }) {
  const inputRef = useRef(null);
  const latest = useRef(photos);
  useEffect(() => {
    latest.current = photos;
  }, [photos]);
  useEffect(() => () => latest.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  const add = (files) => {
    const room = MAX_PHOTOS - photos.length;
    const picked = [...files]
      .filter((file) => file.type.startsWith('image/') && file.size <= 8 * 1024 * 1024)
      .slice(0, room)
      .map((file) => ({ name: file.name, url: URL.createObjectURL(file) }));
    setPhotos([...photos, ...picked]);
  };
  const remove = (index) => {
    URL.revokeObjectURL(photos[index].url);
    setPhotos(photos.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {photos.map((photo, index) => (
          <div key={photo.url} className="relative">
            <img
              src={photo.url}
              alt={photo.name}
              className="size-20 border border-line object-cover"
            />
            <button
              type="button"
              onClick={() => remove(index)}
              aria-label={`Remove ${photo.name}`}
              className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-ink text-white"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}
        {photos.length < MAX_PHOTOS && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={cn(
              'flex size-20 flex-col items-center justify-center gap-1 border border-dashed text-[10px] tracking-wide text-muted uppercase transition-colors hover:border-gold hover:text-ink',
              showErrors && required && !photos.length ? 'border-danger' : 'border-gold/50',
            )}
          >
            <ImagePlus className="size-5" />
            Add
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => {
          add(event.target.files);
          event.target.value = '';
        }}
      />
      <p
        className={cn(
          'mt-2 text-xs',
          showErrors && required && !photos.length ? 'text-danger' : 'text-muted',
        )}
      >
        {required
          ? 'Photos are needed for damaged or wrong items: show the issue and the label.'
          : 'Optional. Up to 4 photos, 8 MB each.'}
      </p>
    </div>
  );
}

export default function ReturnRequestPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: order, isPending, error } = useOrder(orderId);
  const submit = useRequestReturn();
  const [choices, setChoices] = useState({});
  const [photos, setPhotos] = useState([]);
  const [comment, setComment] = useState('');
  const [upi, setUpi] = useState('');
  const [showErrors, setShowErrors] = useState(false);

  if (isPending) return <Skeleton className="h-96 w-full" />;
  if (error || order.userId !== user.id || order.returnRequest || returnDaysLeft(order) <= 0) {
    return <Navigate to={`/account/orders/${orderId}`} replace />;
  }

  const picked = Object.entries(choices).filter(([, choice]) => choice);
  const lines = new Map(order.items.map((line) => [line.id, line]));
  const needsPhoto = picked.some(
    ([, c]) => RETURN_REASONS.find((r) => r.value === c.reason)?.needsPhoto,
  );
  const refund = picked
    .filter(([, c]) => c.action === 'return')
    .reduce((sum, [id, c]) => sum + lines.get(id).price * c.quantity, 0);
  const cod = order.paymentMethod === 'cod';
  const daysLeft = returnDaysLeft(order);

  const problems = [
    !picked.length && 'Choose at least one item.',
    picked.some(([, c]) => !c.reason || (c.action === 'exchange' && !c.exchangeSize)) &&
      'Complete the details for each item.',
    needsPhoto && !photos.length && 'Add at least one photo.',
    cod && refund > 0 && !UPI_PATTERN.test(upi.trim()) && 'Enter a valid UPI ID for your refund.',
  ].filter(Boolean);

  const send = () => {
    setShowErrors(true);
    if (problems.length) return;
    submit.mutate(
      {
        orderId: order.id,
        items: picked.map(([lineId, c]) => ({ lineId, ...c })),
        comment: comment.trim(),
        photos: photos.map((p) => p.name),
        refundUpi: upi.trim(),
      },
      {
        onSuccess: () => {
          toast.success("Request received. We'll confirm your pickup within 24 hours.");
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
        <ArrowLeft className="size-4" /> Order #{order.id}
      </Link>
      <div className="mt-5 mb-8">
        <h2 className="font-serif text-3xl font-light text-ink">Return or exchange</h2>
        <p className="mt-1 text-sm text-muted">
          {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left to request. Items must be unused, with
          tags.{' '}
          <Link to="/pages/returns" className="text-gold-dark underline-offset-4 hover:underline">
            Read the policy
          </Link>
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <SectionCard title="1 · Choose items">
            <div className="space-y-3">
              {order.items.map((line) => (
                <LineChoice
                  key={line.id}
                  line={line}
                  choice={choices[line.id]}
                  showErrors={showErrors}
                  onChange={(choice) => setChoices((all) => ({ ...all, [line.id]: choice }))}
                />
              ))}
            </div>
          </SectionCard>

          <SectionCard title="2 · Photos & notes">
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
                  Anything else we should know? (optional)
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

          {cod && refund > 0 && (
            <SectionCard title="3 · Refund to">
              <Input
                label="Your UPI ID"
                placeholder="name@okbank"
                value={upi}
                onChange={(event) => setUpi(event.target.value)}
                error={
                  showErrors && !UPI_PATTERN.test(upi.trim())
                    ? 'Enter a valid UPI ID, like name@okhdfcbank.'
                    : undefined
                }
                hint="This was a Cash on Delivery order, so we'll refund to your UPI."
                className="max-w-sm"
              />
            </SectionCard>
          )}
        </div>

        <div className="space-y-6 xl:sticky xl:top-28 xl:self-start">
          <SectionCard title="Pickup from">
            <p className="flex items-start gap-2 text-sm text-muted">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold-dark" />
              <span>
                <span className="block font-medium text-ink">{order.address.name}</span>
                {formatAddress(order.address)}
              </span>
            </p>
            <p className="mt-3 text-xs text-muted">
              Free pickup in 2–3 working days. Keep the item packed with its tags.
            </p>
          </SectionCard>

          <SectionCard title="Summary">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Items</dt>
                <dd className="text-ink">{picked.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Exchanges</dt>
                <dd className="text-ink">
                  {picked.filter(([, c]) => c.action === 'exchange').length}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base">
                <dt className="font-medium text-ink">Estimated refund</dt>
                <dd className="font-semibold text-ink">{formatPrice(refund)}</dd>
              </div>
            </dl>
            {refund > 0 && (
              <p className="mt-3 text-xs text-muted">
                {cod ? 'To your UPI' : 'To your original payment method'}, within {REFUND_DAYS}{' '}
                working days after the quality check.
              </p>
            )}
            {showErrors && problems.length > 0 && (
              <ul className="mt-4 space-y-1 text-xs text-danger" role="alert">
                {problems.map((problem) => (
                  <li key={problem}>• {problem}</li>
                ))}
              </ul>
            )}
            <FormAlert className="mt-4">{submit.error?.message}</FormAlert>
            <Button fullWidth size="lg" className="mt-5" loading={submit.isPending} onClick={send}>
              <RotateCcw className="size-4" /> Submit request
            </Button>
          </SectionCard>

          <p className="flex items-start gap-2 px-1 text-xs text-muted">
            <Camera className="mt-0.5 size-4 shrink-0" />
            Tip: a photo of the tag and the issue speeds up approval.
          </p>
          <p className="flex items-start gap-2 px-1 text-xs text-muted">
            <Check className="mt-0.5 size-4 shrink-0" />
            You&apos;ll get pickup and refund updates on WhatsApp.
          </p>
        </div>
      </div>
    </div>
  );
}
