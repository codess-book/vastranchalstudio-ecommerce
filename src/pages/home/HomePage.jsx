import { BrandBanner } from '@/components/home/BrandBanner';
import { BrandStory } from '@/components/home/BrandStory';
import { CategoryArches } from '@/components/home/CategoryArches';
import { EditorialSplit } from '@/components/home/EditorialSplit';
import { HeroSlider } from '@/components/home/HeroSlider';
import { Lookbook } from '@/components/home/Lookbook';
import { Manifesto } from '@/components/home/Manifesto';
import { NewArrivals } from '@/components/home/NewArrivals';
import { PromiseStrip } from '@/components/home/PromiseStrip';
import { ShopTheReel } from '@/components/home/ShopTheReel';
import { Ticker } from '@/components/home/Ticker';
import { useCategories } from '@/config/navigation';
import { useHomeContent } from '@/features/content/contentApi';
import { Seo } from '@/components/seo/Seo';
import { absolute } from '@/lib/seo';
import { site } from '@/config/site';
import { HOME_SEO } from '@/config/seo';

/**
 * Everything here is edited in the admin: banners, brand line, edits, story
 * and lookbook (Website), categories on the home page (Categories), reels.
 * A part with nothing to show yet is left out.
 */
export default function HomePage() {
  const { data: home, isPending } = useHomeContent();
  const { data: categories = [] } = useCategories();
  const arches = categories
    .filter((c) => c.onHome && c.image)
    .map((c) => ({ label: c.label, to: `/collections/${c.slug}`, image: c.image }));

  return (
    <>
      <Seo
        description={HOME_SEO.description}
        path="/"
        jsonLd={[
          {
            '@type': 'ClothingStore',
            name: site.name,
            url: absolute('/'),
            logo: absolute('/icon-512.png'),
            image: absolute('/og-image.png'),
            telephone: site.phoneDisplay,
            ...(site.legal.email && { email: site.legal.email }),
            sameAs: [site.instagramHref],
            priceRange: '₹₹',
            areaServed: 'IN',
          },
          {
            // The name Google shows above the address in results.
            '@type': 'WebSite',
            name: site.name,
            alternateName: ['Vastranchal', 'vastranchalstudio.com'],
            url: absolute('/'),
            potentialAction: {
              '@type': 'SearchAction',
              target: `${absolute('/search')}?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          },
        ]}
      />
      {home?.slides.length ? (
        <HeroSlider slides={home.slides} />
      ) : (
        <BrandBanner loading={isPending} />
      )}
      {categories.length > 0 && <Ticker items={categories.map((c) => c.label)} />}
      {home?.brandLine.text && (
        <Manifesto eyebrow={home.brandLine.eyebrow} text={home.brandLine.text} />
      )}
      {arches.length > 0 && <CategoryArches categories={arches} />}
      {home?.newArrivals.length > 0 && <NewArrivals products={home.newArrivals} />}
      <ShopTheReel />
      {home?.lookbook && <Lookbook lookbook={home.lookbook} />}
      {home?.edits.length > 0 && <EditorialSplit edits={home.edits} />}
      {home?.story && <BrandStory story={home.story} />}
      <PromiseStrip />
    </>
  );
}
