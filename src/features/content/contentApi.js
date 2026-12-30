import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/api/apiClient';

/**
 * Website parts the team edits in the admin (Website section): the home
 * page, lookbook, reels and the info pages.
 */

const FIVE_MINUTES = 5 * 60_000;

/** The home page's query; main.jsx starts it while the app is still loading. */
export const homeContentQuery = {
  queryKey: ['store', 'home'],
  queryFn: () => apiClient.get('/store/home'),
  staleTime: FIVE_MINUTES,
};

/** { slides, brandLine, edits, story, lookbook | null, newArrivals, bags | null } */
export function useHomeContent() {
  return useQuery({ ...homeContentQuery, select: (response) => response.data });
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
