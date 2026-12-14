import { BadgeCheck, MessageSquareText, PenLine, Star } from 'lucide-react';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Emphasis } from '@/components/ui/Emphasis';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useProductReviews } from '@/features/catalog/useProductReviews';
import { sizeText } from '@/i18n/words';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/format';
import { Stars } from './Stars';
import { WriteReviewModal } from './WriteReviewModal';

const SORTS = ['recent', 'helpful', 'highest', 'lowest'];

function Summary({ summary, onWrite }) {
  const { t } = useTranslation('catalog');
  return (
    <div className="flex flex-col gap-8 sm:flex-row sm:items-center lg:flex-col lg:items-stretch">
      <div>
        <p className="flex items-baseline gap-2">
          <span className="font-serif text-7xl leading-none font-light text-ink">
            {summary.average.toFixed(1)}
          </span>
          <span className="text-xl text-muted">/ 5</span>
        </p>
        <Stars value={summary.average} size="size-5" className="mt-3" />
        <p className="mt-2 text-sm text-muted">{t('reviews.basedOn', { count: summary.count })}</p>
      </div>

      <ul className="flex-1 space-y-2" aria-label={t('reviews.breakdown')}>
        {[5, 4, 3, 2, 1].map((stars) => {
          const count = summary.breakdown[stars];
          const share = summary.count ? (count / summary.count) * 100 : 0;
          return (
            <li key={stars} className="flex items-center gap-3 text-sm">
              <span className="flex w-8 items-center gap-1 text-ink">
                {stars} <Star className="size-3.5 fill-gold text-gold" aria-hidden="true" />
              </span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-cream-dark">
                <span
                  className="block h-full rounded-full bg-gold transition-[width] duration-700"
                  style={{ width: `${share}%` }}
                />
              </span>
              <span className="w-6 text-right text-xs text-muted">
                {count}
                <span className="sr-only">{t('reviews.withStars', { count: stars })}</span>
              </span>
            </li>
          );
        })}
      </ul>

      <Button variant="secondary" onClick={onWrite} className="sm:self-center lg:self-stretch">
        <PenLine className="size-4" />
        {t('reviews.write')}
      </Button>
    </div>
  );
}

function ReviewCard({ review }) {
  const { t } = useTranslation('catalog');
  return (
    <article className="border-b border-line py-7 first:pt-0">
      <div className="flex items-center justify-between gap-4">
        <Stars value={review.rating} />
        <time dateTime={review.createdAt} className="text-xs text-muted">
          {formatDate(review.createdAt)}
        </time>
      </div>
      {review.title && (
        <h3 className="mt-3 font-sans text-base font-medium text-ink">{review.title}</h3>
      )}
      <p className="mt-2 text-sm leading-relaxed text-muted">{review.body}</p>
      {(review.size || review.fit) && (
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          {review.size && (
            <span>
              <Trans
                t={t}
                i18nKey="reviews.sizeBought"
                values={{ size: sizeText(review.size) }}
                components={[<span key="v" className="text-ink" />]}
              />
            </span>
          )}
          {review.fit && (
            <span>
              <Trans
                t={t}
                i18nKey="reviews.fit"
                values={{ fit: review.fit }}
                components={[<span key="v" className="text-ink" />]}
              />
            </span>
          )}
        </p>
      )}
      <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <span className="font-medium text-ink">{review.author}</span>
        <span className="text-muted">{review.city}</span>
        {review.verified && (
          <span className="inline-flex items-center gap-1 text-success">
            <BadgeCheck className="size-3.5" />
            {t('reviews.verified')}
          </span>
        )}
      </p>
    </article>
  );
}

/** Ratings summary, sortable review list and the write-a-review form. */
export function ProductReviews({ product }) {
  const { t } = useTranslation('catalog');
  const [sort, setSort] = useState('recent');
  const [writing, setWriting] = useState(false);
  const query = useProductReviews(product.slug, sort);
  const first = query.data?.pages[0];
  const reviews = query.data?.pages.flatMap((page) => page.data.reviews) ?? [];

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="scroll-mt-24 border-t border-line py-16 lg:py-24"
    >
      <Container>
        <Reveal className="mb-10 lg:mb-14">
          <p className="mb-3 flex items-center gap-3 text-[11px] font-medium tracking-[0.28em] text-gold-dark uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            {t('reviews.eyebrow')}
          </p>
          <h2 id="reviews-title" className="text-4xl font-light text-ink lg:text-5xl">
            <Emphasis text={t('reviews.title')} />
          </h2>
        </Reveal>

        {!first ? (
          <div className="grid gap-10 lg:grid-cols-[20rem_1fr]">
            <Skeleton className="h-48 w-full" />
            <div className="space-y-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        ) : first.data.summary.count === 0 ? (
          <EmptyState
            icon={<MessageSquareText />}
            title={t('reviews.none')}
            description={t('reviews.noneText')}
            action={<Button onClick={() => setWriting(true)}>{t('reviews.write')}</Button>}
          />
        ) : (
          <div className="grid gap-12 lg:grid-cols-[20rem_1fr] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <Summary summary={first.data.summary} onWrite={() => setWriting(true)} />
            </div>

            <div>
              <div className="mb-6 flex items-center justify-between gap-4 border-b border-line pb-4">
                <p className="text-sm text-muted">
                  <Trans
                    t={t}
                    i18nKey="reviews.showing"
                    values={{ shown: reviews.length, total: first.meta.total }}
                    components={[<span key="n" className="text-ink" />]}
                  />
                </p>
                <label className="flex items-center gap-2 text-xs text-muted">
                  {t('reviews.sort')}
                  <select
                    value={sort}
                    onChange={(event) => setSort(event.target.value)}
                    className="h-9 cursor-pointer rounded-full border border-line bg-white px-3 text-sm text-ink outline-none focus:border-primary"
                  >
                    {SORTS.map((value) => (
                      <option key={value} value={value}>
                        {t(`reviews.sorts.${value}`)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className={cn('transition-opacity', query.isPlaceholderData && 'opacity-50')}>
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>

              {query.hasNextPage && (
                <div className="mt-8 flex justify-center">
                  <Button
                    variant="outline"
                    loading={query.isFetchingNextPage}
                    onClick={() => query.fetchNextPage()}
                  >
                    {t('reviews.more')}
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </Container>

      <WriteReviewModal open={writing} onOpenChange={setWriting} product={product} />
    </section>
  );
}
