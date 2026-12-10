import { MapPin, Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { PageTitle } from '@/components/account/OrderBits';
import { AddressCard } from '@/components/checkout/AddressCard';
import { AddressForm } from '@/components/checkout/AddressForm';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/features/auth/session';
import { useAddresses } from '@/features/checkout/addresses';

export default function AddressesPage() {
  const { user } = useAuth();
  const { addresses, save, remove, setDefault } = useAddresses();
  // null = closed, 'new' = adding, an id = editing that address.
  const [editing, setEditing] = useState(null);
  const editingAddress = addresses.find((a) => a.id === editing);
  const contact = { name: user.name, phone: user.phone, email: user.email };

  const onSave = (values) => {
    save(values, editingAddress?.id);
    setEditing(null);
    toast.success(editingAddress ? 'Address updated' : 'Address saved');
  };

  return (
    <div>
      <PageTitle
        title="Saved addresses"
        action={
          addresses.length > 0 && (
            <Button size="sm" onClick={() => setEditing('new')}>
              <Plus className="size-4" /> Add address
            </Button>
          )
        }
      >
        Used to speed up checkout. Your default is picked first.
      </PageTitle>

      {addresses.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <li key={address.id} className="flex">
              <div className="flex-1 [&>div]:h-full">
                <AddressCard
                  address={address}
                  onEdit={() => setEditing(address.id)}
                  onDelete={() => {
                    remove(address.id);
                    toast('Address removed');
                  }}
                  actions={
                    !address.isDefault && (
                      <button
                        type="button"
                        onClick={() => setDefault(address.id)}
                        className="ml-auto text-xs font-medium tracking-[0.15em] text-gold-dark uppercase hover:text-ink"
                      >
                        Set as default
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
              Add a new address
            </button>
          </li>
        </ul>
      ) : (
        <EmptyState
          className="border border-line bg-white"
          icon={<MapPin />}
          title="No saved addresses"
          description="Save your home or office address for a faster checkout."
          action={<Button onClick={() => setEditing('new')}>Add an address</Button>}
        />
      )}

      <Modal
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        title={editingAddress ? 'Edit address' : 'Add a new address'}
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
