import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '@/lib/iconReaction';
import { cn } from '@/utils/cn';
import { Logo } from './Logo';
import { PARTS, placeOf } from './logoParts';

const JOIN_MS = 1000;
const STAGGER_MS = 80;
const SETTLE_MS = 260; // the pieces give way to the finished logo
const PATIENCE_MS = 1200; // on a slow connection the plain logo doesn't wait longer
const REACH = 0.55; // how far out they start, of the distances made for the big mark

/**
 * The mark for the header: its pieces fly in and join, once, each time the
 * site is opened or refreshed. Afterwards only the plain, sharp logo is left.
 * It is the plain logo at once with reduced motion or if the pieces are late.
 */
export function JoiningLogo({ height, className }) {
  const [joined, setJoined] = useState(reducedMotion);
  const pieces = useRef(null);
  const whole = useRef(null);

  useEffect(() => {
    if (joined) return undefined;
    let running = [];
    let late;
    let over = false;
    const patience = new Promise((_, reject) => {
      late = setTimeout(() => reject(new Error('Logo pieces are late')), PATIENCE_MS);
    });
    const images = [...pieces.current.children];

    Promise.race([Promise.all(images.map((img) => img.decode())), patience])
      .then(() => {
        clearTimeout(late);
        if (over) return undefined;
        running = images.map((img, i) => {
          const [x, y, turn] = PARTS[i].away;
          return img.animate(
            [
              {
                transform: `translate(${x * REACH}px, ${y * REACH}px) rotate(${turn * 1.6}deg) scale(1.5)`,
                opacity: 0,
              },
              { opacity: 1, offset: 0.35 },
              { transform: 'none', opacity: 1 },
            ],
            {
              duration: JOIN_MS,
              delay: i * STAGGER_MS,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'both',
            },
          );
        });
        const settle = { duration: SETTLE_MS, delay: JOIN_MS + images.length * STAGGER_MS };
        running.push(
          whole.current.animate([{ opacity: 0 }, { opacity: 1 }], { ...settle, fill: 'both' }),
        );
        return Promise.all(running.map((animation) => animation.finished));
      })
      .catch(() => {}) // Late, blocked or cancelled: the plain logo it is.
      .then(() => {
        if (!over) setJoined(true);
      });

    return () => {
      over = true;
      clearTimeout(late);
      running.forEach((animation) => animation.cancel());
    };
  }, [joined]);

  return (
    <span className="relative block">
      <span ref={whole} className={cn('block', !joined && 'opacity-0')}>
        <Logo height={height} className={className} />
      </span>
      {!joined && (
        <span ref={pieces} aria-hidden="true" className="pointer-events-none absolute inset-0">
          {PARTS.map(({ src, box }) => (
            <img
              key={src}
              src={src}
              alt=""
              style={placeOf(box)}
              className="absolute max-w-none opacity-0 will-change-transform"
            />
          ))}
        </span>
      )}
    </span>
  );
}
