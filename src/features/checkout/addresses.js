import { useCallback } from 'react';
import { z } from 'zod';
import { createPersistentStore } from '@/lib/createPersistentStore';
import { STATES } from './pincode';

/**
 * Delivery addresses. Saved on this device for guests; after the auth step
 * they live in the account (/me/addresses) and this hook calls the API.
 * The backend validates with the same rules.
 */

export const ADDRESS_TYPES = [
  { value: 'home', label: 'Home' },
  { value: 'work', label: 'Work' },
  { value: 'other', label: 'Other' },
];

export const addressSchema = z.object({
  name: z.string().trim().min(2, 'Please enter the full name.').max(60),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number.'),
  email: z.union([z.literal(''), z.email('Enter a valid email address.')]),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit pincode.'),
  line1: z.string().trim().min(3, 'Enter house / flat number and building.').max(120),
  line2: z.string().trim().min(3, 'Enter the street, area or locality.').max(120),
  landmark: z.string().trim().max(80),
  city: z.string().trim().min(2, 'Enter the city.').max(60),
  state: z.enum(STATES, { error: 'Select the state.' }),
  type: z.enum(['home', 'work', 'other']),
  isDefault: z.boolean(),
});

export const EMPTY_ADDRESS = {
  name: '',
  phone: '',
  email: '',
  pincode: '',
  line1: '',
  line2: '',
  landmark: '',
  city: '',
  state: '',
  type: 'home',
  isDefault: false,
};

const addressStore = createPersistentStore('vs:addresses', []);
const selectedStore = createPersistentStore('vs:address-selected', null);

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function useAddresses() {
  const addresses = addressStore.useValue();
  const selectedId = selectedStore.useValue();
  const selected =
    addresses.find((a) => a.id === selectedId) ??
    addresses.find((a) => a.isDefault) ??
    addresses[0] ??
    null;

  const save = useCallback((values, id) => {
    const address = { ...values, id: id ?? newId() };
    addressStore.set((list) => {
      const next = id ? list.map((a) => (a.id === id ? address : a)) : [address, ...list];
      // Exactly one default: this one if asked (or if it is the only address).
      if (address.isDefault || next.length === 1) {
        return next.map((a) => ({ ...a, isDefault: a.id === address.id }));
      }
      return next.some((a) => a.isDefault)
        ? next
        : next.map((a, i) => ({ ...a, isDefault: i === 0 }));
    });
    selectedStore.set(address.id);
    return address;
  }, []);

  const remove = useCallback((id) => {
    addressStore.set((list) => {
      const rest = list.filter((a) => a.id !== id);
      if (rest.length && !rest.some((a) => a.isDefault)) rest[0] = { ...rest[0], isDefault: true };
      return rest;
    });
    if (selectedStore.get() === id) selectedStore.set(null);
  }, []);

  const select = useCallback((id) => selectedStore.set(id), []);

  const setDefault = useCallback((id) => {
    addressStore.set((list) => list.map((a) => ({ ...a, isDefault: a.id === id })));
  }, []);

  return { addresses, selected, save, remove, select, setDefault };
}

/** "Flat 4B, Rose Apartments, MG Road, near City Mall, Indore, Madhya Pradesh 452001" */
export const formatAddress = (a) =>
  [a.line1, a.line2, a.landmark && `near ${a.landmark}`, a.city, `${a.state} ${a.pincode}`]
    .filter(Boolean)
    .join(', ');
