import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { z } from '@/lib/zod';
import { useAuth } from '@/features/auth/session';
import { createPersistentStore } from '@/lib/createPersistentStore';
import { queryClient } from '@/lib/queryClient';
import { apiClient } from '@/services/api/apiClient';
import { STATES } from './pincode';

/**
 * Delivery addresses, saved to the shopper's account (/account/addresses),
 * so they show on every device. Checkout needs a signed-in shopper, so
 * there is no device-only copy. The server checks the same rules again
 * and keeps exactly one default; every change answers with the whole list.
 *
 * Schema messages are text keys, shown with errorText() in the shopper's language.
 */

export const ADDRESS_TYPES = ['home', 'work', 'other'];

const TOO_LONG = 'account:form.tooLong';

export const addressSchema = z.object({
  name: z.string().trim().min(2, 'account:form.fullName').max(60, TOO_LONG),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'account:form.phone'),
  email: z.union([z.literal(''), z.email('account:form.email').max(254, TOO_LONG)]),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, 'account:form.pincode'),
  line1: z.string().trim().min(3, 'account:form.line1').max(120, TOO_LONG),
  line2: z.string().trim().min(3, 'account:form.line2').max(120, TOO_LONG),
  landmark: z.string().trim().max(80, TOO_LONG),
  city: z.string().trim().min(2, 'account:form.city').max(60, TOO_LONG),
  state: z.enum(STATES, { error: 'account:form.state' }),
  type: z.enum(ADDRESS_TYPES),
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

/** Which saved address checkout uses (just its id, on this device). */
const selectedStore = createPersistentStore('vs:address-selected', null);

const queryKey = (userId) => ['account', userId, 'addresses'];
const fetchAddresses = () => apiClient.get('/account/addresses').then((r) => r.data);
const FIVE_MINUTES = 5 * 60_000;

/** Fetches the saved addresses ahead of the address page (a copy under five minutes old is reused). */
export function prefetchAddresses(userId) {
  queryClient.prefetchQuery({
    queryKey: queryKey(userId),
    queryFn: fetchAddresses,
    staleTime: FIVE_MINUTES,
  });
}

/** Only the fields the server takes. */
const body = (values) => {
  const { id: _id, ...rest } = values;
  return Object.fromEntries(Object.keys(EMPTY_ADDRESS).map((key) => [key, rest[key]]));
};

export function useAddresses() {
  const { user } = useAuth();
  const userId = user?.id;
  const query = useQuery({
    queryKey: queryKey(userId),
    queryFn: fetchAddresses,
    enabled: Boolean(userId),
    staleTime: FIVE_MINUTES,
  });
  const addresses = query.data ?? [];
  const selectedId = selectedStore.useValue();
  const selected =
    addresses.find((a) => a.id === selectedId) ??
    addresses.find((a) => a.isDefault) ??
    addresses[0] ??
    null;

  const apply = useCallback((list) => queryClient.setQueryData(queryKey(userId), list), [userId]);

  /** Adds (no id) or edits an address; resolves to the saved one. Throws ApiError. */
  const save = useCallback(
    async (values, id) => {
      const { data } = id
        ? await apiClient.put(`/account/addresses/${id}`, body(values))
        : await apiClient.post('/account/addresses', body(values));
      apply(data);
      // A new address is first in the list (newest first).
      const address = id ? data.find((a) => a.id === id) : data[0];
      selectedStore.set(address.id);
      return address;
    },
    [apply],
  );

  const remove = useCallback(
    async (id) => {
      apply((await apiClient.delete(`/account/addresses/${id}`)).data);
      if (selectedStore.get() === id) selectedStore.set(null);
    },
    [apply],
  );

  const setDefault = useCallback(
    async (id) => apply((await apiClient.post(`/account/addresses/${id}/default`)).data),
    [apply],
  );

  const select = useCallback((id) => selectedStore.set(id), []);

  return {
    addresses,
    isLoading: Boolean(userId) && query.isPending,
    error: query.error,
    selected,
    save,
    remove,
    select,
    setDefault,
  };
}

/** "Flat 4B, Rose Apartments, MG Road, near City Mall, Indore, Madhya Pradesh 452001" */
export const formatAddress = (a, near = 'near') =>
  [a.line1, a.line2, a.landmark && `${near} ${a.landmark}`, a.city, `${a.state} ${a.pincode}`]
    .filter(Boolean)
    .join(', ');
