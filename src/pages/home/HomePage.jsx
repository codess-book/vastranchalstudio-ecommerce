import { m, useScroll, useSpring } from 'motion/react';
import { useState } from 'react';
import { BrandBanner } from '@/components/home/BrandBanner';
import { BrandStory } from '@/components/home/BrandStory';
import { CategoryArches } from '@/components/home/CategoryArches';
import { EditorialSplit } from '@/components/home/EditorialSplit';
import { HeroSlider } from '@/components/home/HeroSlider';
import { createIntroGate, shouldPlayIntro } from '@/components/home/intro';
import { IntroCurtain } from '@/components/home/IntroCurtain';
import { Lookbook } from '@/components/home/Lookbook';
import { Manifesto } from '@/components/home/Manifesto';
import { NewArrivals } from '@/components/home/NewArrivals';
import { PromiseStrip } from '@/components/home/PromiseStrip';
import { ShopTheReel } from '@/components/home/ShopTheReel';
import { Ticker } from '@/components/home/Ticker';
import { useCategories } from '@/config/navigation';
import { useHomeContent } from '@/features/content/contentApi';

/**
 * Everything here is edited in the admin: banners, brand line, edits, story
 * and lookbook (Website), categories on the home page (Categories), reels.
 * A part with nothing to show yet is left out.
 *
 * The first visit of a session opens with a short curtain scene; the hero's
 * entrance plays as the curtain parts. A thin gold line at the top shows how
 * far down the page the visitor is.
 */
export default function HomePage() {
  const { data: home, isPending } = useHomeContent();
  const [intro] = useState(shouldPlayIntro);
  const [gate] = useState(() => createIntroGate(!intro));
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const { data: categories = [] } = useCategories();
  const arches = categories
    .filter((c) => c.onHome && c.image)
    .map((c) => ({ label: c.label, to: `/collections/${c.slug}`, image: c.image }));

  return (
    <>
      {intro && <IntroCurtain onOpen={gate.open} />}
      <m.div
        aria-hidden="true"
        style={{ scaleX: progress, originX: 0 }}
        className="fixed inset-x-0 top-0 z-[60] h-0.5 bg-gradient-to-r from-gold-dark via-gold to-champagne"
      />
      {home?.slides.length ? (
        <HeroSlider slides={home.slides} gate={gate} />
      ) : (
        <BrandBanner loading={isPending} gate={gate} />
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
