import { m } from 'motion/react';
import { BrandLetters } from '@/components/motion/BrandLetters';
import { cn } from '@/utils/cn';

/* Each letter is gilded on its own (a top-to-bottom gradient, so it runs on
   unbroken across the letters); the padding lets the gold reach the serifs. */
const GILT =
  '-my-[0.14em] py-[0.14em] bg-[linear-gradient(180deg,#f4e2b2_0%,#d4a862_32%,#a26f35_54%,#dcb877_72%,#8a5f2c_100%)] bg-clip-text text-transparent';

const TONES = {
  gold: {
    letters: 'drop-shadow-[0_10px_16px_rgb(138_95_44/0.22)]',
    letter: GILT,
    light: 'text-[#fffaf0] [text-shadow:0_0_18px_rgb(255_236_190/0.9)]',
  },
  cream: { letters: 'text-cream', letter: undefined, light: 'text-white' },
};

/**
 * The shop's name across the whole page. It is drawn twice in exactly the
 * same place: in gilt on the wall, and in cream inside the portrait, so it
 * changes colour where it crosses the photo. Every few seconds a band of light
 * runs across it: a window (moving right) holding a bright copy of the name
 * (moving left by the same distance), so the copy stays put and only the
 * window travels. Transforms only: the browser's compositor runs it.
 *   tone: 'gold' | 'cream'. shift: motion values { x, y } both copies share.
 *   shine: run the band of light (on screen, motion allowed).
 */
export function BigName({ show, shift, tone = 'gold', shine = false }) {
  const look = TONES[tone];
  const size = 'text-[length:var(--name)]';
  return (
    <m.span
      style={shift}
      className="pointer-events-none absolute bottom-(--name-at) left-1/2 block w-0 will-change-transform"
    >
      <span className="relative left-1/2 block w-max -translate-x-1/2">
        <BrandLetters
          show={show}
          delay={0.25}
          className={cn(size, look.letters)}
          letterClassName={look.letter}
        />
        {show && shine && (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-[30%] animate-shine-band overflow-hidden [mask-image:linear-gradient(100deg,transparent,#000_38%,#000_62%,transparent)]"
          >
            <span className="absolute inset-y-0 left-0 w-[333.334%] animate-shine-text">
              <BrandLetters show className={cn(size, look.light)} />
            </span>
          </span>
        )}
      </span>
    </m.span>
  );
}
