import { Pencil, Phone, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatAddress } from '@/features/checkout/addresses';
import { cn } from '@/utils/cn';

/**
 * Saved address with edit / delete. With `onSelect` it is a radio card
 * (checkout); without, a plain card (address book).
 */
export function AddressCard({ address, selected = false, onSelect, onEdit, onDelete, actions }) {
  const { t } = useTranslation('account');
  const selectable = Boolean(onSelect);
  const Wrapper = selectable ? 'label' : 'div';

  return (
    <div
      className={cn(
        'relative flex flex-col border bg-white p-5 transition-colors',
        selected ? 'border-primary ring-1 ring-primary' : 'border-line hover:border-muted/60',
      )}
    >
      <Wrapper className={cn('flex flex-1 gap-4', selectable && 'cursor-pointer')}>
        {selectable && (
          <input
            type="radio"
            name="address"
            checked={selected}
            onChange={onSelect}
            className="mt-1 size-4 shrink-0 accent-primary"
          />
        )}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-ink">{address.name}</span>
            <span className="border border-line px-2 py-0.5 text-[10px] font-medium tracking-[0.15em] text-muted uppercase">
              {t(`address.types.${address.type}`)}
            </span>
            {address.isDefault && (
              <span className="bg-gold-light/70 px-2 py-0.5 text-[10px] font-medium tracking-[0.15em] text-gold-dark uppercase">
                {t('address.default')}
              </span>
            )}
          </span>
          <span className="mt-2 block text-sm leading-relaxed text-muted">
            {formatAddress(address, t('address.near'))}
          </span>
          <span className="mt-2 flex items-center gap-1.5 text-sm text-ink">
            <Phone className="size-3.5 text-muted" />
            +91 {address.phone}
          </span>
        </span>
      </Wrapper>
      <div className={cn('mt-4 flex flex-wrap items-center gap-5', selectable && 'pl-8')}>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.15em] text-ink uppercase hover:text-gold-dark"
        >
          <Pencil className="size-3.5" />
          {t('address.edit')}
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.15em] text-muted uppercase hover:text-danger"
        >
          <Trash2 className="size-3.5" />
          {t('address.remove')}
        </button>
        {actions}
      </div>
    </div>
  );
}
