import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/api/apiClient';

/**
 * "As seen on Instagram" reels, uploaded in the admin (Website → Reels).
 * Reel: { id, video, poster, width, height, caption, instagramUrl, products: [
 *   { slug, name, categoryLabel, image, price, mrp }] }
 * `video` is the phone-sized MP4 Cloudinary made on upload.
 */
export const fetchReels = () => apiClient.get('/store/reels');

export function useReels() {
  return useQuery({
    queryKey: ['store', 'reels'],
    queryFn: fetchReels,
    select: (response) => response.data,
    staleTime: 5 * 60_000,
  });
}
