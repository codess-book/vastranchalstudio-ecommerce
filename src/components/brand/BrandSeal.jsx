import { cn } from '@/utils/cn';
import { Logo } from './Logo';
import { SealRing } from './SealRing';

/**
 * A round seal: the shop's name running in a circle around the mark. It turns
 * into place over a photo when its `group/photo` is pointed at, focused or pressed,
 * and the ring of words keeps turning slowly meanwhile. Decoration only.
 */
export function BrandSeal({ className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none grid size-28 scale-50 -rotate-90 place-items-center rounded-full bg-espresso/70 text-champagne opacity-0 transition-[opacity,scale,rotate] duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)]',
        'group-hover/photo:scale-100 group-hover/photo:rotate-0 group-hover/photo:opacity-100',
        'group-focus-visible/photo:scale-100 group-focus-visible/photo:rotate-0 group-focus-visible/photo:opacity-100',
        // Pressing stamps it down.
        'group-active/photo:scale-90 group-active/photo:rotate-0 group-active/photo:opacity-100 group-active/photo:duration-150',
        className,
      )}
    >
      <SealRing className="col-start-1 row-start-1 size-full [animation-play-state:paused] animate-spin-slow group-hover/photo:[animation-play-state:running]" />
      <Logo variant="mark" tone="light" height={34} className="col-start-1 row-start-1" />
    </span>
  );
}
