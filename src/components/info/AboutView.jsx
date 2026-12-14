import { Gem, HandHeart, Leaf, Truck } from 'lucide-react';
import { Link } from 'react-router';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Emphasis } from '@/components/ui/Emphasis';
import { cn } from '@/utils/cn';
import { responsive, sized } from '@/utils/image';

/** The value cards take these icons in turn. */
const ICONS = [Gem, HandHeart, Leaf, Truck];

/**
 * about: { eyebrow, heading, text, image, alt, values: [{ title, text }], closing: { heading, text } }
 * from the admin (Website → Pages → About us).
 */
export function AboutView({ about }) {
  const paragraphs = about.text.split(/\n\s*\n/).filter(Boolean);
  return (
    <>
      <Container
        className={cn(
          'grid items-center gap-10 py-14 lg:gap-20 lg:py-20',
          about.image && 'lg:grid-cols-2',
        )}
      >
        {about.image && (
          <Reveal>
            <div className="relative mx-auto max-w-md">
              <span
                aria-hidden="true"
                className="absolute -inset-3 rounded-t-full border border-gold/40"
              />
              <img
                {...responsive(about.image, {
                  width: 448,
                  sizes: '(min-width: 1024px) 28rem, 90vw',
                })}
                alt={about.alt}
                className="relative aspect-[4/5] w-full rounded-t-full object-cover"
              />
            </div>
          </Reveal>
        )}
        <Reveal delay={0.1} className={cn(!about.image && 'mx-auto max-w-2xl')}>
          <p className="text-[11px] font-medium tracking-[0.3em] text-gold-dark uppercase">
            {about.eyebrow}
          </p>
          <h2 className="mt-4 font-serif text-4xl leading-tight font-light text-ink lg:text-5xl">
            <Emphasis text={about.heading} />
          </h2>
          <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted">
            {paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>
          <Button as={Link} to="/collections/new-arrivals" className="mt-8">
            Explore new arrivals
          </Button>
        </Reveal>
      </Container>

      {about.values.length > 0 && (
        <section className="border-y border-line bg-white">
          <Container className="py-14 lg:py-20">
            <p className="text-center text-[11px] font-medium tracking-[0.3em] text-gold-dark uppercase">
              What we stand for
            </p>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {about.values.map(({ title, text }, index) => {
                const Icon = ICONS[index % ICONS.length];
                return (
                  <Reveal as="li" key={title} delay={index * 0.08} className="text-center">
                    <span className="mx-auto grid size-14 place-items-center rounded-full bg-cream text-gold-dark">
                      <Icon className="size-6" />
                    </span>
                    <h3 className="mt-5 font-serif text-xl text-ink">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
                  </Reveal>
                );
              })}
            </ul>
          </Container>
        </section>
      )}

      <Container className="py-14 lg:py-20">
        <div className="relative overflow-hidden bg-primary">
          {about.image && (
            <img
              src={sized(about.image, 1280)}
              alt=""
              className="absolute inset-0 size-full object-cover opacity-35"
            />
          )}
          <div className="relative px-6 py-16 text-center text-cream sm:px-12">
            <h2 className="font-serif text-4xl font-light lg:text-5xl">
              <Emphasis text={about.closing.heading} className="text-gold" />
            </h2>
            {about.closing.text && (
              <p className="mx-auto mt-4 max-w-md text-sm text-cream/80">{about.closing.text}</p>
            )}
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
