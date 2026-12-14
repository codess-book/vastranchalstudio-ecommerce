import { ArrowUpDown, SearchX, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { ActiveFilters } from '@/components/catalog/ActiveFilters';
import { FilterPanel } from '@/components/catalog/FilterPanel';
import { SortList, SortSelect } from '@/components/catalog/SortSelect';
import { Reveal } from '@/components/motion/Reveal';
import { ProductCard, ProductCardSkeleton } from '@/components/product/ProductCard';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Drawer } from '@/components/ui/Drawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { activeFilterCount, EMPTY_FILTERS, serializeFilters } from '@/features/catalog/filters';
import { useWishlist } from '@/features/wishlist/useWishlist';
import { cn } from '@/utils/cn';

function GridSkeleton({ count = 6 }) {
  return Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} />);
}

/**
 * Filterable, sortable product grid with "Load more": the body of both the
 * collection pages and search results. Filters live in the URL.
 *
 *   query        an infinite query whose pages are { data: { products, facets }, meta }
 *   filters      parsed from the URL;  setSearchParams  writes them back
 *   keepParams   URL params to preserve (e.g. the search term `q`)
 *   empty        shown when there are no products and no filters applied
 */
export function ProductListing({
  query,
  filters,
  setSearchParams,
  keepParams = {},
  empty,
  sortOptions,
}) {
  const { t } = useTranslation('catalog');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const wishlist = useWishlist();

  const first = query.data?.pages[0];
  const products = query.data?.pages.flatMap((page) => page.data.products) ?? [];
  const total = first?.meta.total;
  const filterCount = activeFilterCount(filters);

  const apply = (next) =>
    setSearchParams(
      { ...keepParams, ...Object.fromEntries(serializeFilters(next)) },
      { replace: true, preventScrollReset: true },
    );
  const update = (patch) => apply({ ...filters, ...patch });
  const clear = () => apply({ ...EMPTY_FILTERS, sort: filters.sort });

  // Nothing at all to show (and no filters to undo): skip the toolbar and sidebar.
  if (!query.isPending && !query.isPlaceholderData && total === 0 && filterCount === 0) {
    return <Container className="py-8 lg:py-10">{empty}</Container>;
  }

  const openFilters = () => {
    setDraft(filters);
    setFiltersOpen(true);
  };

  return (
    <>
      {/* Toolbar: sticks under the header while browsing. */}
      <div className="sticky top-16 z-30 border-b border-line bg-cream/95 backdrop-blur-md lg:top-20">
        <Container className="flex h-14 items-center justify-between gap-4">
          <div className="grid flex-1 grid-cols-2 divide-x divide-line lg:hidden">
            <button
              type="button"
              onClick={openFilters}
              className="flex items-center justify-center gap-2 text-xs font-medium tracking-[0.18em] text-ink uppercase"
            >
              <SlidersHorizontal className="size-4" />
              {t('listing.filter')}
              {filterCount > 0 && (
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-cream">
                  {filterCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSortOpen(true)}
              className="flex items-center justify-center gap-2 text-xs font-medium tracking-[0.18em] text-ink uppercase"
            >
              <ArrowUpDown className="size-4" />
              {t('listing.sort')}
            </button>
          </div>

          <p className="hidden text-xs tracking-[0.18em] text-muted uppercase lg:block">
            <SlidersHorizontal className="mr-2 inline size-4 align-[-3px] text-ink" />
            {t('listing.filters')}
            {typeof total === 'number' && (
              <span className="ml-6 normal-case tracking-normal">
                <Trans
                  t={t}
                  i18nKey="listing.showing"
                  count={total}
                  components={[<span key="n" className="text-ink" />]}
                />
              </span>
            )}
          </p>
          <div className="hidden lg:block">
            <SortSelect
              value={filters.sort}
              onChange={(sort) => update({ sort })}
              options={sortOptions}
            />
          </div>
        </Container>
      </div>

      <Container className="py-8 lg:py-10">
        <div className="lg:grid lg:grid-cols-[15rem_1fr] lg:gap-12">
          <aside aria-label={t('listing.filters')} className="hidden lg:block">
            <div className="sticky top-40 max-h-[calc(100vh-11rem)] overflow-y-auto pr-2 pb-8">
              {first ? (
                <FilterPanel facets={first.data.facets} filters={filters} onChange={update} />
              ) : (
                <div className="space-y-4">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-24 w-full" />
                </div>
              )}
            </div>
          </aside>

          <div>
            <ActiveFilters filters={filters} onChange={update} onClear={clear} />

            {query.isPending ? (
              <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-3 lg:gap-x-6">
                <GridSkeleton />
              </div>
            ) : products.length === 0 && filterCount === 0 ? (
              empty
            ) : products.length === 0 ? (
              <EmptyState
                icon={<SearchX />}
                title={t('listing.noMatch')}
                description={t('listing.noMatchText')}
                action={
                  <Button variant="secondary" onClick={clear}>
                    {t('listing.clearFilters')}
                  </Button>
                }
              />
            ) : (
              <>
                <ul
                  aria-busy={query.isPlaceholderData}
                  className={cn(
                    'grid grid-cols-2 gap-x-3 gap-y-10 transition-opacity duration-300 sm:gap-x-5 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-14',
                    query.isPlaceholderData && 'opacity-50',
                  )}
                >
                  {products.map((product, index) => (
                    <Reveal as="li" key={product.slug} delay={(index % 3) * 0.06}>
                      <ProductCard
                        product={product}
                        priority={index < 4}
                        wishlisted={wishlist.has(product.slug)}
                        onToggleWishlist={wishlist.toggle}
                      />
                    </Reveal>
                  ))}
                  {query.isFetchingNextPage && <GridSkeleton count={3} />}
                </ul>

                <div className="mx-auto mt-16 flex max-w-xs flex-col items-center gap-4 text-center">
                  <p className="text-xs text-muted">
                    <Trans
                      t={t}
                      i18nKey="listing.seen"
                      count={total}
                      values={{ shown: products.length }}
                      components={[<span key="n" className="text-ink" />]}
                    />
                  </p>
                  <div className="h-px w-full bg-line">
                    <div
                      className="h-full bg-gold transition-[width] duration-500"
                      style={{ width: `${(products.length / total) * 100}%` }}
                    />
                  </div>
                  {query.hasNextPage && (
                    <Button
                      variant="secondary"
                      fullWidth
                      loading={query.isFetchingNextPage}
                      onClick={() => query.fetchNextPage()}
                    >
                      {t('listing.loadMore')}
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </Container>

      {/* Mobile: filters as a bottom sheet, applied together. */}
      <Drawer
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        side="bottom"
        title={t('listing.filter')}
        className="rounded-t-2xl"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              onClick={() => setDraft({ ...EMPTY_FILTERS, sort: filters.sort })}
            >
              {t('listing.clearAll')}
            </Button>
            <Button
              onClick={() => {
                apply(draft);
                setFiltersOpen(false);
              }}
            >
              {t('listing.apply')}
            </Button>
          </div>
        }
      >
        <div className="px-5 py-5">
          {first && (
            <FilterPanel
              facets={first.data.facets}
              filters={draft}
              onChange={(patch) => setDraft((current) => ({ ...current, ...patch }))}
            />
          )}
        </div>
      </Drawer>

      <Drawer
        open={sortOpen}
        onOpenChange={setSortOpen}
        side="bottom"
        title={t('listing.sortBy')}
        className="rounded-t-2xl"
      >
        <SortList
          value={filters.sort}
          options={sortOptions}
          onChange={(sort) => {
            update({ sort });
            setSortOpen(false);
          }}
        />
      </Drawer>
    </>
  );
}
