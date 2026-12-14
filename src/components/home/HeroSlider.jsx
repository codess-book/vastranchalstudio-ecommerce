import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  AnimatePresence,
  m,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { CurtainReveal, FadeUp, SplitText } from '@/components/motion/Cinematic';
import { EASE_OUT } from '@/components/motion/easing';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';
import { useIntroOpen } from './intro';
import { blurred, sized } from '@/utils/image';

const SLIDE_MS = 6500;

/** The two gold outlines round the arch (the outer one from tablets up). */
const RINGS = [
  'absolute -inset-3 rounded-t-full border border-champagne/35 sm:-inset-4',
  'absolute -inset-7 hidden rounded-t-full border border-champagne/10 sm:block',
];

/**
 * Signature hero: the slide photo inside an arch, an oversized serif title
 * laid across it, a slow outlined word scrolling behind, and a rotating
 * "shop" badge. Auto-plays (paused on hover/focus, off for reduced motion),
 * swipeable on phones, keyboard and screen-reader friendly.
 *
 * The entrance waits for the opening curtain (`gate`); then the photo rises
 * inside the arch and the title comes in letter by letter. On desktop the arch
 * leans gently towards the mouse, and scrolling away sends it back in depth.
 *
 * slides: [{ id, eyebrow, lines: [string, string?], cta, to, image, mobileImage?, alt }]
 */
export function HeroSlider({ slides, gate }) {
  const play = useIntroOpen(gate);
  const { t, i18n } = useTranslation('home');
  // Stretching letters round the badge breaks Hindi's joined letters.
  const stretch = i18n.resolvedLanguage === 'en';
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const touchX = useRef(null);
  const sectionRef = useRef(null);

  // Scroll: the arch sinks back and the title lifts away, at different speeds.
  // The hero is the top of the page, so plain page scroll is enough (cheaper
  // than tracking the section, which the browser does with a costly timeline).
  const { scrollY } = useScroll();
  // The hero is one screen tall, so a screen's height of scroll takes it away.
  const scrollYProgress = useTransform(scrollY, (y) => Math.min(y / window.innerHeight, 1));
  const archY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const archScale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', '-70%']);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  // Mouse: a soft 3D lean (desktop pointers only).
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 80,
    damping: 18,
  });
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [5, -5]), {
    stiffness: 80,
    damping: 18,
  });
  const lean = (event) => {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - box.left) / box.width - 0.5);
    mouseY.set((event.clientY - box.top) / box.height - 0.5);
  };
  const settle = () => {
    mouseX.set(0);
    mouseY.set(0);
  };
  const slide = slides[index] ?? slides[0];
  // Phones show the slide's phone photo when the team added one.
  const phone = useMediaQuery('(max-width: 639px)');
  const photo = (phone && slide.mobileImage) || slide.image;

  const go = (step) => setIndex((i) => (i + step + slides.length) % slides.length);

  useEffect(() => {
    if (paused || reduceMotion || !play) return undefined;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [index, paused, reduceMotion, play, slides.length]);

  return (
    <section
      ref={sectionRef}
      onPointerMove={lean}
      onPointerLeave={settle}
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
          src={blurred(photo) ?? photo}
          alt=""
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.45 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4 }}
          className={cn(
            'absolute inset-0 size-full scale-125 object-cover',
            // Cloudinary sends it pre-blurred; only other photos need the costly CSS blur.
            !blurred(photo) && 'blur-3xl',
          )}
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgb(184_134_75/0.16),rgb(28_21_18/0.85)_65%,rgb(28_21_18)_100%)]" />

      {/* Outlined word drifting behind everything. */}
      <m.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: play ? 1 : 0 }}
        transition={{ duration: 2, delay: 0.8 }}
        className="pointer-events-none absolute inset-x-0 bottom-[6%] overflow-hidden select-none"
      >
        <div className="flex w-max animate-marquee font-serif text-[26vw] leading-none font-light whitespace-nowrap text-transparent uppercase [-webkit-text-stroke:1px_rgb(220_192_142/0.16)] lg:text-[15rem]">
          <span className="pr-16">{t('hero.marquee')}</span>
          <span className="pr-16">{t('hero.marquee')}</span>
        </div>
      </m.div>

      <div className="relative flex min-h-[max(100svh,640px)] flex-col items-center justify-center px-4 pt-28 pb-14 lg:min-h-[max(100svh,760px)] lg:pt-32">
        {/* Arch with photo */}
        <m.div
          style={
            reduceMotion
              ? undefined
              : { y: archY, scale: archScale, rotateX, rotateY, transformPerspective: 1100 }
          }
          className="relative aspect-[3/4.2] w-[66vw] max-w-[380px] will-change-transform lg:max-w-[420px]"
        >
          {/* Gold outlines open out from the photo, one after the other. */}
          {RINGS.map((ring, i) => (
            <m.div
              key={ring}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={play ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
              transition={{ duration: 1.4, delay: 0.7 + i * 0.25, ease: EASE_OUT }}
              className={ring}
            />
          ))}
          <div className="relative size-full overflow-hidden rounded-t-full bg-espresso-soft">
            <CurtainReveal play={play} duration={1.5} zoom={1.35} className="absolute inset-0">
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
            </CurtainReveal>
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/55 via-transparent to-transparent" />
          </div>

          {/* Title laid across the arch */}
          <div className="pointer-events-none absolute inset-x-0 top-[46%] -translate-y-1/2">
            <m.div style={reduceMotion ? undefined : { y: titleY, opacity: fade }}>
              <AnimatePresence mode="wait">
                <m.div
                  key={index}
                  className="flex flex-col items-center"
                  exit={{ opacity: 0, transition: { duration: 0.35 } }}
                >
                  <FadeUp
                    as="p"
                    play={play}
                    delay={0.5}
                    y={12}
                    className="mb-3 text-[10px] font-medium tracking-[0.4em] whitespace-nowrap text-champagne uppercase sm:text-xs"
                  >
                    {slide.eyebrow}
                  </FadeUp>
                  <h1 className="font-serif leading-[0.88] font-light tracking-[0.06em] whitespace-nowrap uppercase drop-shadow-[0_4px_30px_rgb(0_0_0/0.35)]">
                    {slide.lines.map((line, i) => (
                      <SplitText
                        key={line}
                        text={line}
                        letters
                        play={play}
                        delay={0.45 + i * 0.2}
                        stagger={0.12}
                        className="block text-center text-[15vw] sm:text-[6.5rem] lg:text-[8.5rem]"
                      />
                    ))}
                  </h1>
                </m.div>
              </AnimatePresence>
            </m.div>
          </div>

          {/* Rotating shop badge sitting on the arch's base */}
          <Link
            to={slide.to}
            aria-label={slide.cta}
            className="group absolute -bottom-12 left-1/2 flex size-24 -translate-x-1/2 items-center justify-center rounded-full bg-espresso/70 backdrop-blur-md sm:size-28"
          >
            <m.span
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.4, rotate: -160 }}
              animate={play ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
              transition={{ duration: 1.4, delay: 1.1, ease: EASE_OUT }}
              className="absolute inset-0"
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
            </m.span>
            <span className="flex size-11 items-center justify-center rounded-full bg-champagne text-espresso transition-transform duration-300 group-hover:scale-110 group-hover:rotate-45">
              <ArrowUpRight className="size-5" />
            </span>
          </Link>
        </m.div>

        {/* Controls */}
        <FadeUp play={play} delay={1.4} className="mt-20 flex items-center gap-6">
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
        </FadeUp>
        <p className="sr-only" aria-live="polite">
          {t('hero.status', { n: index + 1, total: slides.length, name: slide.lines.join(' ') })}
        </p>
      </div>
    </section>
  );
}
