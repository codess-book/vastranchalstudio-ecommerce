import { cn } from '@/utils/cn';
import { ART, PARTS, placeOf } from './logoParts';
import { SealRing } from './SealRing';

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * The logo in colour on a round cream plate, the shop's name turning slowly
 * round it. When `show` turns true the plate opens and the mark's pieces fly
 * in and join. Give it a width; everything inside follows.
 */
export function BrandEmblem({ show, className }) {
  return (
    <div
      role="img"
      aria-label="Vastranchal Studio"
      className={cn(
        'grid aspect-square place-items-center rounded-full bg-cream text-gold-dark shadow-[0_18px_40px_-16px_rgb(92_64_30/0.45)] transition-[opacity,scale] duration-900 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none',
        !show && 'scale-50 opacity-0',
        className,
      )}
    >
      <SealRing
        className={cn(
          'col-start-1 row-start-1 size-[94%] motion-safe:animate-spin-slow [animation-duration:28s]!',
          !show && '[animation-play-state:paused]',
        )}
      />
      <div
        style={{ aspectRatio: `${ART.w} / ${ART.h}` }}
        className="relative col-start-1 row-start-1 w-[42%]"
      >
        {PARTS.map(({ src, box, away: [x, y, turn] }, i) => (
          <img
            key={src}
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            style={{
              ...placeOf(box),
              opacity: show ? 1 : 0,
              transform: show ? 'none' : `translate(${x}px, ${y}px) rotate(${turn}deg)`,
              transition: `transform 1.1s ${EASE} ${0.3 + i * 0.07}s, opacity 0.4s ease-out ${0.3 + i * 0.07}s`,
            }}
            className="absolute max-w-none motion-reduce:transition-none!"
          />
        ))}
      </div>
    </div>
  );
}
