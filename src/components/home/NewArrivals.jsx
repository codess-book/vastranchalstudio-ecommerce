import { Reveal } from '@/components/motion/Reveal';
import { ProductCard } from '@/components/product/ProductCard';
import { Container } from '@/components/ui/Container';
import { Emphasis } from '@/components/ui/Emphasis';
import { useTranslation } from 'react-i18next';
import { useWishlist } from '@/features/wishlist/useWishlist';
import { SectionHeading } from './SectionHeading';

export function NewArrivals({ products }) {
  const { t } = useTranslation('home');
  const wishlist = useWishlist();

  return (
    <section className="bg-white py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow={t('newArrivals.eyebrow')}
          title={<Emphasis text={t('newArrivals.title')} />}
          action={{ label: t('newArrivals.all'), to: '/collections/new-arrivals' }}
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-7">
          {products.map((product, index) => (
            <Reveal key={product.slug} delay={(index % 4) * 0.08}>
              <ProductCard
                product={product}
                wishlisted={wishlist.has(product.slug)}
                onToggleWishlist={wishlist.toggle}
              />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
