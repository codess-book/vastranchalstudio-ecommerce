import { AnimatePresence, m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { EASE_OUT } from '@/components/motion/easing';
import { cn } from '@/utils/cn';

/** The slide's words: they leave as the outfit goes and rise with the next one. */
export function HeroWords({ slide, id, show }) {
  const { i18n } = useTranslation();
  return (
    <AnimatePresence mode="wait">
      {show && (
        <m.div
          key={id}
          exit={{ opacity: 0, x: -30, transition: { duration: 0.22 } }}
          className="flex flex-col items-center lg:items-start"
        >
          <m.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE_OUT }}
            className="mb-2 text-[11px] font-medium tracking-[0.32em] text-gold-dark uppercase lg:mb-3 lg:text-xs"
          >
            {slide.eyebrow}
          </m.p>
          <h1 className="text-[2.6rem] leading-none sm:text-5xl lg:text-[min(4vw,3.5rem,7.5svh)] font-normal tracking-[-0.02em]">
            {slide.lines.map((line, i) => (
              <span
                key={line}
                className="-mb-[0.14em] block overflow-hidden px-[0.06em] pb-[0.28em]"
              >
                <m.span
                  initial={{ y: '115%', rotate: 4 }}
                  animate={{ y: '0%', rotate: 0 }}
                  transition={{ duration: 0.95, delay: 0.16 + i * 0.1, ease: EASE_OUT }}
                  className={cn(
                    'block',
                    i === 1 && 'text-gold-dark',
                    i === 1 && i18n.resolvedLanguage === 'en' && 'italic',
                  )}
                >
                  {line}
                </m.span>{' '}
              </span>
            ))}
          </h1>
          <m.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.42, ease: EASE_OUT }}
          >
            <EchoLink to={slide.to}>{slide.cta}</EchoLink>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

/** "Shop now" with its own echo peeking out above; the echo closes on hover.
 * Laptops only: with nothing to hover, it just looks like broken text. */
function EchoLink({ to, children }) {
  return (
    <Link
      to={to}
      className="group pointer-events-auto relative mt-4 inline-block border-b-2 border-primary pt-1 pb-1 text-sm font-semibold tracking-wide text-ink lg:mt-4 lg:pt-6 lg:text-base"
    >
      {['-translate-y-[1.12em]', '-translate-y-[0.56em]'].map((up) => (
        <span
          key={up}
          aria-hidden="true"
          className={cn(
            'absolute inset-x-0 hidden lg:block transition-transform duration-500 ease-out [clip-path:inset(0_0_50%_0)] group-hover:translate-y-0',
            up,
          )}
        >
          {children}
        </span>
      ))}
      <span className="relative">{children}</span>
    </Link>
  );
}
