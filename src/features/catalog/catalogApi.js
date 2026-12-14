import { apiClient } from '@/services/api/apiClient';

/**
 * Catalog data from the store API (/store/...). Products, categories, size
 * charts and stock are all managed in the admin panel.
 */

/** Filter object -> query string values (empty ones left out). */
const listingParams = (filters, { page = 1, limit = 12 } = {}) => ({
  page,
  limit,
  size: filters.sizes.join(',') || undefined,
  color: filters.colors.join(',') || undefined,
  price: filters.price ?? undefined,
  discount: filters.discount ?? undefined,
  sort: filters.sort,
});

/** -> { data: { collection, products, facets }, meta: { page, limit, total, totalPages } } */
export const fetchCollectionProducts = (slug, filters, paging) =>
  apiClient.get(`/store/collections/${encodeURIComponent(slug)}/products`, {
    params: listingParams(filters, paging),
  });

/** -> { data: { query, products, facets }, meta } */
export const searchProducts = (q, filters, paging) =>
  apiClient.get('/store/search', { params: { q, ...listingParams(filters, paging) } });

/** -> { data: products (max 5) }  Live results while typing. */
export const suggestProducts = (q) => apiClient.get('/store/search/suggest', { params: { q } });

/** -> { data: { product, related } } */
export const fetchProduct = (slug) => apiClient.get(`/store/products/${encodeURIComponent(slug)}`);

/** -> { data: { summary, reviews }, meta } (approved reviews only) */
export const fetchProductReviews = (slug, params = {}) =>
  apiClient.get(`/store/products/${encodeURIComponent(slug)}/reviews`, { params });

/** New reviews wait for the team's approval. -> { data: { status: 'pending' } } */
export const submitProductReview = (slug, review) =>
  apiClient.post(`/store/products/${encodeURIComponent(slug)}/reviews`, review);

/** -> { data: [{ slug, label, group, onHome, image }] } in menu order */
export const fetchCategories = () => apiClient.get('/store/categories');
