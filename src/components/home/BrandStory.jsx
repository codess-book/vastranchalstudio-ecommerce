import { Link } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Emphasis } from '@/components/ui/Emphasis';
import { responsive } from '@/utils/image';

/** story: { eyebrow, heading, text, cta, to, image, alt } from the admin (Website → Home). */
export function BrandStory({ story }) {
  return (
    <section className="relative overflow-hidden bg-cream-dark py-20 lg:py-32">
      {/* Oversized faint mark as texture */}
      <Logo
        tone="light"
        height={520}
        className="pointer-events-none absolute -right-24 -bottom-24 opacity-40 mix-blend-soft-light"
      />
      <Container className="relative grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
        <Reveal className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-4 rounded-t-full border border-gold/50" />
          <div className="aspect-[4/5] overflow-hidden rounded-t-full">
            <img
              {...responsive(story.image, { width: 448, sizes: '(min-width: 1024px) 28rem, 90vw' })}
              alt={story.alt}
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          </div>
        </Reveal>

        <Reveal delay={0.15} className="flex flex-col items-start">
          <Logo height={52} />
          <p className="mt-8 mb-4 flex items-center gap-3 text-[11px] font-medium tracking-[0.28em] text-gold-dark uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            {story.eyebrow}
          </p>
          <h2 className="text-4xl leading-[1.08] font-light sm:text-5xl lg:text-6xl">
            <Emphasis text={story.heading} />
          </h2>
          <p className="mt-6 max-w-lg leading-relaxed text-muted">{story.text}</p>
          <Button as={Link} to={story.to} variant="secondary" size="lg" className="mt-10">
            {story.cta}
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}
