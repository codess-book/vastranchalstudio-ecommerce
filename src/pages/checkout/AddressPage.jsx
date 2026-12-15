import { ArrowRight, Plus, Truck } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { AddressCard } from '@/components/checkout/AddressCard';
import { AddressForm } from '@/components/checkout/AddressForm';
import { OrderSummaryPanel } from '@/components/checkout/OrderSummaryPanel';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Spinner } from '@/components/ui/Spinner';
import { useAppliedCoupon } from '@/features/cart/coupons';
import { priceCart } from '@/features/cart/pricing';
import { useCart } from '@/features/cart/useCart';
import { useAddresses } from '@/features/checkout/addresses';
import { useAuth } from '@/features/auth/session';
import { apiErrorText } from '@/i18n';
import { formatPrice } from '@/utils/format';

const deliveryWindow = () => {
  const fmt = (days) =>
    new Date(Date.now() + days * 86_400_000).toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  return `${fmt(3)} – ${fmt(6)}`;
};

export default function AddressPage() {
  const navigate = useNavigate();
  const cart = useCart();
  const { coupon } = useAppliedCoupon();
  const summary = priceCart(cart.items, coupon);
  const { addresses, isLoading, selected, save, remove, select } = useAddresses();
  const { user } = useAuth();
  // A new address starts with the account's contact details.
  const contact = user ? { name: user.name, phone: user.phone, email: user.email } : {};
  // null = list view, 'new' = adding, an id = editing that address.
  const [editing, setEditing] = useState(null);

  const showForm = !isLoading && (addresses.length === 0 || editing !== null);
  const editingAddress = addresses.find((a) => a.id === editing);

  // The form stays open if saving fails, so nothing typed is lost.
  const onSave = async (values) => {
    try {
      await save(values, editingAddress?.id);
      setEditing(null);
      toast.success(editingAddress ? 'Address updated' : 'Address saved');
    } catch (error) {
      toast.error(apiErrorText(error));
    }
  };

  const onDelete = (address) =>
    remove(address.id).then(
      () => toast('Address removed'),
      (error) => toast.error(apiErrorText(error)),
    );

  const proceed = () => {
    toast.dismiss();
    navigate('/checkout/payment');
  };

  return (
    <Container className="py-8 lg:py-12">
      <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-14">
        <section aria-labelledby="address-title">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h1 id="address-title" className="font-serif text-3xl font-light text-ink lg:text-4xl">
              {showForm
                ? editingAddress
                  ? 'Edit address'
                  : 'Delivery address'
                : 'Select delivery address'}
            </h1>
          </div>

          {isLoading ? (
            <div className="grid min-h-60 place-items-center border border-line bg-white">
              <Spinner className="size-6" />
            </div>
          ) : showForm ? (
            <div className="border border-line bg-white p-5 sm:p-8">
              <AddressForm
                key={editing ?? 'new'}
                initial={editingAddress ?? contact}
                onSave={onSave}
                onCancel={addresses.length ? () => setEditing(null) : undefined}
                submitLabel={addresses.length ? 'Save address' : 'Save and continue'}
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div role="radiogroup" aria-label="Saved addresses" className="space-y-4">
                {addresses.map((address) => (
                  <AddressCard
                    key={address.id}
                    address={address}
                    selected={selected?.id === address.id}
                    onSelect={() => select(address.id)}
                    onEdit={() => setEditing(address.id)}
                    onDelete={() => onDelete(address)}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setEditing('new')}
                className="flex w-full items-center justify-center gap-2 border border-dashed border-muted/50 bg-white/60 py-5 text-xs font-medium tracking-[0.2em] text-ink uppercase transition-colors hover:border-primary"
              >
                <Plus className="size-4" />
                Add a new address
              </button>
              {selected && (
                <p className="flex items-center gap-2.5 bg-cream-dark/60 px-4 py-3.5 text-sm text-ink">
                  <Truck className="size-4 shrink-0 text-gold-dark" />
                  Estimated delivery to {selected.pincode}:{' '}
                  <span className="font-medium">{deliveryWindow()}</span>
                </p>
              )}
            </div>
          )}
        </section>

        <OrderSummaryPanel items={cart.items} summary={summary}>
          <Button
            size="lg"
            fullWidth
            onClick={proceed}
            disabled={!selected || showForm}
            className="hidden lg:inline-flex"
          >
            Continue to payment <ArrowRight className="size-4" />
          </Button>
        </OrderSummaryPanel>
      </div>

      {!showForm && selected && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-line bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
          <div className="flex-1">
            <p className="text-lg leading-tight font-semibold text-ink">
              {formatPrice(summary.total)}
            </p>
            <a href="#order-summary" className="text-xs font-medium text-gold-dark">
              View order
            </a>
          </div>
          <Button size="lg" onClick={proceed} className="flex-1">
            Continue
          </Button>
        </div>
      )}
    </Container>
  );
}
