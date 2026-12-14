import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { EASE_OUT } from '@/components/motion/easing';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';
import { sized } from '@/utils/image';

const SLIDE_MS = 6500;

/**
 * Signature hero: the slide photo inside an arch, an oversized serif title
 * laid across it, a slow outlined word scrolling behind, and a rotating
 * "shop" badge. Auto-plays (paused on hover/focus, off for reduced motion),
 * swipeable on phones, keyboard and screen-reader friendly.
 *
 * slides: [{ id, eyebrow, lines: [string, string?], cta, to, image, mobileImage?, alt }]
 */
export function HeroSlider({ slides }) {
  const { t, i18n } = useTranslation('home');
  // Stretching letters round the badge breaks Hindi's joined letters.
  const stretch = i18n.resolvedLanguage === 'en';
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const touchX = useRef(null);
  const slide = slides[index] ?? slides[0];
  // Phones show the slide's phone photo when the team added one.
  const phone = useMediaQuery('(max-width: 639px)');
  const photo = (phone && slide.mobileImage) || slide.image;

  const go = (step) => setIndex((i) => (i + step + slides.length) % slides.length);

  useEffect(() => {
    if (paused || reduceMotion) return undefined;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [index, paused, reduceMotion, slides.length]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t('hero.label')}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
      // Slides up under the transparent header.
      className="relative -mt-16 overflow-hidden bg-espresso text-cream lg:-mt-20"
    >
      {/* Ambient backdrop: the slide photo, heavily blurred, tinted plum. */}
      <AnimatePresence initial={false}>
        <m.img
          key={photo}
          src={sized(photo, 240)}
          alt=""
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.45 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4 }}
          className="absolute inset-0 size-full scale-125 object-cover blur-3xl"
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgb(184_134_75/0.16),rgb(28_21_18/0.85)_65%,rgb(28_21_18)_100%)]" />

      {/* Outlined word drifting behind everything. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[6%] overflow-hidden select-none"
      >
        <div className="flex w-max animate-marquee font-serif text-[26vw] leading-none font-light whitespace-nowrap text-transparent uppercase [-webkit-text-stroke:1px_rgb(220_192_142/0.16)] lg:text-[15rem]">
          <span className="pr-16">{t('hero.marquee')}</span>
          <span className="pr-16">{t('hero.marquee')}</span>
        </div>
      </div>

      <div className="relative flex min-h-[max(100svh,640px)] flex-col items-center justify-center px-4 pt-28 pb-14 lg:min-h-[max(100svh,760px)] lg:pt-32">
        {/* Arch with photo */}
        <div className="relative aspect-[3/4.2] w-[66vw] max-w-[380px] lg:max-w-[420px]">
          <div className="absolute -inset-3 rounded-t-full border border-champagne/35 sm:-inset-4" />
          <div className="absolute -inset-7 hidden rounded-t-full border border-champagne/10 sm:block" />
          <div className="relative size-full overflow-hidden rounded-t-full bg-espresso-soft">
            <AnimatePresence initial={false}>
              <m.img
                key={photo}
                src={sized(photo, 420, { quality: 'best' })}
                srcSet={`${sized(photo, 420, { quality: 'best' })} 480w, ${sized(photo, 840, { quality: 'best' })} 960w`}
                sizes="(min-width: 1024px) 420px, 66vw"
                alt={slide.alt}
                initial={{ opacity: 0, scale: 1.15 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.3, ease: EASE_OUT }}
                fetchPriority={index === 0 ? 'high' : undefined}
                className="absolute inset-0 size-full object-cover"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/55 via-transparent to-transparent" />
          </div>

          {/* Title laid across the arch */}
          <div className="pointer-events-none absolute inset-x-0 top-[46%] -translate-y-1/2">
            <AnimatePresence mode="wait">
              <m.div
                key={index}
                className="flex flex-col items-center"
                exit={{ opacity: 0, transition: { duration: 0.35 } }}
              >
                <m.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.15, ease: EASE_OUT }}
                  className="mb-3 text-[10px] font-medium tracking-[0.4em] whitespace-nowrap text-champagne uppercase sm:text-xs"
                >
                  {slide.eyebrow}
                </m.p>
                <h1 className="font-serif leading-[0.88] font-light tracking-[0.06em] whitespace-nowrap uppercase drop-shadow-[0_4px_30px_rgb(0_0_0/0.35)]">
                  {slide.lines.map((line, i) => (
                    <span key={line} className="block overflow-hidden pb-[0.06em] text-center">
                      <m.span
                        initial={{ y: '105%' }}
                        animate={{ y: 0 }}
                        transition={{ duration: 1, delay: 0.25 + i * 0.12, ease: EASE_OUT }}
                        className="block text-[15vw] sm:text-[6.5rem] lg:text-[8.5rem]"
                      >
                        {line}
                      </m.span>
                    </span>
                  ))}
                </h1>
              </m.div>
            </AnimatePresence>
          </div>

          {/* Rotating shop badge sitting on the arch's base */}
          <Link
            to={slide.to}
            aria-label={slide.cta}
            className="group absolute -bottom-12 left-1/2 flex size-24 -translate-x-1/2 items-center justify-center rounded-full bg-espresso/70 backdrop-blur-md sm:size-28"
          >
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="absolute inset-0 animate-spin-slow"
            >
              <defs>
                <path
                  id="hero-badge-circle"
                  d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"
                />
              </defs>
              <text className="fill-champagne text-[9px] uppercase">
                <textPath
                  href="#hero-badge-circle"
                  textLength={stretch ? 236 : undefined}
                  lengthAdjust={stretch ? 'spacing' : undefined}
                >
                  {t('hero.badge')}
                </textPath>
              </text>
            </svg>
            <span className="flex size-11 items-center justify-center rounded-full bg-champagne text-espresso transition-transform duration-300 group-hover:scale-110 group-hover:rotate-45">
              <ArrowUpRight className="size-5" />
            </span>
          </Link>
        </div>

        {/* Controls */}
        <div className="mt-20 flex items-center gap-6">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={t('hero.previous')}
            className="flex size-11 items-center justify-center rounded-full border border-champagne/30 text-champagne transition-colors hover:bg-champagne hover:text-espresso"
          >
            <ArrowLeft className="size-4" />
          </button>
          <div className="flex gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={t('hero.goTo', { n: i + 1, name: s.lines.join(' ') })}
                aria-current={i === index}
                className="relative h-0.5 w-10 overflow-hidden bg-champagne/25 sm:w-14"
              >
                <span
                  key={`${index}-${paused}`}
                  className={cn(
                    'absolute inset-y-0 left-0 bg-champagne',
                    i === index ? 'w-full' : 'w-0',
                    i === index && !paused && !reduceMotion && 'animate-grow',
                  )}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={t('hero.next')}
            className="flex size-11 items-center justify-center rounded-full border border-champagne/30 text-champagne transition-colors hover:bg-champagne hover:text-espresso"
          >
            <ArrowRight className="size-4" />
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          {t('hero.status', { n: index + 1, total: slides.length, name: slide.lines.join(' ') })}
        </p>
      </div>
    </section>
  );
}
