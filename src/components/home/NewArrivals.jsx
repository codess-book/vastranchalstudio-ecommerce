import { useState } from 'react';
import { toast } from 'sonner';
import { Reveal } from '@/components/motion/Reveal';
import { ProductCard } from '@/components/product/ProductCard';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from './SectionHeading';

export function NewArrivals({ products }) {
  // Local until the wishlist store exists (cart & wishlist step).
  const [wishlist, setWishlist] = useState([]);

  const toggle = (product) => {
    const saved = wishlist.includes(product.slug);
    setWishlist((list) =>
      saved ? list.filter((slug) => slug !== product.slug) : [...list, product.slug],
    );
    toast.success(saved ? 'Removed from wishlist' : 'Saved to wishlist');
  };

  return (
    <section className="bg-white py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Just in"
          title={
            <>
              New <em className="text-gold-dark">arrivals</em>
            </>
          }
          action={{ label: 'Shop all new', to: '/collections/new-arrivals' }}
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-7">
          {products.map((product, index) => (
            <Reveal key={product.slug} delay={(index % 4) * 0.08}>
              <ProductCard
                product={product}
                wishlisted={wishlist.includes(product.slug)}
                onToggleWishlist={toggle}
              />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
