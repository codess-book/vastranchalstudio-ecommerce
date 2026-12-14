import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { DrawLine, FadeUp, SplitText } from '@/components/motion/Cinematic';
import { cn } from '@/utils/cn';

/**
 * Eyebrow + serif title (+ optional "View all" link), used by every home section.
 * A text title (with *gold italic* words) rises word by word as it scrolls in.
 */
export function SectionHeading({ eyebrow, title, action, align = 'left', className }) {
  const centered = align === 'center';
  return (
    <div
      className={cn(
        'mb-10 flex flex-col gap-4 lg:mb-14',
        centered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div>
        {eyebrow && (
          <p className="mb-3 flex items-center gap-3 text-[11px] font-medium tracking-[0.28em] text-gold-dark uppercase">
            <DrawLine className="w-8" />
            <FadeUp as="span" y={0} delay={0.3}>
              {eyebrow}
            </FadeUp>
          </p>
        )}
        {typeof title === 'string' ? (
          <SplitText
            as="h2"
            text={title}
            delay={0.15}
            className="text-4xl leading-[1.05] font-light text-ink sm:text-5xl lg:text-6xl"
          />
        ) : (
          <h2 className="text-4xl leading-[1.05] font-light text-ink sm:text-5xl lg:text-6xl">
            {title}
          </h2>
        )}
      </div>
      {action && (
        <FadeUp delay={0.5}>
          <Link
            to={action.to}
            className="group inline-flex shrink-0 items-center gap-2 text-xs font-medium tracking-[0.2em] text-primary uppercase"
          >
            <span className="border-b border-primary/30 pb-1 transition-colors group-hover:border-primary">
              {action.label}
            </span>
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </FadeUp>
      )}
    </div>
  );
}
