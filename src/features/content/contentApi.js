import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/api/apiClient';

/**
 * Website parts the team edits in the admin (Website section): the home
 * page, lookbook, reels and the info pages.
 */

const FIVE_MINUTES = 5 * 60_000;

/** { slides, brandLine, edits, story, lookbook | null, newArrivals } */
export function useHomeContent() {
  return useQuery({
    queryKey: ['store', 'home'],
    queryFn: () => apiClient.get('/store/home'),
    select: (response) => response.data,
    staleTime: FIVE_MINUTES,
  });
}

/** about -> { kind, about } · faq -> { kind, faq } · a policy -> { kind, policy } */
export function useInfoPage(slug, { enabled = true } = {}) {
  return useQuery({
    queryKey: ['store', 'page', slug],
    queryFn: () => apiClient.get(`/store/pages/${encodeURIComponent(slug)}`),
    select: (response) => response.data,
    staleTime: FIVE_MINUTES,
    enabled,
  });
}
