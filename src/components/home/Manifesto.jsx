import { m, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Logo } from '@/components/brand/Logo';
import { Container } from '@/components/ui/Container';

/** "in *tradition* and *ease*." -> [{ text: 'in' }, { em: 'tradition', text: '' }, ...] */
function toWords(text) {
  return text.split(' ').map((token) => {
    const match = token.match(/^\*(.+)\*(.*)$/);
    return match ? { em: match[1], text: match[2] } : { text: token };
  });
}

/** One word that brightens from faint to full ink as its slice of scroll passes. */
function Word({ word, range, progress, still }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return (
    <>
      <m.span style={still ? undefined : { opacity }} className="inline-block">
        {word.em && <em className="text-gold-dark">{word.em}</em>}
        {word.text}
      </m.span>{' '}
    </>
  );
}

/**
 * Brand statement between the ticker and the categories. Words light up one
 * by one as the visitor scrolls through it (shown in full with reduced motion).
 */
export function Manifesto({ eyebrow, text }) {
  const words = toWords(text);
  const still = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.55'] });
  const lineScale = useTransform(scrollYProgress, [0.2, 1], [0, 1]);

  return (
    <section ref={ref} className="relative overflow-hidden pt-20 pb-6 lg:pt-28 lg:pb-10">
      {/* Soft gold glow behind the text. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 size-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(184_134_75/0.13),transparent_65%)]"
      />
      <Container className="relative text-center">
        <div className="mb-7 flex items-center justify-center gap-5">
          <span
            aria-hidden="true"
            className="h-px w-16 bg-gradient-to-r from-transparent to-gold"
          />
          <Logo variant="mark" height={44} />
          <span
            aria-hidden="true"
            className="h-px w-16 bg-gradient-to-l from-transparent to-gold"
          />
        </div>
        <p className="mb-6 text-[11px] font-medium tracking-[0.32em] text-gold-dark uppercase">
          {eyebrow}
        </p>

        <p className="sr-only">{text.replaceAll('*', '')}</p>
        <p
          aria-hidden="true"
          className="mx-auto max-w-4xl font-serif text-3xl leading-snug font-light text-ink sm:text-4xl lg:text-[3.4rem] lg:leading-[1.2]"
        >
          {words.map((word, i) => {
            const start = i / words.length;
            return (
              <Word
                key={i}
                word={word}
                still={still}
                progress={scrollYProgress}
                range={[start, start + 1 / words.length]}
              />
            );
          })}
        </p>

        <div aria-hidden="true" className="mx-auto mt-10 h-px max-w-xs bg-line">
          <m.div
            style={still ? undefined : { scaleX: lineScale }}
            className="h-full origin-center bg-gold"
          />
        </div>
      </Container>
    </section>
  );
}
