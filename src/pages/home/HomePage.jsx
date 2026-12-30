import { useState } from 'react';
import { BrandBanner } from '@/components/home/BrandBanner';
import { BagShowcase } from '@/components/home/BagShowcase';
import { BrandStory } from '@/components/home/BrandStory';
import { CategoryArches } from '@/components/home/CategoryArches';
import { CommunityInvite } from '@/components/home/CommunityInvite';
import { EditorialSplit } from '@/components/home/EditorialSplit';
import { HeroSlider } from '@/components/home/HeroSlider';
import { LogoIntro } from '@/components/home/hero/LogoIntro';
import { MIN_LOOKS, SilhouetteStory } from '@/components/home/silhouette/SilhouetteStory';
import { Lookbook } from '@/components/home/Lookbook';
import { DesignerPanels } from '@/components/home/DesignerPanels';
import { Manifesto } from '@/components/home/Manifesto';
import { NewArrivals } from '@/components/home/NewArrivals';
import { PromiseStrip } from '@/components/home/PromiseStrip';
import { ShopTheReel } from '@/components/home/ShopTheReel';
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
  const [ready, setReady] = useState(false); // the logo intro is over
  const { data: home, isPending } = useHomeContent();
  const { data: categories = [] } = useCategories();
  const arches = categories
    .filter((c) => c.onHome && c.image)
    .map((c) => ({ label: c.label, to: `/collections/${c.slug}`, image: c.image }));

  // The photos turning through the arches under the brand line: its own four
  // (else, until all four are added, the first four lookbook photos), then the
  // rest of the lookbook.
  const looks = home?.lookbook?.looks ?? [];
  const own = home?.brandLine.photos ?? [];
  const gallery = own.length === 4 ? own : [0, 1, 2, 3].map((i) => looks[i]?.image);
  const stage = [...new Set([...gallery, ...looks.map((look) => look.image)])].filter(Boolean);
  // The brand line's story turns through the lookbook's looks (they carry names and links).
  const storyLooks = looks.filter((look) => look.image);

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
      <LogoIntro onReveal={() => setReady(true)} />
      {home?.slides.length ? (
        <HeroSlider slides={home.slides} ready={ready} />
      ) : (
        <BrandBanner loading={isPending} />
      )}
      {home?.brandLine.text &&
        (storyLooks.length >= MIN_LOOKS ? (
          <SilhouetteStory {...home.brandLine} looks={storyLooks} />
        ) : gallery.every(Boolean) ? (
          <DesignerPanels {...home.brandLine} photos={stage} />
        ) : (
          <Manifesto {...home.brandLine} />
        ))}
      {arches.length > 0 && <CategoryArches categories={arches} />}
      {home?.newArrivals.length > 0 && <NewArrivals products={home.newArrivals} />}
      {home?.bags && <BagShowcase bags={home.bags} />}
      <ShopTheReel />
      {home?.lookbook && <Lookbook lookbook={home.lookbook} />}
      {home?.edits.length > 0 && <EditorialSplit edits={home.edits} />}
      {home?.story && <BrandStory story={home.story} photos={looks.map((look) => look.image)} />}
      {site.whatsappChannelHref && (
        <CommunityInvite link={site.whatsappChannelHref} photo={looks[0]?.image} />
      )}
      <PromiseStrip />
    </>
  );
}
