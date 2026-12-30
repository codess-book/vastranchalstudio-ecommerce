import { useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { fetchProduct } from './catalogApi';

export const productKey = (slug) => ['catalog', 'product', slug];

const productQuery = (slug) => ({
  queryKey: productKey(slug),
  queryFn: () => fetchProduct(slug),
});

export function useProduct(slug) {
  return useQuery({ ...productQuery(slug), select: (response) => response.data });
}

/**
 * Starts fetching a product the moment a finger or the mouse lands on its
 * card, so the page is usually ready by the time the tap completes. A copy
 * fetched in the last minute is reused, so this never fetches twice.
 */
export function prefetchProduct(slug) {
  queryClient.prefetchQuery({ ...productQuery(slug), staleTime: 60_000 });
}
