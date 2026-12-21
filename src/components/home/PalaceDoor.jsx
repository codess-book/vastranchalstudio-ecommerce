import { m, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';
import { responsive } from '@/utils/image';
import { LitWords } from './LitWords';

// A scalloped palace arch. Its legs run on far below the drawing, so the door can
// stand taller than it is drawn (on phones); the screen's edge cuts them off.
const ARCH =
  'M10 400V66A11.500 11.500 0 0 1 13 45A11.500 11.500 0 0 1 24 28A11.500 11.500 0 0 1 37 17C43 15.500 48 11 50 4C52 11 57 15.500 63 17A11.500 11.500 0 0 1 76 28A11.500 11.500 0 0 1 87 45A11.500 11.500 0 0 1 90 66V400';

/** The cream wall with the doorway cut out of it. One layer, so it only has to scale. */
function Wall() {
  return (
    <div className="flex size-full flex-col">
      <div className="-mb-px flex-1 bg-cream" />
      <div className="flex h-(--door) justify-center">
        <div className="-mr-px flex-1 bg-cream" />
        <svg
          viewBox="0 -10 100 168"
          preserveAspectRatio="xMidYMin"
          className="relative z-10 h-full w-[min(93vw,var(--door)/1.68)] shrink-0 overflow-visible"
        >
          <path fill="var(--color-cream)" fillRule="evenodd" d={`M0 -10H100V400H0Z${ARCH}Z`} />
          <g fill="none" stroke="var(--color-gold)">
            <path strokeWidth="1.1" d={ARCH} />
            <path
              strokeWidth="0.35"
              transform="translate(50 158) scale(1.1 1.05) translate(-50 -158)"
              d={ARCH}
            />
          </g>
        </svg>
        <div className="-ml-px flex-1 bg-cream" />
      </div>
    </div>
  );
}

/**
 * The brand line, inside: the visitor scrolls through a palace doorway into a
 * gallery of the lookbook's photos, and the line lights up there. The page
 * holds still meanwhile. With reduced motion the door already stands open.
 *   photos: three photo addresses; the first is the one seen through the door.
 */
export function PalaceDoor({ eyebrow, text, photos }) {
  const still = useReducedMotion();
  const wide = useMediaQuery('(min-width: 768px)');
  const phone = !useMediaQuery('(min-width: 640px)');
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  // Slow at first, then through.
  const scale = useTransform(scrollYProgress, [0, 0.25, 0.55], [1, 1.7, 8]);
  const wall = useTransform(scrollYProgress, [0.5, 0.55], [1, 0]);
  const depth = useTransform(scrollYProgress, [0, 0.6], [1.12, 1]);
  // The photo starts lower (by --drop), so the face looks out from under the arch,
  // and keeps above the arch's tip as the door grows: no bare gap ever shows.
  const lift = useTransform(scrollYProgress, [0, phone ? 0.115 : wide ? 0.18 : 0.25], [1, 0]);
  const drop = useTransform(lift, (share) => `calc(var(--drop) * ${share})`);
  const shade = useTransform(scrollYProgress, [0.32, 0.55], [0.15, 1]);
  const page = useTransform(scrollYProgress, [0.46, 0.56], [0, 1]);
  const words = useTransform(scrollYProgress, [0.5, 0.88], [0, 1]);

  const [middle, left, right] = photos;
  const gallery = wide ? [left, middle, right] : [middle];

  return (
    <section
      ref={ref}
      className={cn(
        'relative bg-espresso sm:[--door:min(76lvh,156vw)] sm:[--drop:28lvh] md:[--drop:22lvh]',
        // On phones the arch begins right under the thread, whatever the screen's height.
        'max-sm:[--door:calc(100lvh-2.2rem-24vw)] max-sm:[--drop:calc(2.2rem+34vw)]',
        // The needle's thread (NeedleThread, just above) lies on the bare wall over the door,
        // so no empty stretch is left between them.
        !still && [
          'h-[300lvh] -mt-[calc(1.5rem+38.4vw)]',
          'sm:-mt-[min(2.5rem+11.8vw,98lvh-var(--door))]',
        ],
      )}
    >
      {/* lvh: still fills the screen when a phone hides its address bar. */}
      <div className="sticky top-0 h-lvh overflow-hidden">
        <m.div
          aria-hidden="true"
          style={still ? undefined : { scale: depth, y: drop }}
          className="absolute inset-0 flex origin-top will-change-transform"
        >
          {gallery.map((url) => (
            <img
              key={url}
              {...responsive(url, { width: 480, sizes: '(min-width: 768px) 34vw, 100vw' })}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full min-w-0 flex-1 object-cover object-top"
            />
          ))}
        </m.div>

        <m.div
          style={still ? undefined : { opacity: shade }}
          className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_center,rgb(28_21_18/0.82),rgb(28_21_18/0.5))] px-6 text-center"
        >
          <m.div style={still ? undefined : { opacity: page }}>
            {eyebrow && <p className="mb-5 text-sm text-champagne">{eyebrow}</p>}
            <LitWords
              text={text}
              progress={words}
              still={still}
              emClassName="text-champagne"
              className="max-w-3xl text-cream"
            />
          </m.div>
        </m.div>

        {!still && (
          <m.div
            aria-hidden="true"
            style={{ scale, opacity: wall }}
            className="pointer-events-none absolute inset-0 origin-[50%_72%] will-change-transform"
          >
            <Wall />
          </m.div>
        )}
      </div>
    </section>
  );
}
