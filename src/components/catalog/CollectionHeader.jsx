import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Container } from '@/components/ui/Container';
import { cn } from '@/utils/cn';

const PRESETS = ['all', 'ethnic', 'western', 'bags', 'new-arrivals', 'bestsellers', 'sale'];

/**
 * The fixed collections (all, ethnic, sale…) have their words in the locale
 * files. A category keeps the name the team typed; only its eyebrow is ours.
 */
function translated(collection, t) {
  if (PRESETS.includes(collection.slug)) {
    const copy = (field) =>
      t(`collections.${collection.slug}.${field}`, { defaultValue: collection[field] });
    return {
      ...collection,
      title: copy('title'),
      emphasis: copy('emphasis'),
      eyebrow: copy('eyebrow'),
      description: copy('description'),
    };
  }
  if (collection.group) {
    return {
      ...collection,
      eyebrow: t(`collections.group.${collection.group}`, { defaultValue: collection.eyebrow }),
    };
  }
  return collection;
}

/** Breadcrumb, serif title, description and sibling-category chips. */
export function CollectionHeader({ collection: raw, total }) {
  const { t } = useTranslation('catalog');
  const collection = translated(raw, t);
  return (
    <section className="relative overflow-hidden border-b border-line bg-cream">
      {/* Decorative outline arches on the right. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 -right-24 hidden h-[30rem] w-80 rounded-t-full border border-gold/25 md:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 -right-10 hidden h-[30rem] w-80 rounded-t-full border border-gold/15 md:block"
      />

      <Container className="relative pt-6 pb-8 lg:pt-8 lg:pb-10">
        <nav aria-label={t('collections.breadcrumb')}>
          <ol className="flex items-center gap-1.5 text-[11px] tracking-[0.18em] text-muted uppercase">
            <li>
              <Link to="/" className="hover:text-ink">
                {t('collections.home')}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3" />
            </li>
            <li aria-current="page" className="text-ink">
              {[collection.title, collection.emphasis].filter(Boolean).join(' ')}
            </li>
          </ol>
        </nav>

        <div className="mt-8 flex flex-col gap-3 lg:mt-12">
          {collection.eyebrow && (
            <p className="flex items-center gap-3 text-[11px] font-medium tracking-[0.3em] text-gold-dark uppercase">
              <span aria-hidden="true" className="h-px w-8 bg-gold" />
              {collection.eyebrow}
            </p>
          )}
          <h1 className="font-serif text-5xl leading-[1] font-light text-ink sm:text-6xl lg:text-7xl">
            {collection.title}{' '}
            {collection.emphasis && <em className="text-gold-dark">{collection.emphasis}</em>}
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-muted">
            {collection.description && <>{collection.description} </>}
            {typeof total === 'number' && (
              <span className="text-ink">{t('collections.styles', { count: total })}</span>
            )}
          </p>
        </div>

        {collection.related?.length > 0 && (
          <ul className="-mx-4 mt-7 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
            {collection.related.map((category) => {
              const active = category.slug === collection.slug;
              return (
                <li key={category.slug} className="shrink-0">
                  <Link
                    to={`/collections/${category.slug}`}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'inline-flex h-9 items-center rounded-full border px-4 text-xs tracking-wide transition-colors',
                      active
                        ? 'border-primary bg-primary text-cream'
                        : 'border-line bg-white/70 text-ink hover:border-primary',
                    )}
                  >
                    {category.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Container>
    </section>
  );
}
