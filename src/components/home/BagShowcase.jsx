import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, m, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { EASE_OUT } from '@/components/motion/easing';
import { Emphasis } from '@/components/ui/Emphasis';
import { cn } from '@/utils/cn';
import { formatPrice } from '@/utils/format';
import { responsive } from '@/utils/image';

const STEP_MS = 3800;
const SWIPE = 45; // px sideways that count as a swipe
const MOVE = 'duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-0';

const mod = (n, by) => ((n % by) + by) % by;

/** How far a bag stands from the front one: 0 in front, -1 just left, 2 two to the right. */
function placeOf(index, active, total) {
  const d = mod(index - active, total);
  return d > total / 2 ? d - total : d;
}

/* How bright a bag is by how far back it stands: only its neighbours show, so the stage stays balanced. */
const LIGHT = [1, 0.8, 0, 0];

/** Where a bag stands for its place: side bags shrink, fade and step back; the front one is lifted. */
function standAt(d, open) {
  if (!open) return { transform: 'translateX(-50%) scale(0.7)', opacity: 0, zIndex: 0 };
  const far = Math.min(Math.abs(d), 3);
  return {
    transform: `translateX(calc(-50% + ${d} * var(--step))) translateY(${d === 0 ? '-1.25rem' : '0px'}) scale(${1 - far * 0.17})`,
    opacity: LIGHT[far],
    zIndex: 10 - far,
  };
}

/**
 * "The bag edit": the live bags from the Bags menu on a turntable. The one in front is lifted;
 * its neighbours stand back on either side, smaller and fainter. On laptops
 * the words, the front bag's name and price, a small gallery of every bag
 * and the controls sit in a column beside it. It moves on by itself while on screen,
 * and by swipe, arrows, or a tap on a side bag. Only transforms and opacity
 * move.
 *   bags: { eyebrow, heading: [line, line?], text, products: [card] } (3 to 8 products)
 */
export function BagShowcase({ bags }) {
  const { t } = useTranslation('home');
  const reduceMotion = useReducedMotion();
  const section = useRef(null);
  const inView = useInView(section, { amount: 0.35 });
  // The bags fan out the first time the section comes into view.
  const opened = useInView(section, { amount: 0.35, once: true });
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const { products } = bags;
  const total = products.length;
  const bag = products[active];

  const go = (step) => setActive((i) => mod(i + step, total));
  const playing = opened && inView && !paused && !reduceMotion;
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => setActive((i) => mod(i + 1, total)), STEP_MS);
    return () => clearTimeout(timer);
  }, [active, playing, total]);

  // Swipe sideways to turn the table; up and down still scrolls.
  const swipe = useRef(null);
  const onPointerDown = (e) => {
    swipe.current = e.button === 0 ? e.clientX : null;
  };
  const onPointerUp = (e) => {
    const from = swipe.current;
    swipe.current = null;
    if (from === null || Math.abs(e.clientX - from) < SWIPE) return;
    go(e.clientX < from ? 1 : -1);
    // The click that ends a swipe must not open a bag.
    const swallow = (click) => {
      click.preventDefault();
      click.stopPropagation();
    };
    window.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);
  };

  return (
    <section
      ref={section}
      aria-roledescription="carousel"
      aria-label={t('bags.label')}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setPaused(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative overflow-hidden bg-cream-dark py-20 lg:py-24"
    >
      {/* A soft spotlight on the stage side. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_50%_62%,#fffaf2,transparent_75%)] lg:bg-[radial-gradient(ellipse_45%_60%_at_68%_55%,#fffaf2,transparent_75%)]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-x-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:px-8 xl:gap-x-16">
        {/* The words: centred above the stage on phones, a column of their own on laptops. */}
        <div className="text-center lg:col-start-1 lg:row-start-1 lg:text-left">
          {bags.eyebrow && (
            <p className="mb-3 flex items-center justify-center gap-3 text-[11px] font-medium tracking-[0.32em] text-gold-dark uppercase lg:justify-start lg:text-xs">
              <span aria-hidden="true" className="h-px w-6 bg-gold/70" />
              {bags.eyebrow}
            </p>
          )}
          <h2 className="font-serif text-[2.6rem] leading-[1.02] font-normal tracking-[-0.02em] text-ink sm:text-5xl lg:text-6xl">
            {bags.heading.map((line) => (
              <span key={line} className="block">
                <Emphasis text={line} className="text-gold-dark italic" />
              </span>
            ))}
          </h2>
          {bags.text && (
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted lg:mx-0 lg:text-base">
              {bags.text}
            </p>
          )}
        </div>

        {/* The stage: the turntable on a fine gold floor.
            --card: the front bag's width; --step: the gap between places. */}
        <div
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipe.current = null)}
          className="relative mt-10 h-[calc(var(--card)*4/3+4rem)] touch-pan-y select-none [--card:min(58vw,17rem)] [--step:min(38vw,12rem)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:[--card:14rem] lg:[--step:10rem] xl:[--card:18rem] xl:[--step:13.5rem]"
        >
          {/* The floor: a gold line and the front bag's shadow. */}
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-1/2 h-px w-[min(100%,calc(var(--card)*3))] -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgb(184_142_76/0.6),transparent)]"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-1 left-1/2 h-8 w-[calc(var(--card)*1.1)] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(28_21_18/0.28),transparent)]"
          />
          <ul>
            {products.map((product, i) => {
              const d = placeOf(i, active, total);
              const front = d === 0;
              const far = Math.abs(d);
              return (
                <li
                  key={product.slug}
                  aria-hidden={!front}
                  style={{
                    ...standAt(d, opened),
                    transitionDelay: opened ? undefined : `${far * 0.08}s`,
                  }}
                  className={cn(
                    'absolute bottom-7 left-1/2 w-(--card) origin-bottom transition-[transform,opacity] will-change-transform',
                    MOVE,
                  )}
                >
                  <Link
                    to={`/products/${product.slug}`}
                    tabIndex={front ? undefined : -1}
                    draggable={false}
                    aria-label={front ? product.name : undefined}
                    onClick={(e) => {
                      if (front) return;
                      e.preventDefault();
                      setActive(i);
                    }}
                    className="group relative block aspect-[3/4] overflow-hidden rounded-[1.75rem] bg-white shadow-lift"
                  >
                    <img
                      {...responsive(product.images[0], {
                        width: 420,
                        sizes: '(min-width: 1024px) 18rem, 58vw',
                      })}
                      alt=""
                      width={600}
                      height={800}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="size-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
                    />
                    <span
                      className={cn(
                        'absolute right-4 bottom-4 flex size-10 items-center justify-center rounded-full bg-cream text-primary shadow-soft transition-[opacity,translate] duration-500',
                        front ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
                      )}
                    >
                      <ArrowUpRight className="size-4" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* The front bag's name and price, every bag as a small photo, and the controls. */}
        <div className="mt-6 flex flex-col items-center text-center lg:col-start-1 lg:row-start-2 lg:mt-10 lg:items-start lg:self-start lg:border-t lg:border-ink/10 lg:pt-8 lg:text-left">
          <div className="min-h-[5.5rem]" aria-live={playing ? 'off' : 'polite'}>
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={bag.slug}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
                transition={{ duration: 0.5, ease: EASE_OUT }}
              >
                <p className="text-[11px] font-medium tracking-[0.28em] text-gold-dark uppercase">
                  {bag.categoryLabel}
                </p>
                <p className="mt-1.5 font-serif text-2xl text-ink lg:text-3xl">{bag.name}</p>
                <p className="mt-1 text-sm text-ink">
                  <span className="font-medium">{formatPrice(bag.price)}</span>
                  {bag.mrp > bag.price && (
                    <span className="ml-2 text-muted line-through">{formatPrice(bag.mrp)}</span>
                  )}
                </p>
              </m.div>
            </AnimatePresence>
          </div>

          {/* A small gallery of every bag: the one in front is lifted and ringed in gold. */}
          <div className="mt-6 grid w-full max-w-sm grid-cols-4 gap-3 lg:max-w-md">
            {products.map((product, i) => {
              const on = i === active;
              return (
                <button
                  key={product.slug}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={product.name}
                  aria-current={on || undefined}
                  style={{ '--tilt': on ? '0deg' : TILT[i % TILT.length] }}
                  className={cn(
                    'group/tile relative aspect-[4/5] rotate-(--tilt) overflow-hidden rounded-2xl bg-white shadow-soft transition-[translate,rotate,opacity,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:rotate-0',
                    on
                      ? '-translate-y-1.5 shadow-lift ring-2 ring-gold ring-offset-2 ring-offset-cream-dark'
                      : 'opacity-75 hover:-translate-y-1 hover:opacity-100',
                  )}
                >
                  <img
                    {...responsive(product.images[0], { width: 180, sizes: '96px' })}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="size-full object-cover transition-transform duration-700 ease-out group-hover/tile:scale-110"
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-7 flex w-full flex-col items-center gap-6 sm:flex-row sm:justify-center lg:justify-between">
            <div className="flex items-center gap-4">
              <RoundButton label={t('bags.previous')} onClick={() => go(-1)}>
                <ArrowLeft className="size-4" />
              </RoundButton>
              <RoundButton label={t('bags.next')} onClick={() => go(1)}>
                <ArrowRight className="size-4" />
              </RoundButton>
            </div>
            <Link
              to="/collections/bags"
              className="group inline-flex shrink-0 items-center gap-3 rounded-full bg-primary py-2 pr-2 pl-6 text-[13px] font-medium tracking-wide text-cream transition-colors hover:bg-primary-dark"
            >
              {t('bags.all')}
              <span className="flex size-8 items-center justify-center rounded-full bg-gold text-espresso transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowRight className="size-4" />
              </span>
            </Link>
          </div>
          <p className="sr-only">{t('bags.status', { n: active + 1, total, name: bag.name })}</p>
        </div>
      </div>
    </section>
  );
}

// The gallery's tiles lean a little, each its own way, until chosen.
const TILT = ['-3deg', '2deg', '-1.5deg', '3deg'];

function RoundButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex size-11 items-center justify-center rounded-full border border-ink/20 bg-cream/85 text-ink shadow-soft transition-colors hover:border-primary hover:bg-primary hover:text-cream"
    >
      {children}
    </button>
  );
}
