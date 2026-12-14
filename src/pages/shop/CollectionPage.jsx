import { Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams, useSearchParams } from 'react-router';
import { CollectionHeader } from '@/components/catalog/CollectionHeader';
import { ProductListing } from '@/components/catalog/ProductListing';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { parseFilters } from '@/features/catalog/filters';
import { useCollectionProducts } from '@/features/catalog/useCollectionProducts';
import NotFoundPage from '@/pages/NotFoundPage';

export default function CollectionPage() {
  const { t } = useTranslation('catalog');
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const query = useCollectionProducts(slug, filters);
  const first = query.data?.pages[0];

  if (query.error?.status === 404) return <NotFoundPage />;

  return (
    <>
      {first ? (
        <CollectionHeader collection={first.data.collection} total={first.meta.total} />
      ) : (
        <Container className="space-y-4 py-14">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-14 w-72" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </Container>
      )}
      <ProductListing
        // A new collection starts with fresh mobile filter drafts.
        key={slug}
        query={query}
        filters={filters}
        setSearchParams={setSearchParams}
        empty={
          <EmptyState
            icon={<Sparkles />}
            title={t('collections.emptyTitle')}
            description={t('collections.emptyText')}
            action={
              <Button as={Link} to="/collections/all" variant="secondary">
                {t('collections.shopAll')}
              </Button>
            }
          />
        }
      />
    </>
  );
}
