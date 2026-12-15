import { MapPin, Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { PageTitle } from '@/components/account/OrderBits';
import { AddressCard } from '@/components/checkout/AddressCard';
import { AddressForm } from '@/components/checkout/AddressForm';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/features/auth/session';
import { useAddresses } from '@/features/checkout/addresses';
import { apiErrorText } from '@/i18n';

export default function AddressesPage() {
  const { t } = useTranslation('account');
  const { user } = useAuth();
  const { addresses, isLoading, error, save, remove, setDefault } = useAddresses();
  // null = closed, 'new' = adding, an id = editing that address.
  const [editing, setEditing] = useState(null);
  const editingAddress = addresses.find((a) => a.id === editing);
  const contact = { name: user.name, phone: user.phone, email: user.email };

  // The form stays open if saving fails, so nothing typed is lost.
  const onSave = async (values) => {
    try {
      await save(values, editingAddress?.id);
      setEditing(null);
      toast.success(t(editingAddress ? 'address.updated' : 'address.saved'));
    } catch (saveError) {
      toast.error(apiErrorText(saveError));
    }
  };

  const run = (action, done) =>
    action.then(
      () => done && toast(done),
      (actionError) => toast.error(apiErrorText(actionError)),
    );

  if (isLoading) {
    return (
      <div className="grid min-h-60 place-items-center">
        <Spinner className="size-6" />
      </div>
    );
  }

  return (
    <div>
      <PageTitle
        title={t('address.title')}
        action={
          addresses.length > 0 && (
            <Button size="sm" onClick={() => setEditing('new')}>
              <Plus className="size-4" /> {t('address.add')}
            </Button>
          )
        }
      >
        {t('address.text')}
      </PageTitle>

      {error ? (
        <p role="alert" className="border border-danger/30 bg-danger/5 p-4 text-sm text-danger">
          {apiErrorText(error)}
        </p>
      ) : addresses.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <li key={address.id} className="flex">
              <div className="flex-1 [&>div]:h-full">
                <AddressCard
                  address={address}
                  onEdit={() => setEditing(address.id)}
                  onDelete={() => run(remove(address.id), t('address.removed'))}
                  actions={
                    !address.isDefault && (
                      <button
                        type="button"
                        onClick={() => run(setDefault(address.id))}
                        className="ml-auto text-xs font-medium tracking-[0.15em] text-gold-dark uppercase hover:text-ink"
                      >
                        {t('address.setDefault')}
                      </button>
                    )
                  }
                />
              </div>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => setEditing('new')}
              className="flex h-full min-h-44 w-full flex-col items-center justify-center gap-3 border border-dashed border-gold/50 bg-white/50 text-xs font-medium tracking-[0.2em] text-ink uppercase transition-colors hover:border-gold hover:bg-white"
            >
              <span className="grid size-11 place-items-center rounded-full bg-cream text-gold-dark">
                <Plus className="size-5" />
              </span>
              {t('address.addNew')}
            </button>
          </li>
        </ul>
      ) : (
        <EmptyState
          className="border border-line bg-white"
          icon={<MapPin />}
          title={t('address.emptyTitle')}
          description={t('address.emptyText')}
          action={<Button onClick={() => setEditing('new')}>{t('address.addFirst')}</Button>}
        />
      )}

      <Modal
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        title={t(editingAddress ? 'address.editTitle' : 'address.newTitle')}
        className="max-w-2xl"
      >
        {editing !== null && (
          <AddressForm
            key={editing}
            initial={editingAddress ?? contact}
            onSave={onSave}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  );
}
