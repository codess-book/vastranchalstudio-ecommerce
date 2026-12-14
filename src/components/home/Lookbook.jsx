import { ArrowRight, MoveRight } from 'lucide-react';
import { m, useScroll, useSpring, useTransform } from 'motion/react';
import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Reveal } from '@/components/motion/Reveal';
import { Emphasis } from '@/components/ui/Emphasis';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';
import { responsive } from '@/utils/image';

/** The big outlined word behind the track: decoration, hidden from screen readers. */
const GHOST_WORD = 'Lookbook · Lookbook';

/** intro: { eyebrow, heading: [line, line], text } from the admin (Website → Lookbook). */
function Intro({ intro, className }) {
  const [first, second] = intro.heading;
  return (
    <div className={className}>
      {intro.eyebrow && (
        <p className="mb-5 flex items-center gap-3 text-[11px] font-medium tracking-[0.3em] text-champagne uppercase">
          <span aria-hidden="true" className="h-px w-8 bg-champagne" />
          {intro.eyebrow}
        </p>
      )}
      <h2 className="font-serif text-6xl leading-[0.95] font-light text-cream lg:text-8xl">
        <Emphasis text={first} className="text-champagne" />
        {second && (
          <>
            <br />
            <Emphasis text={second} className="text-champagne" />
          </>
        )}
      </h2>
      {intro.text && (
        <p className="mt-6 max-w-sm text-sm leading-relaxed text-cream/65">{intro.text}</p>
      )}
    </div>
  );
}

/** One look: alternating heights and shapes (arch / rectangle) for rhythm. */
function LookCard({ look, index, className, imageClassName }) {
  const arch = index % 2 === 1;
  return (
    <Link to={look.to} className={cn('group block shrink-0', className)}>
      <div
        className={cn(
          'relative overflow-hidden bg-espresso-soft',
          arch ? 'rounded-t-full' : 'rounded-none',
          imageClassName,
        )}
      >
        <img
          {...responsive(look.image, { width: 384, sizes: '(min-width: 1024px) 24vw, 75vw' })}
          alt={look.alt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/70 via-transparent to-transparent opacity-80" />
        <span className="absolute bottom-4 left-5 font-serif text-5xl font-light text-cream/90 italic lg:text-6xl">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <div className="mt-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.3em] text-champagne/80 uppercase">
            {look.category}
          </p>
          <p className="mt-1 font-serif text-2xl text-cream lg:text-3xl">{look.title}</p>
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-champagne/30 text-champagne transition-colors group-hover:bg-champagne group-hover:text-espresso">
          <ArrowRight className="size-4" />
        </span>
      </div>
    </Link>
  );
}

/**
 * Desktop: the section pins to the screen and the looks glide sideways as
 * the visitor scrolls down. Section height = travel distance + one screen,
 * so vertical scroll maps exactly onto the horizontal movement.
 */
function PinnedLookbook({ looks, intro }) {
  const { t } = useTranslation('home');
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [distance, setDistance] = useState(0);

  useLayoutEffect(() => {
    const measure = () => setDistance(trackRef.current.scrollWidth - window.innerWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(trackRef.current);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const ghostX = useTransform(scrollYProgress, [0, 1], ['0%', '-30%']);

  return (
    <section
      ref={sectionRef}
      aria-label={t('lookbook.label')}
      style={{ height: `calc(100vh + ${distance}px)` }}
      className="relative bg-espresso"
    >
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        {/* Slow outlined word behind the track (moves at a different speed). */}
        <m.p
          aria-hidden="true"
          style={{ x: ghostX }}
          className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 font-serif text-[22rem] leading-none font-light whitespace-nowrap text-transparent uppercase select-none [-webkit-text-stroke:1px_rgb(220_192_142/0.08)]"
        >
          {GHOST_WORD}
        </m.p>

        <m.div
          ref={trackRef}
          style={{ x }}
          className="relative flex w-max items-center gap-12 px-[7vw] pt-16"
        >
          <Intro intro={intro} className="w-[30vw] max-w-md shrink-0" />
          {looks.map((look, index) => (
            <LookCard
              key={look.id}
              look={look}
              index={index}
              className={cn(
                'w-[24vw] max-w-sm',
                index % 2 === 0 ? '-translate-y-[4vh]' : 'translate-y-[3vh]',
              )}
              imageClassName={index % 2 === 0 ? 'h-[54vh]' : 'h-[60vh]'}
            />
          ))}
          <Link
            to="/collections/all"
            className="group flex w-[22vw] shrink-0 flex-col items-start gap-6 text-cream"
          >
            <span className="font-serif text-5xl leading-tight font-light">
              <Emphasis text={t('lookbook.seeEvery')} className="text-champagne" />
            </span>
            <span className="flex size-20 items-center justify-center rounded-full border border-champagne/40 text-champagne transition-colors group-hover:bg-champagne group-hover:text-espresso">
              <MoveRight className="size-6" />
            </span>
          </Link>
        </m.div>

        <div className="absolute inset-x-[7vw] bottom-10 flex items-center gap-6">
          <span className="text-[10px] tracking-[0.3em] text-champagne/70 uppercase">
            {t('lookbook.scroll')}
          </span>
          <div className="h-px flex-1 bg-cream/15">
            <m.div style={{ scaleX: progress }} className="h-full origin-left bg-champagne" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Phones and tablets: a native swipe row (pinning feels janky on touch). */
function SwipeLookbook({ looks, intro }) {
  const { t } = useTranslation('home');
  return (
    <section aria-label={t('lookbook.label')} className="bg-espresso py-20">
      <Reveal className="px-5 sm:px-8">
        <Intro intro={intro} />
      </Reveal>
      <div className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden">
        {looks.map((look, index) => (
          <LookCard
            key={look.id}
            look={look}
            index={index}
            className="w-[72vw] max-w-xs snap-start"
            imageClassName="aspect-[3/4.2]"
          />
        ))}
      </div>
      <p className="mt-6 flex items-center gap-2 px-5 text-[10px] tracking-[0.3em] text-champagne/70 uppercase sm:px-8">
        {t('lookbook.swipe')} <MoveRight className="size-3.5" />
      </p>
    </section>
  );
}

/** lookbook: { eyebrow, heading, text, looks } (the store sends it only with 3+ looks). */
export function Lookbook({ lookbook }) {
  const { looks, ...intro } = lookbook;
  const desktop = useMediaQuery('(min-width: 1024px)');
  return desktop ? (
    <PinnedLookbook looks={looks} intro={intro} />
  ) : (
    <SwipeLookbook looks={looks} intro={intro} />
  );
}
