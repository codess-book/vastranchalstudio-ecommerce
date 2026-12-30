import { useInView, useReducedMotion } from 'motion/react';
import { useRef } from 'react';
import { Link } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { BrandLetters } from '@/components/motion/BrandLetters';
import { Headline } from '@/components/motion/Headline';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import { responsive } from '@/utils/image';

const EASE = 'ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';
// The board, read left to right, top to bottom: photo cells and plain ones in a check.
const BOARD = ['photo', 'ink', 'photo', 'cream', 'photo', 'ink', 'photo', 'cream', 'photo'];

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

/** One square of the board: a black-and-white photo that blooms into colour, or a plain tile. */
function Cell({ kind, url, index, shown }) {
  return (
    <li
      style={{ transitionDelay: shown ? `${0.1 + index * 0.08}s` : '0s' }}
      className={cn(
        'group/cell relative aspect-square overflow-hidden transition-[scale,opacity] duration-700',
        EASE,
        !shown && 'scale-90 opacity-0',
        kind === 'ink' && 'bg-espresso',
        kind === 'cream' && 'bg-[#f6efe3]',
      )}
    >
      {kind === 'photo' && url && (
        <img
          {...responsive(url, { width: 320, sizes: '(min-width: 1024px) 13vw, 31vw' })}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover object-[50%_20%] grayscale transition-[filter,scale] duration-700 ease-out group-hover/cell:scale-105 group-hover/cell:grayscale-0"
        />
      )}
      {/* The plain tiles carry a fine arch, the brand's shape, in gold. */}
      {kind !== 'photo' && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute inset-[22%] rounded-t-full border border-b-0',
            kind === 'ink' ? 'border-gold/45' : 'border-gold-dark/30',
          )}
        />
      )}
    </li>
  );
}

/**
 * "Our story": the words on the left under a small logo, and on the right a
 * board of squares in a check, black-and-white photos between plain dark and
 * light tiles. On first view the squares open one after another; under the
 * pointer a photo blooms into colour. Only transforms, opacity and the hovered
 * photo's colour change.
 *   story: { eyebrow, heading, text, cta, to, image, alt } from the admin (Website → Home).
 *   photos: more photo addresses for the board (the story's own photo comes first).
 */
export function BrandStory({ story, photos = [] }) {
  const still = useReducedMotion();
  const words = useRef(null);
  const board = useRef(null);
  const seen = useInView(words, { once: true, amount: 0.3 }) || still;
  const shown = useInView(board, { once: true, amount: 0.3 }) || still;

  const pool = [...new Set([story.image, ...photos])].filter(Boolean);
  const cells = BOARD.map((kind, i) => ({
    kind,
    url: kind === 'photo' && pool.length ? pool[(i / 2) % pool.length] : null,
  }));

  return (
    <section className="relative overflow-hidden bg-cream-dark py-20 lg:py-28">
      <div className="relative mx-auto grid max-w-[min(100%,90rem)] items-center gap-14 px-4 sm:px-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20 lg:px-10">
        <div ref={words} className="min-w-0">
          <Logo variant="mark" height={44} className="mb-6" />
          {story.eyebrow && (
            <p className="mb-4 flex items-center gap-3 text-[11px] font-medium tracking-[0.32em] text-gold-dark uppercase lg:text-xs">
              <span aria-hidden="true" className="h-px w-6 bg-gold/70" />
              {story.eyebrow}
            </p>
          )}
          <BrandLetters
            show={seen}
            className="mb-6 text-[12vw] text-gold sm:text-7xl lg:mb-8 lg:text-[min(6vw,6rem)]"
          />
          <Headline text={story.heading} className="text-[1.7rem] sm:text-3xl lg:text-4xl" />
          <p
            className={cn(
              'mt-6 max-w-lg text-sm leading-relaxed text-muted transition-[translate,opacity] delay-300 duration-1000 lg:text-base',
              EASE,
              !seen && 'translate-y-4 opacity-0',
            )}
          >
            <WithName text={story.text} />
          </p>
          <Button as={Link} to={story.to} size="lg" className="mt-9">
            {story.cta}
          </Button>
        </div>

        <ul
          ref={board}
          aria-hidden="true"
          className="mx-auto grid w-full max-w-[34rem] grid-cols-3 gap-1.5 shadow-[0_30px_60px_-30px_rgb(70_48_24/0.5)] sm:gap-2"
        >
          {cells.map((cell, i) => (
            <Cell key={i} {...cell} index={i} shown={shown} />
          ))}
        </ul>
      </div>
    </section>
  );
}
