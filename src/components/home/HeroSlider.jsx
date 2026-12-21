import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { PhotoStack } from '@/components/motion/PhotoStack';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';
import { BigName } from './hero/BigName';
import { HeroStage } from './hero/HeroStage';
import { HeroWords } from './hero/HeroWords';

const SLIDE_MS = 6500;
const SWIPE = 45; // px sideways that count as a swipe
const ENTER = 'ease-[cubic-bezier(0.22,1,0.36,1)]';
const DOORWAYS = [
  '-inset-x-3 -top-3 border-gold/70 lg:-inset-x-5 lg:-top-5',
  '-inset-x-7 -top-7 border-gold/35 lg:-inset-x-12 lg:-top-12',
];
const LEAN = { stiffness: 50, damping: 16 };

const mod = (n, by) => ((n % by) + by) % by;

/**
 * Signature hero: the shop's name in gold right across the page, and a tall
 * arched portrait standing in front of it, where the name turns to cream.
 * Each slide's photo rises over the last. The name leans away from the mouse
 * and drifts as the page scrolls. Only transforms and opacity move.
 *
 * slides: [{ id, eyebrow, lines: [string, string?], cta, to, image, mobileImage?, alt }]
 * ready: false while the logo intro covers the page (the entrance waits).
 */
export function HeroSlider({ slides, ready = true }) {
  const { t } = useTranslation('home');
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loaded, setLoaded] = useState(false); // the first portrait
  const section = useRef(null);
  const inView = useInView(section, { amount: 0.3 });

  const total = slides.length;
  const slide = slides[index] ?? slides[0];
  const next = slides[mod(index + 1, total)];
  // Phones show the slide's phone photo when the team added one.
  const phone = useMediaQuery('(max-width: 639px)');
  const photos = slides.map((s) => (phone && s.mobileImage) || s.image);

  // On a slow connection the words don't wait for the photo for ever.
  useEffect(() => {
    if (!ready || loaded) return undefined;
    const timer = setTimeout(() => setLoaded(true), 2500);
    return () => clearTimeout(timer);
  }, [ready, loaded]);

  const show = ready && loaded;
  const go = (step) => setIndex((i) => mod(i + step, total));

  const playing = show && inView && !paused && !reduceMotion && total > 1;
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => setIndex((i) => mod(i + 1, total)), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [index, playing, total]);

  // The name leans away from the mouse and sinks behind as the page scrolls.
  const mouse = useMotionValue(0);
  const x = useSpring(mouse, LEAN);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const shift = reduceMotion ? undefined : { x, y };

  // Swipe sideways to change the slide; up and down still scrolls.
  const swipe = useRef(null);
  const onPointerDown = (e) => {
    swipe.current = total > 1 && e.button === 0 ? e.clientX : null;
  };
  const onPointerUp = (e) => {
    const from = swipe.current;
    swipe.current = null;
    if (from === null || Math.abs(e.clientX - from) < SWIPE) return;
    go(e.clientX < from ? 1 : -1);
    // The click that ends a swipe must not open the slide's page.
    const swallow = (click) => {
      click.preventDefault();
      click.stopPropagation();
    };
    window.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);
  };

  return (
    <HeroStage
      ref={section}
      aria-roledescription="carousel"
      aria-label={t('hero.label')}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
      onPointerMove={(e) => {
        if (e.pointerType === 'mouse') mouse.set((0.5 - e.clientX / window.innerWidth) * 46);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return;
        setPaused(false);
        mouse.set(0);
      }}
      onFocus={(e) => e.target.matches(':focus-visible') && setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        // --arch: the portrait's width; --tall: its height; --name-at: the name above its foot.
        '[--arch:min(64vw,30svh)] [--name-at:1.4rem] [--name:12.7vw] [--tall:min(96vw,45svh)]',
        'lg:h-(--stage) lg:[--arch:min(30vw,54svh)] lg:[--name-at:max(calc(var(--stage)*0.32),15rem)] lg:[--name:min(12.7vw,34svh)] lg:[--stage:max(calc(100svh-2.25rem),660px)] lg:[--tall:calc(var(--stage)-7rem)]',
      )}
    >
      <div
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipe.current = null)}
        className="relative h-[calc(var(--tall)+6.5rem)] touch-pan-y overflow-hidden select-none lg:absolute lg:inset-0 lg:h-auto lg:overflow-visible"
      >
        <BigName show={show} shift={shift} className="text-gold" />

        <div
          className={cn(
            'absolute bottom-0 left-1/2 h-(--tall) w-(--arch) -translate-x-1/2 transition-transform duration-[1300ms]',
            ENTER,
            !show && 'translate-y-[104%]',
          )}
        >
          {/* Two fine gold arches around it, like doorways one behind the other. */}
          {DOORWAYS.map((inset, i) => (
            <span
              key={inset}
              aria-hidden="true"
              style={{ transitionDelay: `${0.55 + i * 0.18}s` }}
              className={cn(
                'absolute bottom-0 rounded-t-full border border-b-0 transition-[translate,opacity] duration-[1200ms]',
                ENTER,
                inset,
                !show && 'translate-y-14 opacity-0',
              )}
            />
          ))}
          <Link
            to={slide.to}
            tabIndex={-1}
            aria-label={slide.alt || slide.lines.join(' ')}
            draggable={false}
            className="absolute inset-0 block overflow-hidden rounded-t-full"
          >
            <PhotoStack
              photos={photos}
              active={index}
              width={480}
              sizes="(min-width: 1024px) 30vw, 64vw"
              quality="best"
              priority
              duration={1.15}
              onReady={() => setLoaded(true)}
              className="size-full"
              imageClassName="object-[50%_20%]"
            />
            <span className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-espresso/65 to-transparent" />
            <BigName show={show} shift={shift} className="text-cream" />
          </Link>
        </div>
      </div>

      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-7xl flex-col items-center px-4 pt-6 pb-9 text-center sm:px-6 lg:absolute lg:inset-x-0 lg:bottom-0 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:pb-9 lg:text-left">
        <div className="flex min-h-[12.5rem] flex-col items-center lg:min-h-0 lg:max-w-[33%] lg:items-start">
          <HeroWords slide={slide} id={index} show={show} />
        </div>

        {total > 1 && (
          <div
            className={cn(
              'pointer-events-auto mt-5 flex flex-col items-center gap-5 transition-opacity delay-700 duration-700 lg:mt-0 lg:items-end',
              !show && 'opacity-0',
            )}
          >
            {/* What comes next, waiting in its own small doorway. */}
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => go(1)}
              className="group hidden items-end gap-4 text-right lg:flex"
            >
              <span className="max-w-36 pb-1 font-serif text-lg leading-tight text-ink/70 transition-colors group-hover:text-gold-dark">
                {next.lines.join(' ')}
              </span>
              <PhotoStack
                photos={photos}
                active={mod(index + 1, total)}
                width={120}
                sizes="96px"
                duration={1.15}
                className="h-32 w-24 rounded-t-full"
              />
            </button>
            <div className="flex items-center gap-3">
              <RoundButton label={t('hero.previous')} onClick={() => go(-1)}>
                <ArrowLeft className="size-4" />
              </RoundButton>
              <div className="flex gap-1.5">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={t('hero.goTo', { n: i + 1, name: s.lines.join(' ') })}
                    aria-current={i === index}
                    className="group flex h-8 w-7 items-center sm:w-9"
                  >
                    <span className="relative block h-0.5 w-full overflow-hidden bg-ink/20 group-hover:bg-ink/40">
                      {i === index && (
                        <span
                          key={`${index}-${playing}`}
                          className={cn(
                            'absolute inset-0 origin-left bg-primary',
                            playing && 'animate-grow',
                          )}
                        />
                      )}
                    </span>
                  </button>
                ))}
              </div>
              <RoundButton label={t('hero.next')} onClick={() => go(1)}>
                <ArrowRight className="size-4" />
              </RoundButton>
            </div>
          </div>
        )}
        <p className="sr-only" aria-live={playing ? 'off' : 'polite'}>
          {t('hero.status', { n: index + 1, total, name: slide.lines.join(' ') })}
        </p>
      </div>
    </HeroStage>
  );
}

function RoundButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex size-11 items-center justify-center rounded-full border border-ink/25 transition-colors hover:border-primary hover:bg-primary hover:text-cream"
    >
      {children}
    </button>
  );
}
