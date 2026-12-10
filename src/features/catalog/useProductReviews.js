import { keepPreviousData, useInfiniteQuery, useMutation } from '@tanstack/react-query';
import { fetchProductReviews, submitProductReview } from './catalogApi';

export const reviewKeys = {
  list: (slug, sort) => ['catalog', 'reviews', slug, sort],
};

/** Reviews of one product, five at a time ("Show more reviews"). */
export function useProductReviews(slug, sort) {
  return useInfiniteQuery({
    queryKey: reviewKeys.list(slug, sort),
    queryFn: ({ pageParam }) => fetchProductReviews(slug, { sort, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined,
    placeholderData: keepPreviousData,
  });
}

/** Submits a review; it is published only after admin approval. */
export function useSubmitReview(slug) {
  return useMutation({
    mutationFn: (review) => submitProductReview(slug, review),
  });
}
