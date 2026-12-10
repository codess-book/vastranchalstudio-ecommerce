import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { fetchCollectionProducts, searchProducts, suggestProducts } from './catalogApi';

export const catalogKeys = {
  all: ['catalog'],
  collection: (slug, filters) => ['catalog', 'collection', slug, filters],
  search: (q, filters) => ['catalog', 'search', q, filters],
  suggest: (q) => ['catalog', 'suggest', q],
};

const pages = {
  initialPageParam: 1,
  getNextPageParam: (last) =>
    last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined,
  // Previous results stay on screen while a new filter loads (no empty flash).
  placeholderData: keepPreviousData,
};

/** Products of a collection, page by page ("Load more"). */
export function useCollectionProducts(slug, filters) {
  return useInfiniteQuery({
    queryKey: catalogKeys.collection(slug, filters),
    queryFn: ({ pageParam }) => fetchCollectionProducts(slug, filters, { page: pageParam }),
    ...pages,
  });
}

/** Search results, same shape as a collection. */
export function useSearchResults(q, filters) {
  return useInfiniteQuery({
    queryKey: catalogKeys.search(q, filters),
    queryFn: ({ pageParam }) => searchProducts(q, filters, { page: pageParam }),
    ...pages,
  });
}

/** Live suggestions while typing in the search box. */
export function useSearchSuggestions(q) {
  const term = q.trim();
  return useQuery({
    queryKey: catalogKeys.suggest(term.toLowerCase()),
    queryFn: () => suggestProducts(term),
    select: (response) => response.data,
    enabled: term.length >= 2,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}
