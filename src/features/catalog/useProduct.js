import { useQuery } from '@tanstack/react-query';
import { fetchProduct } from './catalogApi';

export const productKey = (slug) => ['catalog', 'product', slug];

export function useProduct(slug) {
  return useQuery({
    queryKey: productKey(slug),
    queryFn: () => fetchProduct(slug),
    select: (response) => response.data,
  });
}
