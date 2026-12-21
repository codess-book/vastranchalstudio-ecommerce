import { AnimatePresence, m } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { ART, PARTS, placeOf } from '@/components/brand/logoParts';
import { EASE_OUT } from '@/components/motion/easing';
import { cn } from '@/utils/cn';

const BUILD_S = 1.65; // whole, breaks, joins again
const FLY_S = 0.75; // then flies up to its place in the header

const SEEN = 'vs:intro';
function shouldPlay() {
  try {
    return (
      !sessionStorage.getItem(SEEN) &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false; // Storage blocked: it would play on every visit home.
  }
}

/**
 * Once per visit to the site: the mark breaks into its parts, joins again
 * and flies into the header. A tap or any key skips it. onReveal is called
 * when the page starts to show (at once if there is nothing to play).
 */
export function LogoIntro({ onReveal }) {
  const [phase, setPhase] = useState(() => (shouldPlay() ? 'build' : 'done'));
  const [flight, setFlight] = useState(null);
  const mark = useRef(null);
  const reveal = useRef(onReveal);

  useEffect(() => {
    if (phase === 'done') {
      reveal.current();
      return undefined;
    }
    try {
      sessionStorage.setItem(SEEN, '1');
    } catch {
      // Nothing to remember it with.
    }
    if (phase === 'fly') {
      const timer = setTimeout(() => setPhase('done'), FLY_S * 1000);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => {
      const from = mark.current?.getBoundingClientRect();
      const to = document.querySelector('[data-header-logo]')?.getBoundingClientRect();
      if (from && to?.width) {
        setFlight({
          x: to.left + to.width / 2 - (from.left + from.width / 2),
          y: to.top + to.height / 2 - (from.top + from.height / 2),
          scale: to.width / from.width,
        });
      }
      reveal.current();
      setPhase('fly');
    }, BUILD_S * 1000);
    const skip = () => setPhase('done');
    window.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', skip);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
    };
  }, [phase]);

  // The header's own logo waits until the flying one has landed on it.
  useEffect(() => {
    const own = document.querySelector('[data-header-logo]');
    if (!own || phase === 'done') return undefined;
    own.style.visibility = 'hidden';
    return () => {
      own.style.visibility = '';
    };
  }, [phase]);

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <m.div
          key="intro"
          aria-hidden="true"
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          className={cn(
            'fixed inset-0 z-[70] flex items-center justify-center overflow-hidden',
            phase === 'fly' && 'pointer-events-none',
          )}
        >
          <m.div
            animate={{ opacity: phase === 'fly' ? 0 : 1 }}
            transition={{ duration: 0.55 }}
            className="absolute inset-0 bg-cream"
          />
          <m.div
            ref={mark}
            animate={phase === 'fly' && flight ? flight : { x: 0, y: 0, scale: 1 }}
            transition={{ duration: FLY_S, ease: [0.65, 0, 0.2, 1] }}
            style={{ aspectRatio: `${ART.w} / ${ART.h}` }}
            className="relative w-40 will-change-transform sm:w-52"
          >
            {PARTS.map(({ src, box, away: [ax, ay, turn] }, i) => (
              <m.img
                key={src}
                src={src}
                alt=""
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{
                  opacity: [0, 1, 1, 1, 1],
                  scale: [0.9, 1, 1.12, 1.12, 1],
                  x: [0, 0, ax, ax * 1.06, 0],
                  y: [0, 0, ay, ay * 1.06, 0],
                  rotate: [0, 0, turn, turn * 1.1, 0],
                }}
                transition={{
                  duration: BUILD_S - 0.2,
                  delay: i * 0.025,
                  times: [0, 0.2, 0.5, 0.58, 1],
                  ease: ['easeOut', EASE_OUT, 'linear', [0.6, 0, 0.15, 1]],
                }}
                style={placeOf(box)}
                className="absolute max-w-none will-change-transform"
              />
            ))}
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
