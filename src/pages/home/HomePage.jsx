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
import {
  categories,
  edits,
  heroSlides,
  looks,
  manifesto,
  newArrivals,
  storyImage,
  tickerItems,
} from './homeContent';

export default function HomePage() {
  return (
    <>
      <HeroSlider slides={heroSlides} />
      <Ticker items={tickerItems} />
      <Manifesto eyebrow={manifesto.eyebrow} text={manifesto.text} />
      <CategoryArches categories={categories} />
      <NewArrivals products={newArrivals} />
      <ShopTheReel />
      <Lookbook looks={looks} />
      <EditorialSplit edits={edits} />
      <BrandStory image={storyImage} />
      <PromiseStrip />
    </>
  );
}
