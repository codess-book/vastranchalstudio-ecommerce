import { m, useInView, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Link } from 'react-router';
import { BrandEmblem } from '@/components/brand/BrandEmblem';
import { BrandLetters } from '@/components/motion/BrandLetters';
import { Headline } from '@/components/motion/Headline';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { responsive } from '@/utils/image';

/** The shop's name stands out wherever it comes in the team's text. */
function WithName({ text }) {
  return String(text ?? '')
    .split(/(Vastranchal(?: Studio)?|वस्त्रांचल(?: स्टूडियो)?)/i)
    .map((part, i) =>
      i % 2 ? (
        <strong
          key={i}
          className="font-serif text-[1.3em] leading-none font-semibold text-gold-dark"
        >
          {part}
        </strong>
      ) : (
        part
      ),
    );
}

/** story: { eyebrow, heading, text, cta, to, image, alt } from the admin (Website → Home). */
export function BrandStory({ story }) {
  const frame = useRef(null);
  const words = useRef(null);
  const seen = useInView(words, { once: true, amount: 0.3 });
  const photoSeen = useInView(frame, { once: true, amount: 0.5 });
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-7%', '7%']);

  return (
    <section className="overflow-hidden bg-cream-dark py-20 lg:py-32">
      <Container className="grid items-center gap-12 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-20">
        <Reveal className="relative">
          <div ref={frame} className="relative aspect-[4/5] overflow-hidden rounded-t-full">
            {/* Taller than its frame, so it can drift as the page moves. */}
            <m.img
              {...responsive(story.image, { width: 416, sizes: '(min-width: 1024px) 26rem, 92vw' })}
              alt={story.alt}
              loading="lazy"
              decoding="async"
              style={{ y }}
              className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover"
            />
          </div>
          {/* The logo: on the photo's corner, or in the open space on wide screens. */}
          <BrandEmblem
            show={photoSeen}
            className="absolute -right-1 -bottom-8 w-32 sm:w-40 lg:-right-10 xl:hidden"
          />
        </Reveal>

        <div ref={words} className="relative min-w-0">
          <BrandEmblem
            show={seen}
            className="absolute right-0 bottom-0 hidden w-44 xl:grid 2xl:w-52"
          />
          {story.eyebrow && <p className="mb-4 text-sm text-gold-dark">{story.eyebrow}</p>}
          <BrandLetters
            show={seen}
            className="mb-6 text-[12vw] text-gold sm:text-7xl lg:mb-8 lg:text-[min(6vw,6rem)]"
          />
          <Headline text={story.heading} className="text-[1.7rem] sm:text-3xl lg:text-4xl" />
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-muted lg:text-base">
              <WithName text={story.text} />
            </p>
            <Button as={Link} to={story.to} size="lg" className="mt-8">
              {story.cta}
            </Button>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
