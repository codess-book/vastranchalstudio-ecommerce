import { ArrowRight } from 'lucide-react';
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
            className="mb-2 flex items-center gap-3 text-[11px] font-medium tracking-[0.32em] text-gold-dark uppercase lg:mb-3 lg:text-xs"
          >
            {slide.eyebrow && <Ornament />}
            {slide.eyebrow}
          </m.p>
          <h1 className="text-[2.6rem] leading-none font-normal tracking-[-0.02em] text-ink sm:text-5xl lg:text-[min(4vw,3.5rem,7.5svh)]">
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
            <ShopButton to={slide.to}>{slide.cta}</ShopButton>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

/** A small gold flourish before the eyebrow: a line and a diamond. */
function Ornament() {
  return (
    <span aria-hidden="true" className="flex items-center gap-1.5">
      <span className="h-px w-5 bg-gold/70" />
      <span className="size-1.5 rotate-45 border border-gold" />
    </span>
  );
}

/** The slide's button: an espresso pill with a gold arrow that steps forward on hover. */
function ShopButton({ to, children }) {
  return (
    <Link
      to={to}
      className="group pointer-events-auto mt-5 inline-flex items-center gap-3 rounded-full bg-primary py-2.5 pr-2.5 pl-6 text-[11px] font-semibold tracking-[0.24em] text-cream uppercase shadow-[0_12px_30px_-12px_rgb(43_32_28/0.65)] transition-colors duration-300 hover:bg-primary-dark lg:mt-7 lg:py-3 lg:pr-3 lg:pl-7"
    >
      {children}
      <span className="grid size-7 place-items-center rounded-full bg-gold text-espresso transition-transform duration-300 group-hover:translate-x-1">
        <ArrowRight className="size-3.5" />
      </span>
    </Link>
  );
}
