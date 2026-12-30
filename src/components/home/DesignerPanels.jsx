import { useInView, useReducedMotion, useScroll } from 'motion/react';
import { useRef } from 'react';
import { cn } from '@/utils/cn';
import { responsive } from '@/utils/image';
import { LitWords } from './LitWords';

// The arches' heights in turn, so the line-up rises and falls like a skyline.
const HEIGHTS = ['h-full', 'h-[78%]', 'h-[90%]', 'h-[70%]', 'h-[84%]'];
// Their frames, in soft tones that sit with the cream: sage, dusty rose, sand, mauve, blush.
const TONES = ['#d3dad2', '#e8cfc6', '#e6d6b3', '#d8cfdd', '#efd9cf'];
// Seconds for one arch to walk its own width: the pace of the runway.
const PACE = 6.5;
const MIN_ARCHES = 8;

/**
 * The brand line, above a runway of arches that walks slowly and endlessly
 * from right to left, fading in and out at the screen's edges. The photos
 * rest in warm, softened colour; under the pointer the runway waits, the arch
 * steps up, its frame turns gold and its photo blooms into full colour. The
 * line's words light up as the visitor scrolls. Only transforms and opacity
 * move, and nothing moves while the runway is off screen.
 *   photos: the photo addresses to walk through (at least four).
 */
export function DesignerPanels({ eyebrow, text, photos }) {
  const still = useReducedMotion();
  const ref = useRef(null);
  // Watched on the still frame round the runway: the runway itself is far wider than the screen.
  const stage = useRef(null);
  const open = useInView(stage, { once: true, amount: 0.3 }) || still;
  const onScreen = useInView(stage);
  const { scrollYProgress: lit } = useScroll({ target: ref, offset: ['start 0.8', 'start 0.2'] });

  // Enough arches to fill the widest screen, then the same again so the loop never shows a seam.
  const lap = [];
  while (lap.length < MIN_ARCHES) lap.push(...photos);
  const arches = still ? lap : [...lap, ...lap];

  return (
    <section ref={ref} className="relative overflow-hidden bg-cream pt-16 pb-16 lg:pt-24 lg:pb-24">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        {eyebrow && (
          <p className="mb-5 flex items-center justify-center gap-3 text-[11px] font-medium tracking-[0.32em] text-gold-dark uppercase lg:text-xs">
            <span aria-hidden="true" className="h-px w-8 bg-gold/60" />
            {eyebrow}
            <span aria-hidden="true" className="h-px w-8 bg-gold/60" />
          </p>
        )}
        <LitWords text={text} progress={lit} still={still} className="max-w-4xl text-ink" />
      </div>

      <div
        ref={stage}
        aria-hidden="true"
        className={cn(
          'relative mt-12 sm:mt-14 lg:mt-16',
          // Phones with reduced motion can still swipe through the line-up.
          still
            ? 'overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
            : '[mask-image:linear-gradient(90deg,transparent,#000_9%,#000_91%,transparent)]',
        )}
      >
        <ul
          style={{ animationDuration: `${lap.length * PACE}s` }}
          className={cn(
            'group/row flex h-[24rem] w-max items-end gap-4 px-4 sm:h-[28rem] sm:gap-5 lg:h-[clamp(30rem,64vh,38rem)] lg:gap-7',
            !still && 'animate-runway hover:[animation-play-state:paused]',
            !onScreen && '[animation-play-state:paused]',
          )}
        >
          {arches.map((url, i) => (
            <li
              key={i}
              style={{
                transitionDelay: open ? undefined : `${Math.min(i, 7) * 0.08}s`,
                '--tone': TONES[i % TONES.length],
              }}
              className={cn(
                'group/arch relative w-[12.5rem] shrink-0 transition-[translate,opacity] duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:w-[14.5rem] lg:w-[17rem]',
                HEIGHTS[i % HEIGHTS.length],
                !open && 'translate-y-16 opacity-0',
              )}
            >
              <div className="size-full rounded-t-full bg-(--tone) p-1.5 shadow-lift transition-[translate,background-color] duration-700 ease-out group-hover/arch:-translate-y-3 group-hover/arch:bg-[#d6b16e] sm:p-2">
                <div className="relative size-full overflow-hidden rounded-t-full bg-cream-dark">
                  <img
                    {...responsive(url, { width: 480, sizes: '(min-width: 1024px) 17rem, 13rem' })}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="size-full object-cover object-[50%_15%] saturate-[0.72] sepia-[0.18] transition-[filter,scale] duration-700 ease-out group-hover/arch:scale-105 group-hover/arch:saturate-100 group-hover/arch:sepia-0"
                  />
                  {/* A gold ring drawn just inside the arch as it blooms. */}
                  <span className="absolute inset-2 rounded-t-full border border-gold-light/0 transition-colors duration-700 group-hover/arch:border-gold-light/80" />
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* The floor they walk on: a fine gold line with a soft glow beneath. */}
        <span className="block h-px bg-[linear-gradient(90deg,transparent,rgb(184_142_76/0.7)_15%,rgb(184_142_76/0.7)_85%,transparent)]" />
        <span className="mx-auto block h-8 w-3/4 bg-[radial-gradient(ellipse_50%_100%_at_50%_0%,rgb(184_142_76/0.16),transparent)]" />
      </div>
    </section>
  );
}
