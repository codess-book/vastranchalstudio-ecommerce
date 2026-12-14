import { Search, SearchX } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { ProductListing } from '@/components/catalog/ProductListing';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Input } from '@/components/ui/Input';
import { parseFilters, SEARCH_SORT_OPTIONS } from '@/features/catalog/filters';
import { POPULAR_SEARCHES, useRecentSearches } from '@/features/catalog/recentSearches';
import { useSearchResults } from '@/features/catalog/useCollectionProducts';

function TermChips({ label, terms, onPick }) {
  if (!terms.length) return null;
  return (
    <div>
      <p className="mb-3 text-[11px] tracking-[0.2em] text-muted uppercase">{label}</p>
      <div className="flex flex-wrap gap-2">
        {terms.map((term) => (
          <button
            key={term.q}
            type="button"
            onClick={() => onPick(term.q)}
            className="h-9 rounded-full border border-line bg-white px-4 text-sm text-ink transition-colors hover:border-primary hover:text-primary"
          >
            {term.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function SearchPage() {
  const { t } = useTranslation(['catalog', 'common']);
  const [searchParams, setSearchParams] = useSearchParams();
  const q = (searchParams.get('q') ?? '').trim();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const query = useSearchResults(q, filters);
  const total = query.data?.pages[0]?.meta.total;
  const recent = useRecentSearches();
  const popular = POPULAR_SEARCHES.map((term) => ({
    q: term.q,
    label: t(`common:search.terms.${term.id}`),
  }));
  const recentTerms = recent.terms.map((term) => ({ q: term, label: term }));

  // A new term starts over: filters from the last search rarely still apply.
  const search = (term) => {
    const clean = term.trim();
    if (!clean) return;
    recent.add(clean);
    setSearchParams({ q: clean });
  };

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-cream">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 -right-24 hidden h-[26rem] w-80 rounded-t-full border border-gold/25 md:block"
        />
        <Container className="relative py-10 lg:py-14">
          <p className="flex items-center gap-3 text-[11px] font-medium tracking-[0.3em] text-gold-dark uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            {q ? t('search.results') : t('search.title')}
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight font-light text-ink sm:text-5xl lg:text-6xl">
            {q ? (
              <>
                <span className="text-gold-dark">“</span>
                {q}
                <span className="text-gold-dark">”</span>
              </>
            ) : (
              t('search.ask')
            )}
          </h1>
          {q && (
            <p className="mt-3 text-sm text-muted" aria-live="polite">
              {typeof total === 'number'
                ? t('search.found', { count: total })
                : t('search.searching')}
            </p>
          )}
          <form
            role="search"
            className="mt-7 max-w-xl"
            onSubmit={(event) => {
              event.preventDefault();
              search(new FormData(event.currentTarget).get('q') ?? '');
            }}
          >
            <Input
              // Re-mount when the term changes so the box shows the new term.
              key={q}
              name="q"
              type="search"
              defaultValue={q}
              autoFocus={!q}
              placeholder={t('common:search.placeholder')}
              aria-label={t('common:search.label')}
              leftIcon={<Search />}
              enterKeyHint="search"
            />
          </form>
          {!q && (
            <div className="mt-8 space-y-6">
              <TermChips label={t('search.recent')} terms={recentTerms} onPick={search} />
              <TermChips label={t('search.popular')} terms={popular} onPick={search} />
            </div>
          )}
        </Container>
      </section>

      {q && (
        <ProductListing
          key={q}
          query={query}
          filters={filters}
          setSearchParams={setSearchParams}
          keepParams={{ q }}
          sortOptions={SEARCH_SORT_OPTIONS}
          empty={
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-cream-dark text-gold-dark">
                <SearchX className="size-7" />
              </span>
              <h2 className="mt-5 font-serif text-3xl text-ink">{t('search.none', { q })}</h2>
              <p className="mt-2 max-w-sm text-sm text-muted">{t('search.noneHelp')}</p>
              <div className="mt-8 w-full max-w-md text-left">
                <TermChips label={t('search.tryThese')} terms={popular} onPick={search} />
              </div>
              <Button as={Link} to="/collections/bestsellers" variant="secondary" className="mt-8">
                {t('search.bestsellers')}
              </Button>
            </div>
          }
        />
      )}
    </>
  );
}
