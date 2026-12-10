import { discountPercent } from '@/utils/format';
import { PRICE_RANGES } from './filters';
import { CATEGORIES, COLLECTIONS, PRODUCTS } from './mockCatalog';
import { generateReviews, summarize } from './mockReviews';
import { SIZE_CHARTS } from './sizeCharts';

/**
 * Catalog data access. Today it reads the demo catalog and mimics the API
 * (latency, pagination, errors, the { data, meta } contract). In the catalog
 * step each function becomes one apiClient call, e.g.
 *   apiClient.get(`/collections/${slug}/products`, { params })
 * and nothing that uses it has to change.
 */

const LATENCY_MS = 300;
const wait = (ms = LATENCY_MS) => new Promise((resolve) => setTimeout(resolve, ms));

const notFound = (message) => {
  const error = new Error(message);
  error.status = 404;
  error.isClientError = true;
  return error;
};

const NEW_WITHIN_DAYS = 30;
const isNew = (p) => Date.now() - new Date(p.createdAt).getTime() < NEW_WITHIN_DAYS * 86_400_000;

/** Demo "database": products with their reviews and rating summary attached. */
const CATALOG = PRODUCTS.map((p) => {
  const reviews = generateReviews(p);
  const summary = summarize(reviews);
  return { ...p, reviews, rating: summary.average, reviewCount: summary.count };
});

/** Listing shape (product cards): no long description, specs or reviews. */
const toCard = (p) => ({
  slug: p.slug,
  name: p.name,
  category: p.category,
  categoryLabel: p.categoryLabel,
  group: p.group,
  images: p.cardImages,
  price: p.price,
  mrp: p.mrp,
  colors: p.colors,
  sizes: p.sizes,
  badge: p.badge,
  bestseller: p.bestseller,
  rating: p.rating,
  reviewCount: p.reviewCount,
  createdAt: p.createdAt,
  isNew: isNew(p),
});

/* ------------------------------------------------------------- collections */

function inCollection(slug, p) {
  switch (slug) {
    case 'all':
      return true;
    case 'ethnic':
    case 'western':
      return p.group === slug;
    case 'new-arrivals':
      return isNew(p);
    case 'bestsellers':
      return p.bestseller;
    case 'sale':
      return discountPercent(p.price, p.mrp) >= 20;
    default:
      return p.category === slug;
  }
}

const sorters = {
  recommended: (a, b) => Number(b.bestseller) - Number(a.bestseller) || b.rating - a.rating,
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  discount: (a, b) => discountPercent(b.price, b.mrp) - discountPercent(a.price, a.mrp),
  rating: (a, b) => b.rating - a.rating,
};

function matches(p, filters) {
  if (filters.sizes.length && !p.sizes.some((size) => filters.sizes.includes(size))) return false;
  if (filters.colors.length && !p.colors.some((c) => filters.colors.includes(c.name))) return false;
  if (filters.price) {
    const range = PRICE_RANGES.find((r) => r.value === filters.price);
    if (p.price < range.min || p.price > range.max) return false;
  }
  if (filters.discount && discountPercent(p.price, p.mrp) < Number(filters.discount)) return false;
  return true;
}

/** Options shown in the filter panel, with counts, for the whole collection. */
function buildFacets(products) {
  const count = (values) =>
    values.reduce((map, value) => map.set(value, (map.get(value) ?? 0) + 1), new Map());

  const sizes = count(products.flatMap((p) => p.sizes));
  const colors = count(products.flatMap((p) => p.colors.map((c) => c.name)));
  const hexByName = Object.fromEntries(
    products.flatMap((p) => p.colors.map((c) => [c.name, c.hex])),
  );

  return {
    sizes: [...sizes].map(([value, total]) => ({ value, count: total })),
    colors: [...colors]
      .map(([name, total]) => ({ name, hex: hexByName[name], count: total }))
      .sort((a, b) => b.count - a.count),
  };
}

/** Sibling categories shown as chips under the collection title. */
function relatedCategories(slug) {
  const group = CATEGORIES[slug]?.group ?? (['ethnic', 'western'].includes(slug) ? slug : null);
  return Object.entries(CATEGORIES)
    .filter(([, category]) => !group || category.group === group)
    .map(([value, category]) => ({ slug: value, label: category.label }));
}

/**
 * GET /collections/:slug/products?page&limit&size&color&price&discount&sort
 * -> { data: { collection, products, facets }, meta: { page, limit, total, totalPages } }
 */
export async function fetchCollectionProducts(slug, filters, { page = 1, limit = 12 } = {}) {
  await wait();

  const collection = COLLECTIONS[slug];
  if (!collection) throw notFound('Collection not found');

  const base = CATALOG.filter((p) => inCollection(slug, p));
  const filtered = base.filter((p) => matches(p, filters)).sort(sorters[filters.sort]);
  const start = (page - 1) * limit;

  return {
    data: {
      collection: { slug, ...collection, related: relatedCategories(slug) },
      products: filtered.slice(start, start + limit).map(toCard),
      facets: buildFacets(base),
    },
    meta: { page, limit, total: filtered.length, totalPages: Math.ceil(filtered.length / limit) },
  };
}

/* ------------------------------------------------------------------ search */

/** Words shoppers use for the same thing. */
const SYNONYMS = {
  sari: 'saree',
  saris: 'saree',
  kurti: 'kurta',
  kurtis: 'kurta',
  kurtas: 'kurta',
  lehnga: 'lehenga',
  lehanga: 'lehenga',
  coord: 'co-ord',
  coords: 'co-ord',
  'co-ords': 'co-ord',
  salwar: 'suit',
  frock: 'dress',
  gown: 'dress',
  blouse: 'top',
};

const normalise = (word) => {
  const w = SYNONYMS[word] ?? word;
  return w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;
};

const tokens = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map(normalise);

/** Searchable text per product, most important fields first. */
const searchIndex = new Map(
  CATALOG.map((p) => [
    p.slug,
    {
      title: tokens(`${p.name} ${p.categoryLabel}`),
      body: tokens(
        [
          p.colors.map((c) => c.name).join(' '),
          p.fabric,
          p.description,
          Object.values(p.specs).join(' '),
        ].join(' '),
      ),
    },
  ]),
);

/** 0 = no match. Every word must appear; title matches count more. */
function relevance(p, words) {
  const { title, body } = searchIndex.get(p.slug);
  let score = 0;
  for (const word of words) {
    const inTitle = title.some((t) => t.startsWith(word));
    const inBody = body.some((t) => t.startsWith(word));
    if (!inTitle && !inBody) return 0;
    score += inTitle ? 3 : 1;
  }
  return score;
}

/**
 * GET /search?q&page&limit&size&color&price&discount&sort
 * -> { data: { query, products, facets }, meta: { page, limit, total, totalPages } }
 * (Production: MongoDB Atlas Search with typo tolerance.)
 */
export async function searchProducts(q, filters, { page = 1, limit = 12 } = {}) {
  await wait();
  const words = tokens(q);
  const scored = words.length
    ? CATALOG.map((p) => ({ p, score: relevance(p, words) })).filter((r) => r.score > 0)
    : [];
  const base = scored.map((r) => r.p);
  const scoreOf = new Map(scored.map((r) => [r.p.slug, r.score]));
  const sort =
    filters.sort === 'recommended'
      ? (a, b) => scoreOf.get(b.slug) - scoreOf.get(a.slug) || sorters.recommended(a, b)
      : sorters[filters.sort];
  const filtered = base.filter((p) => matches(p, filters)).sort(sort);
  const start = (page - 1) * limit;

  return {
    data: {
      query: q,
      products: filtered.slice(start, start + limit).map(toCard),
      facets: buildFacets(base),
    },
    meta: { page, limit, total: filtered.length, totalPages: Math.ceil(filtered.length / limit) },
  };
}

/** GET /search/suggest?q -> { data: products (max 5) }  Live results while typing. */
export async function suggestProducts(q) {
  await wait(150);
  const words = tokens(q);
  if (!words.length) return { data: [] };
  return {
    data: CATALOG.map((p) => ({ p, score: relevance(p, words) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score || sorters.recommended(a.p, b.p))
      .slice(0, 5)
      .map((r) => toCard(r.p)),
  };
}

/* ----------------------------------------------------------------- product */

/** Stable pseudo-random number per string, so demo stock never flickers. */
const hash = (text) => [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

/** Size options with stock; a few sizes are sold out so the UI can show it. */
const sizeOptions = (p) =>
  p.sizes.map((value) => ({
    value,
    available: p.sizes.length === 1 || hash(p.slug + value) % 7 !== 0,
  }));

const sku = (p) =>
  `VS-${p.category.slice(0, 3).toUpperCase()}-${String(hash(p.slug) % 100000).padStart(5, '0')}`;

/**
 * GET /products/:slug
 * -> { data: { product, related } }
 */
export async function fetchProduct(slug) {
  await wait();

  const p = CATALOG.find((item) => item.slug === slug);
  if (!p) throw notFound('Product not found');

  const related = CATALOG.filter((o) => o.slug !== slug)
    .sort(
      (a, b) =>
        Number(b.category === p.category) - Number(a.category === p.category) ||
        Number(b.group === p.group) - Number(a.group === p.group) ||
        b.rating - a.rating,
    )
    .slice(0, 8)
    .map(toCard);

  // eslint-disable-next-line no-unused-vars -- reviews are served by their own endpoint
  const { reviews, cardImages, ...details } = p;

  return {
    data: {
      product: {
        ...details,
        isNew: isNew(p),
        sku: sku(p),
        sizeOptions: sizeOptions(p),
        sizeChart: SIZE_CHARTS[p.chart] ?? null,
        shipsIn: '24 hours',
      },
      related,
    },
  };
}

/* ----------------------------------------------------------------- reviews */

const reviewSorters = {
  recent: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  highest: (a, b) => b.rating - a.rating || new Date(b.createdAt) - new Date(a.createdAt),
  lowest: (a, b) => a.rating - b.rating || new Date(b.createdAt) - new Date(a.createdAt),
  helpful: (a, b) => b.helpful - a.helpful,
};

/**
 * GET /products/:slug/reviews?sort&page&limit
 * -> { data: { summary, reviews }, meta: { page, limit, total, totalPages } }
 */
export async function fetchProductReviews(slug, { sort = 'recent', page = 1, limit = 5 } = {}) {
  await wait(250);

  const p = CATALOG.find((item) => item.slug === slug);
  if (!p) throw notFound('Product not found');

  const sorted = [...p.reviews].sort(reviewSorters[sort] ?? reviewSorters.recent);
  const start = (page - 1) * limit;

  return {
    data: { summary: summarize(p.reviews), reviews: sorted.slice(start, start + limit) },
    meta: { page, limit, total: sorted.length, totalPages: Math.ceil(sorted.length / limit) },
  };
}

/**
 * POST /products/:slug/reviews
 * New reviews are held for moderation (approved in the admin panel).
 * -> { data: { status: 'pending' } }
 */
export async function submitProductReview(slug, review) {
  await wait(700);
  if (!CATALOG.some((item) => item.slug === slug)) throw notFound('Product not found');
  if (!review.rating || review.body.trim().length < 20) {
    const error = new Error('Please add a rating and at least 20 characters.');
    error.status = 422;
    error.isClientError = true;
    throw error;
  }
  return { data: { status: 'pending' } };
}
