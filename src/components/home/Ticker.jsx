import {
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useVelocity,
} from 'motion/react';
import { useRef } from 'react';

/** How much a fast scroll speeds the strip up (times its normal speed). */
const MAX_BOOST = 4;

/**
 * Endless gold ticker of categories between hero and content. It drifts on
 * its own, speeds up while the page is scrolled and turns round when the
 * visitor scrolls back up.
 *
 * The drift is a plain CSS animation, which the browser runs off the main
 * thread; scrolling only changes its playback speed, a cheap call.
 */
export function Ticker({ items }) {
  const still = useReducedMotion();
  const ref = useRef(null);
  const trackRef = useRef(null);
  const visible = useInView(ref, { margin: '100px' });
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const direction = useRef(1);
  const lastRate = useRef(1);

  useMotionValueEvent(velocity, 'change', (v) => {
    if (still || !visible) return;
    if (v < -5) direction.current = -1;
    else if (v > 5) direction.current = 1;
    const boost = Math.min(Math.abs(v) / 400, MAX_BOOST);
    const rate = Math.round(direction.current * (1 + boost) * 10) / 10;
    if (rate === lastRate.current) return;
    lastRate.current = rate;
    trackRef.current?.getAnimations().forEach((animation) => {
      animation.playbackRate = rate;
    });
  });

  const row = (
    <ul className="flex shrink-0 items-center">
      {items.map((item) => (
        <li key={item} className="flex items-center">
          <span className="px-7 font-serif text-2xl font-light whitespace-nowrap text-cream italic sm:text-3xl">
            {item}
          </span>
          <span aria-hidden="true" className="text-sm text-champagne">
            ✦
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div
      ref={ref}
      className="overflow-hidden border-y border-champagne/20 bg-primary py-4"
      aria-hidden="true"
    >
      {/* Paused off screen: no work while nobody sees it. */}
      <div
        ref={trackRef}
        className="flex w-max animate-marquee [animation-duration:30s]"
        style={{ animationPlayState: visible ? 'running' : 'paused' }}
      >
        {row}
        {row}
      </div>
    </div>
  );
}
