import { ArrowRight, Clock, Search } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { POPULAR_SEARCHES, useRecentSearches } from '@/features/catalog/recentSearches';
import { useSearchSuggestions } from '@/features/catalog/useCollectionProducts';
import { formatPrice } from '@/utils/format';
import { sized } from '@/utils/image';

/** Search box with live product suggestions, recent and popular searches. */
export function SearchModal({ open, onOpenChange }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query);
  const suggestions = useSearchSuggestions(deferred);
  const recent = useRecentSearches();
  const navigate = useNavigate();
  const typing = query.trim().length >= 2;

  const close = () => {
    onOpenChange(false);
    setQuery('');
  };

  const go = (term) => {
    const q = term.trim();
    if (!q) return;
    recent.add(q);
    close();
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <Modal
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      title={t('search.title')}
      className="max-w-xl"
    >
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          go(query);
        }}
      >
        <Input
          type="search"
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('search.placeholder')}
          aria-label={t('search.label')}
          leftIcon={<Search />}
          rightSlot={suggestions.isFetching && typing ? <Spinner className="mr-2 size-4" /> : null}
          enterKeyHint="search"
        />
      </form>

      {typing ? (
        <div className="mt-5">
          {suggestions.data?.length ? (
            <ul className="-mx-2">
              {suggestions.data.map((product) => (
                <li key={product.slug}>
                  <Link
                    to={`/products/${product.slug}`}
                    onClick={() => {
                      recent.add(query);
                      close();
                    }}
                    className="flex items-center gap-4 p-2 transition-colors hover:bg-cream"
                  >
                    <img
                      src={sized(product.images[0], 160)}
                      alt=""
                      className="aspect-[3/4] w-12 shrink-0 bg-cream-dark object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-ink">{product.name}</span>
                      <span className="block text-xs text-muted">{product.categoryLabel}</span>
                    </span>
                    <span className="text-sm font-medium text-ink">
                      {formatPrice(product.price)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            !suggestions.isFetching && (
              <p className="py-4 text-sm text-muted">{t('search.noQuick')}</p>
            )
          )}
          <button
            type="button"
            onClick={() => go(query)}
            className="mt-3 flex w-full items-center justify-between border-t border-line pt-4 text-xs font-medium tracking-[0.18em] text-gold-dark uppercase hover:text-ink"
          >
            {t('search.seeAll', { query: query.trim() })}
            <ArrowRight className="size-4" />
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {recent.terms.length > 0 && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[11px] tracking-[0.14em] text-muted uppercase">
                  {t('search.recent')}
                </p>
                <button
                  type="button"
                  onClick={recent.clear}
                  className="text-[11px] tracking-[0.14em] text-muted uppercase hover:text-ink"
                >
                  {t('search.clear')}
                </button>
              </div>
              <ul>
                {recent.terms.map((term) => (
                  <li key={term}>
                    <button
                      type="button"
                      onClick={() => go(term)}
                      className="flex w-full items-center gap-3 py-2 text-left text-sm text-ink hover:text-gold-dark"
                    >
                      <Clock className="size-4 text-muted" />
                      {term}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <p className="mb-3 text-[11px] tracking-[0.14em] text-muted uppercase">
              {t('search.popular')}
            </p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term.id}
                  type="button"
                  onClick={() => go(term.q)}
                  className="rounded-full border border-line px-4 py-2 text-sm text-ink transition-colors hover:border-primary hover:text-primary"
                >
                  {t(`search.terms.${term.id}`)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
