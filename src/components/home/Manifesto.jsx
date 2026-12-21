import { useReducedMotion, useScroll } from 'motion/react';
import { useRef } from 'react';
import { Container } from '@/components/ui/Container';
import { LitWords } from './LitWords';

/** The brand line on a plain page, for when there is no lookbook to walk into (see PalaceDoor). */
export function Manifesto({ eyebrow, text }) {
  const still = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.55'] });

  return (
    <section ref={ref} className="py-16 lg:py-24">
      <Container className="text-center">
        {eyebrow && <p className="mb-5 text-sm text-gold-dark">{eyebrow}</p>}
        <LitWords
          text={text}
          progress={scrollYProgress}
          still={still}
          className="max-w-3xl text-ink"
        />
      </Container>
    </section>
  );
}
