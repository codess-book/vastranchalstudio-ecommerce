import { useQuery } from '@tanstack/react-query';
import { site } from '@/config/site';
import { PRODUCTS } from '@/features/catalog/mockCatalog';

/**
 * "As seen on Instagram" reels. DEMO DATA: the clips in
 * src/assets/demo/reels are slow pans over the demo product photos, standing
 * in for the client's own videos. In the admin step the client uploads each
 * video (stored on Cloudinary), adds a caption and an optional Instagram
 * link, and tags the products shown; this module becomes one API call
 * returning the same shape.
 *
 * Reel: { id, video, poster, caption, instagramUrl, products: [card] }
 */

const videos = import.meta.glob('/src/assets/demo/reels/*.mp4', {
  eager: true,
  import: 'default',
});
const posters = import.meta.glob('/src/assets/demo/*.webp', { eager: true, import: 'default' });

const DEMO_REELS = [
  {
    id: 'r1',
    clip: 'hero-saree',
    caption: 'Temple-border silk, draped for the festive season',
    products: ['temple-border-silk-saree-teal', 'purple-zari-silk-saree'],
  },
  {
    id: 'r2',
    clip: 'hero-lehenga',
    caption: 'Bridal blush, in motion',
    products: ['blush-bridal-lehenga'],
  },
  {
    id: 'r3',
    clip: 'p3',
    caption: 'Block print, two ways: workday to weekend',
    products: ['block-print-kurta-set-ivory', 'mul-cotton-straight-kurta'],
  },
  {
    id: 'r4',
    clip: 'hero-western',
    caption: 'The ivory gown for evening plans',
    products: ['ivory-draped-evening-gown'],
  },
  {
    id: 'r5',
    clip: 'p4',
    caption: 'Linen co-ords for slow summer days',
    products: ['printed-co-ord-set-aqua', 'floral-co-ord-set-red'],
  },
  {
    id: 'r6',
    clip: 'p1',
    caption: 'Plum Kanjivaram, every zari detail',
    products: ['kanjivaram-silk-saree-plum'],
  },
];

const bySlug = new Map(PRODUCTS.map((p) => [p.slug, p]));

const toReelProduct = (p) => ({
  slug: p.slug,
  name: p.name,
  categoryLabel: p.categoryLabel,
  image: p.images[0],
  price: p.price,
  mrp: p.mrp,
});

export async function fetchReels() {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const data = DEMO_REELS.map((reel) => ({
    id: reel.id,
    video: videos[`/src/assets/demo/reels/${reel.clip}.mp4`],
    poster: posters[`/src/assets/demo/${reel.clip}.webp`],
    caption: reel.caption,
    // Optional per reel: a link to the original Instagram post.
    instagramUrl: site.instagramHref,
    products: reel.products
      .map((slug) => bySlug.get(slug))
      .filter(Boolean)
      .map(toReelProduct),
  }));
  return { data, meta: { total: data.length } };
}

export function useReels() {
  return useQuery({
    queryKey: ['reels'],
    queryFn: fetchReels,
    select: (response) => response.data,
    staleTime: 5 * 60_000,
  });
}
