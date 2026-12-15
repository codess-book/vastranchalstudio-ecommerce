import { CheckCircle2, CircleX, Truck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { STATUS } from '@/features/checkout/orderStatus';
import { cn } from '@/utils/cn';

const TONES = {
  gold: 'bg-gold-light/60 text-gold-dark',
  success: 'bg-success/10 text-success',
  danger: 'bg-danger/10 text-danger',
};

export function StatusBadge({ status, className }) {
  const { t } = useTranslation('orders');
  const meta = STATUS[status] ?? STATUS.placed;
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 text-[10px] leading-none font-semibold tracking-[0.15em] uppercase',
        TONES[meta.tone],
        className,
      )}
    >
      {t(`status.${status}`)}
    </span>
  );
}

export function StatusIcon({ status, className }) {
  const stopped = status === 'cancelled' || status === 'expired';
  const Icon = status === 'delivered' ? CheckCircle2 : stopped ? CircleX : Truck;
  const tone = status === 'delivered' ? 'text-success' : stopped ? 'text-danger' : 'text-gold-dark';
  return <Icon className={cn('size-5 shrink-0', tone, className)} />;
}

/** Overlapping thumbnails, "+2" when there are more. */
export function ItemThumbs({ items, max = 3 }) {
  const shown = items.slice(0, max);
  const extra = items.length - shown.length;
  return (
    <div className="flex -space-x-3">
      {shown.map((item) => (
        <img
          key={item.id}
          src={item.image}
          alt=""
          className="aspect-[3/4] w-14 border-2 border-white bg-cream-dark object-cover shadow-sm"
        />
      ))}
      {extra > 0 && (
        <span className="grid aspect-[3/4] w-14 place-items-center border-2 border-white bg-cream-dark text-xs font-medium text-ink">
          +{extra}
        </span>
      )}
    </div>
  );
}

export function SectionCard({ title, action, children, className }) {
  return (
    <section className={cn('border border-line bg-white', className)}>
      {title && (
        <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <h2 className="font-sans text-xs font-medium tracking-[0.2em] text-ink uppercase">
            {title}
          </h2>
          {action}
        </header>
      )}
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

export function PageTitle({ title, children, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="font-serif text-3xl font-light text-ink">{title}</h2>
        {children && <p className="mt-1 text-sm text-muted">{children}</p>}
      </div>
      {action}
    </div>
  );
}
