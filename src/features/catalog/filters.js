/**
 * Collection filters live in the URL (?size=M,L&color=Red&price=0-1999&sort=price-asc)
 * so a filtered page can be shared, bookmarked and restored with Back.
 */

export const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'discount', label: 'Biggest discount' },
  { value: 'rating', label: 'Top rated' },
];

export const DEFAULT_SORT = 'recommended';

export const PRICE_RANGES = [
  { value: '0-1999', label: 'Under ₹2,000', min: 0, max: 1999 },
  { value: '2000-3999', label: '₹2,000 – ₹3,999', min: 2000, max: 3999 },
  { value: '4000-7999', label: '₹4,000 – ₹7,999', min: 4000, max: 7999 },
  { value: '8000-', label: '₹8,000 & above', min: 8000, max: Infinity },
];

export const DISCOUNT_OPTIONS = [
  { value: '10', label: '10% off or more' },
  { value: '20', label: '20% off or more' },
  { value: '30', label: '30% off or more' },
];

const list = (value) => (value ? value.split(',').filter(Boolean) : []);

/** URLSearchParams -> filter object. Unknown values are ignored. */
export function parseFilters(searchParams) {
  const sort = searchParams.get('sort');
  const price = searchParams.get('price');
  const discount = searchParams.get('discount');
  return {
    sizes: list(searchParams.get('size')),
    colors: list(searchParams.get('color')),
    price: PRICE_RANGES.some((range) => range.value === price) ? price : null,
    discount: DISCOUNT_OPTIONS.some((option) => option.value === discount) ? discount : null,
    sort: SORT_OPTIONS.some((option) => option.value === sort) ? sort : DEFAULT_SORT,
  };
}

/** Filter object -> URLSearchParams (empty values and the default sort are left out). */
export function serializeFilters(filters) {
  const params = new URLSearchParams();
  if (filters.sizes.length) params.set('size', filters.sizes.join(','));
  if (filters.colors.length) params.set('color', filters.colors.join(','));
  if (filters.price) params.set('price', filters.price);
  if (filters.discount) params.set('discount', filters.discount);
  if (filters.sort !== DEFAULT_SORT) params.set('sort', filters.sort);
  return params;
}

export const activeFilterCount = (filters) =>
  filters.sizes.length +
  filters.colors.length +
  (filters.price ? 1 : 0) +
  (filters.discount ? 1 : 0);

export const EMPTY_FILTERS = {
  sizes: [],
  colors: [],
  price: null,
  discount: null,
  sort: DEFAULT_SORT,
};

/** Search results sort by relevance instead of "Recommended". */
export const SEARCH_SORT_OPTIONS = SORT_OPTIONS.map((option) =>
  option.value === DEFAULT_SORT ? { ...option, label: 'Relevance', key: 'relevance' } : option,
);

/** The words shown for a filter choice, in the shopper's language. */
export const sortLabel = (t, option) =>
  t(`catalog:sorts.${option.key ?? option.value}`, { defaultValue: option.label });
export const priceLabel = (t, value) =>
  t(`catalog:prices.${value}`, {
    defaultValue: PRICE_RANGES.find((range) => range.value === value)?.label,
  });
export const discountLabel = (t, value) =>
  t(`catalog:discounts.${value}`, {
    defaultValue: DISCOUNT_OPTIONS.find((option) => option.value === value)?.label,
  });
