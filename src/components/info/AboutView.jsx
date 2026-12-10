import { Gem, HandHeart, Leaf, Truck } from 'lucide-react';
import { Link } from 'react-router';
import editImage from '@/assets/demo/edit-ethnic.webp';
import storyImage from '@/assets/demo/story.webp';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';

// DRAFT copy: replace with the client's own story before launch.
const VALUES = [
  {
    icon: Gem,
    title: 'Chosen piece by piece',
    text: 'Every saree, kurta set and dress is picked by hand for its fabric, finish and drape.',
  },
  {
    icon: HandHeart,
    title: 'Made with artisans',
    text: 'We work with weavers and small workshops, so traditional craft keeps its place in everyday wear.',
  },
  {
    icon: Leaf,
    title: 'Honest pricing',
    text: 'Fair prices and real discounts: no inflated MRPs, no surprises at checkout.',
  },
  {
    icon: Truck,
    title: 'Care until it reaches you',
    text: 'Quality-checked, packed with care, shipped fast, and easy to return if it is not right.',
  },
];

export function AboutView() {
  return (
    <>
      <Container className="grid items-center gap-10 py-14 lg:grid-cols-2 lg:gap-20 lg:py-20">
        <Reveal>
          <div className="relative mx-auto max-w-md">
            <span
              aria-hidden="true"
              className="absolute -inset-3 rounded-t-full border border-gold/40"
            />
            <img
              src={storyImage}
              alt="A Vastranchal Studio saree"
              className="relative aspect-[4/5] w-full rounded-t-full object-cover"
            />
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="text-[11px] font-medium tracking-[0.3em] text-gold-dark uppercase">
            Our story
          </p>
          <h2 className="mt-4 font-serif text-4xl leading-tight font-light text-ink lg:text-5xl">
            Clothes for the moments you <em className="text-gold-dark">remember.</em>
          </h2>
          <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted">
            <p>
              Vastranchal began with a simple idea: that the clothes we wear on our biggest days,
              and our everyday ones, should feel special without feeling out of reach.
            </p>
            <p>
              From silk sarees woven in the traditions of Kanjivaram and Banaras to easy co-ord sets
              for the office, every piece in our studio is chosen for how it looks, how it feels,
              and how long it will stay in your wardrobe.
            </p>
          </div>
          <Button as={Link} to="/collections/new-arrivals" className="mt-8">
            Explore new arrivals
          </Button>
        </Reveal>
      </Container>

      <section className="border-y border-line bg-white">
        <Container className="py-14 lg:py-20">
          <p className="text-center text-[11px] font-medium tracking-[0.3em] text-gold-dark uppercase">
            What we stand for
          </p>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, text }, index) => (
              <Reveal as="li" key={title} delay={index * 0.08} className="text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-cream text-gold-dark">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-5 font-serif text-xl text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      <Container className="py-14 lg:py-20">
        <div className="relative overflow-hidden bg-primary">
          <img
            src={editImage}
            alt=""
            className="absolute inset-0 size-full object-cover opacity-35"
          />
          <div className="relative px-6 py-16 text-center text-cream sm:px-12">
            <h2 className="font-serif text-4xl font-light lg:text-5xl">
              Find your next <em className="text-gold">favourite.</em>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm text-cream/80">
              Questions about fit, fabric or an occasion? We love helping you choose.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button as={Link} to="/collections/all" variant="gold">
                Shop the collection
              </Button>
              <Button as={Link} to="/pages/contact" variant="outline">
                Talk to us
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
