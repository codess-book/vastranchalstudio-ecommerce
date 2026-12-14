import { AnimatePresence, m } from 'motion/react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import markLight from '@/assets/brand/logo-mark-light.webp';
import { EASE_OUT } from '@/components/motion/easing';
import { markIntroSeen } from './intro';

/** When the curtain starts to open: the hero begins its entrance underneath. */
const OPEN_AT_MS = 1700;
const BRAND = 'VASTRANCHAL';

const SPLIT = [0.76, 0, 0.24, 1];

/**
 * The opening scene of the home page: on a dark ground the logo glows in, a
 * gold thread draws across, the name rises letter by letter, then the two
 * halves part like a curtain to show the hero. Tap or any key skips it.
 */
export function IntroCurtain({ onOpen }) {
  const { t } = useTranslation('home');
  const [phase, setPhase] = useState('show'); // show -> open -> gone

  useEffect(() => {
    markIntroSeen();
    // The curtain opens onto the hero, so start from the top of the page.
    window.scrollTo(0, 0);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => setPhase('open'), OPEN_AT_MS);
    const skip = () => setPhase((p) => (p === 'show' ? 'open' : p));
    window.addEventListener('keydown', skip);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', skip);
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    if (phase !== 'open') return undefined;
    document.body.style.overflow = '';
    onOpen();
    const timer = setTimeout(() => setPhase('gone'), 1300);
    return () => clearTimeout(timer);
  }, [phase, onOpen]);

  const opening = phase === 'open';

  return (
    <AnimatePresence>
      {phase !== 'gone' && (
        <m.div
          key="intro"
          role="presentation"
          onClick={() => setPhase((p) => (p === 'show' ? 'open' : p))}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          className="fixed inset-0 z-[70] cursor-pointer"
        >
          {/* The two halves of the curtain. */}
          {['top', 'bottom'].map((half) => (
            <m.div
              key={half}
              animate={opening ? { y: half === 'top' ? '-100%' : '100%' } : { y: 0 }}
              transition={{ duration: 1.15, ease: SPLIT }}
              className={
                half === 'top'
                  ? 'absolute inset-x-0 top-0 h-1/2 bg-espresso'
                  : 'absolute inset-x-0 bottom-0 h-1/2 bg-espresso'
              }
            />
          ))}

          {/* Gold seam where the curtain parts. */}
          <m.div
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            animate={opening ? { scaleX: 1.2, opacity: 0 } : { scaleX: 1 }}
            transition={
              opening
                ? { duration: 0.6, ease: EASE_OUT }
                : { duration: 1.1, delay: 0.35, ease: EASE_OUT }
            }
            className="absolute top-1/2 left-0 h-px w-full bg-gradient-to-r from-transparent via-champagne to-transparent"
          />

          <m.div
            animate={opening ? { opacity: 0, scale: 1.06 } : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="absolute inset-0 flex flex-col items-center justify-center text-champagne"
          >
            {/* Logo with a slow golden glow behind it. */}
            <div className="relative -mt-24 mb-10">
              <m.div
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.6, ease: EASE_OUT }}
                className="absolute top-1/2 left-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(220_192_142/0.28),transparent_65%)]"
              />
              <m.img
                src={markLight}
                alt=""
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.1, ease: EASE_OUT }}
                className="relative h-20 w-auto sm:h-24"
              />
            </div>

            <p className="sr-only">{t('intro.label')}</p>
            <div aria-hidden="true" className="mt-6 flex overflow-hidden">
              {[...BRAND].map((letter, i) => (
                <m.span
                  key={i}
                  initial={{ y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.45 + i * 0.045, ease: EASE_OUT }}
                  className="inline-block font-serif text-3xl font-light tracking-[0.32em] sm:text-5xl"
                >
                  {letter}
                </m.span>
              ))}
            </div>
            <m.p
              aria-hidden="true"
              initial={{ opacity: 0, letterSpacing: '1.2em' }}
              animate={{ opacity: 1, letterSpacing: '0.6em' }}
              transition={{ duration: 1.2, delay: 0.9, ease: EASE_OUT }}
              className="mt-3 text-[11px] font-medium uppercase sm:text-xs"
            >
              {t('intro.studio')}
            </m.p>
          </m.div>

          <m.p
            initial={{ opacity: 0 }}
            animate={{ opacity: opening ? 0 : 0.55 }}
            transition={{ delay: opening ? 0 : 1 }}
            className="absolute inset-x-0 bottom-8 text-center text-[11px] tracking-[0.2em] text-champagne uppercase"
          >
            {t('intro.skip')}
          </m.p>
        </m.div>
      )}
    </AnimatePresence>
  );
}
