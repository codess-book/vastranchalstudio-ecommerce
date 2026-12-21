import { m } from 'motion/react';
import { BrandLetters } from '@/components/motion/BrandLetters';
import { cn } from '@/utils/cn';

/**
 * The shop's name across the whole page. It is drawn twice in exactly the
 * same place: in gold on the wall, and in cream inside the portrait, so it
 * changes colour where it crosses the photo.
 * `shift`: motion values { x, y } that both copies share.
 */
export function BigName({ show, shift, className }) {
  return (
    <m.span
      style={shift}
      className="pointer-events-none absolute bottom-(--name-at) left-1/2 block w-0 will-change-transform"
    >
      <BrandLetters
        show={show}
        delay={0.25}
        className={cn('relative left-1/2 -translate-x-1/2 text-[length:var(--name)]', className)}
      />
    </m.span>
  );
}
