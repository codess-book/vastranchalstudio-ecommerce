import { useInView } from 'motion/react';
import { useRef } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { ProductCard } from '@/components/product/ProductCard';
import { Container } from '@/components/ui/Container';
import { useTranslation } from 'react-i18next';
import { useWishlist } from '@/features/wishlist/useWishlist';
import { cn } from '@/utils/cn';
import { SectionHeading } from './SectionHeading';

// Soft grey clouds of smoke: where each sits, its size, and how long one drift takes.
const SMOKE = [
  { at: 'top-[-12%] left-[-10%]', size: 'size-[60vw] max-w-[56rem]', seconds: 26, delay: 0 },
  { at: 'top-[25%] right-[-15%]', size: 'size-[55vw] max-w-[52rem]', seconds: 32, delay: 0.3 },
  { at: 'bottom-[-20%] left-[20%]', size: 'size-[50vw] max-w-[48rem]', seconds: 29, delay: 0.6 },
];

export function NewArrivals({ products }) {
  const { t } = useTranslation('home');
  const wishlist = useWishlist();
  const ref = useRef(null);
  // The smoke rises the first time the section comes into view, then drifts while on screen.
  const entered = useInView(ref, { once: true, amount: 0.15 });
  const onScreen = useInView(ref);

  return (
    <section ref={ref} className="relative overflow-hidden bg-[#f7f6f4] py-20 lg:py-28">
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0',
          !onScreen && '[&_*]:[animation-play-state:paused]',
        )}
      >
        {SMOKE.map(({ at, size, seconds, delay }) => (
          <span
            key={at}
            style={{ transitionDelay: `${delay}s`, animationDuration: `${seconds}s` }}
            className={cn(
              'absolute rounded-full bg-[radial-gradient(closest-side,rgb(112_110_108/0.3),rgb(112_110_108/0.12)_55%,transparent)] transition-[opacity,scale] duration-[2000ms] ease-out motion-safe:animate-smoke motion-reduce:transition-none',
              at,
              size,
              entered ? 'scale-100 opacity-100' : 'scale-75 opacity-0',
            )}
          />
        ))}
      </div>
      <Container className="relative">
        <SectionHeading
          title={t('newArrivals.title')}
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
