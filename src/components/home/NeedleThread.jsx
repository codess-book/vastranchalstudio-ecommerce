import { useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { useCallback, useEffect, useRef } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';

// The thread's way across the page, with one loop in the middle.
const WIDE = {
  size: [1440, 170],
  path: 'M-20 100C140 30 280 30 400 88S600 158 690 100C745 62 728 14 690 22S648 90 722 112C860 150 980 42 1120 62S1330 126 1560 60',
  needle: 1,
};
const PHONE = {
  size: [390, 150],
  path: 'M-10 74C50 26 95 30 135 64S195 104 216 64C227 36 200 18 187 36S194 88 236 88C286 86 310 36 470 52',
  needle: 0.72,
};

// One stitch and the gap after it.
const STITCH = 13;
const STEP = 22;

/**
 * Between the hero and the brand line: as the visitor scrolls, a needle sews
 * a gold running stitch across the page (and unpicks it on the way back).
 * Set straight on the drawing, so React never draws again while scrolling.
 * With reduced motion the finished stitch is simply there.
 */
export function NeedleThread() {
  const reduceMotion = useReducedMotion();
  const { size, path, needle: needleSize } = useMediaQuery('(min-width: 640px)') ? WIDE : PHONE;
  const section = useRef(null);
  const line = useRef(null);
  const needle = useRef(null);
  const length = useRef(0);

  const { scrollYProgress } = useScroll({
    target: section,
    offset: ['start 0.98', 'end 0.35'],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 70, damping: 20, restDelta: 0.0005 });

  const draw = useCallback(
    (p) => {
      if (!length.current) return;
      // The spring can swing a hair past either end.
      const at = length.current * Math.min(Math.max(p, 0), 1);
      // Whole stitches, then the one being sewn, then nothing.
      const whole = Math.floor(at / STEP);
      const last = Math.min(at - whole * STEP, STITCH);
      const gap = STEP - STITCH;
      line.current.setAttribute(
        'stroke-dasharray',
        `${`${STITCH} ${gap} `.repeat(whole)}${last} ${length.current * 2}`,
      );
      const a = line.current.getPointAtLength(Math.max(at - 2, 0));
      const b = line.current.getPointAtLength(at + 2);
      const turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      needle.current.setAttribute(
        'transform',
        `translate(${b.x} ${b.y}) rotate(${turn}) scale(${needleSize})`,
      );
    },
    [needleSize],
  );

  useEffect(() => {
    length.current = line.current.getTotalLength();
    draw(reduceMotion ? 1 : progress.get());
  }, [path, draw, progress, reduceMotion]);

  useMotionValueEvent(progress, 'change', (p) => {
    if (!reduceMotion) draw(p);
  });

  return (
    <div ref={section} aria-hidden="true" className="relative z-10 overflow-hidden pt-6 sm:pt-10">
      <svg viewBox={`0 0 ${size.join(' ')}`} className="block w-full overflow-visible">
        <defs>
          <linearGradient id="needle-steel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbf3e2" />
            <stop offset="0.45" stopColor="#c9a266" />
            <stop offset="1" stopColor="#7c5426" />
          </linearGradient>
        </defs>
        <path
          ref={line}
          d={path}
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="2.5"
          strokeDasharray="0 9999"
        />
        <g ref={needle}>
          <path
            fillRule="evenodd"
            fill="url(#needle-steel)"
            d="M0 0C2 -4.500 12 -5 22 -4.200L104 0 22 4.200C12 5 2 4.500 0 0ZM5 0C8 1.800 16 1.800 20 0 16 -1.800 8 -1.800 5 0Z"
          />
        </g>
      </svg>
    </div>
  );
}
