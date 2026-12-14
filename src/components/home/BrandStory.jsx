import { Link } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { CurtainReveal, DrawLine, FadeUp, SplitText } from '@/components/motion/Cinematic';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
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
        <div className="relative mx-auto w-full max-w-md">
          <FadeUp
            y={0}
            delay={0.9}
            className="absolute -inset-4 rounded-t-full border border-gold/50"
          />
          <div className="aspect-[4/5] overflow-hidden rounded-t-full">
            <CurtainReveal duration={1.6} zoom={1.3} className="size-full">
              <img
                {...responsive(story.image, {
                  width: 448,
                  sizes: '(min-width: 1024px) 28rem, 90vw',
                })}
                alt={story.alt}
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
              />
            </CurtainReveal>
          </div>
        </div>

        <div className="flex flex-col items-start">
          <FadeUp delay={0.2}>
            <Logo height={52} />
          </FadeUp>
          <p className="mt-8 mb-4 flex items-center gap-3 text-[11px] font-medium tracking-[0.28em] text-gold-dark uppercase">
            <DrawLine className="w-8" delay={0.3} />
            <FadeUp as="span" y={0} delay={0.5}>
              {story.eyebrow}
            </FadeUp>
          </p>
          <SplitText
            as="h2"
            text={story.heading}
            delay={0.4}
            className="text-4xl leading-[1.08] font-light sm:text-5xl lg:text-6xl"
          />
          <FadeUp as="p" delay={0.8} className="mt-6 max-w-lg leading-relaxed text-muted">
            {story.text}
          </FadeUp>
          <FadeUp delay={1}>
            <Button as={Link} to={story.to} variant="secondary" size="lg" className="mt-10">
              {story.cta}
            </Button>
          </FadeUp>
        </div>
      </Container>
    </section>
  );
}
