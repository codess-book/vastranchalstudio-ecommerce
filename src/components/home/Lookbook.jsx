import { ArrowRight } from 'lucide-react';
import {
  m,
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
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import { responsive } from '@/utils/image';

const EVERY_MS = 3200;

/**
 * Where the photos float, on phones and on laptops (lg). depth: how much each
 * moves with the page and the mouse, so near ones pass the far ones.
 * behind: lies under the words, so it never gets fully bright.
 */
const PLACES = [
  {
    at: 'left-[6%] top-[5%] w-[30%] lg:left-[7%] lg:top-[11%] lg:w-[15%]',
    shape: 'aspect-[4/5]',
    depth: 0.5,
    behind: true,
  },
  {
    at: 'left-[44%] top-[3%] w-[34%] lg:left-[41%] lg:top-[5%] lg:w-[14%]',
    shape: 'aspect-[5/4] lg:aspect-[8/7]',
    depth: 1.1,
  },
  {
    at: '-right-[7%] top-[17%] w-[27%] lg:-right-[1%] lg:top-[15%] lg:w-[16%]',
    shape: 'aspect-[3/4] lg:aspect-square',
    depth: 1.7,
  },
  {
    at: '-left-[6%] top-[61%] w-[36%] lg:-left-[1%] lg:top-[56%] lg:w-[18%]',
    shape: 'aspect-[4/5] lg:aspect-square',
    depth: 1.5,
  },
  {
    at: 'left-[36%] top-[68%] w-[27%] lg:left-[47%] lg:top-[60%] lg:w-[12%]',
    shape: 'aspect-[3/4]',
    depth: 0.6,
    behind: true,
  },
  {
    at: '-right-[4%] top-[61%] w-[29%] lg:right-[2%] lg:top-[56%] lg:w-[14%]',
    shape: 'aspect-[3/4]',
    depth: 1.3,
  },
];

/** One floating photo. lit: its turn in the light; onPoint: the mouse is on it. */
function FloatingLook({ look, place, index, lit, open, watched, scroll, mouse, still, onPoint }) {
  const { at, shape, depth, behind } = place;
  const y = useTransform(
    [scroll, mouse.y],
    ([page, lean]) => (0.5 - page) * 150 * depth + lean * 14 * depth,
  );
  const x = useTransform(mouse.x, (lean) => lean * 18 * depth);
  return (
    <m.div style={still ? undefined : { x, y }} className={cn('absolute', at, !behind && 'z-[5]')}>
      <div
        style={{ transitionDelay: open ? `${index * 110}ms` : undefined }}
        className={cn(
          'transition-[opacity,translate,scale] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          !open && 'translate-y-16 scale-90 opacity-0',
        )}
      >
        <Link
          to={look.to}
          onMouseEnter={onPoint}
          onFocus={onPoint}
          // Each floats at its own pace, and not together. Laptops only: on slow
          // phones it halves the frame rate, and the scroll moves them there anyway.
          style={{ animationDuration: `${6 + index}s`, animationDelay: `${index * -1.7}s` }}
          className={cn('group block', watched && 'motion-safe:lg:animate-float')}
        >
          <span className={cn('relative block overflow-hidden bg-espresso-soft', shape)}>
            <img
              {...responsive(look.image, { width: 320, sizes: '(min-width: 1024px) 20vw, 36vw' })}
              alt={look.alt}
              loading="lazy"
              decoding="async"
              className="size-full object-cover object-[50%_28%] transition-transform duration-[1.4s] ease-out group-hover:scale-106"
            />
            {/* Dark when it isn't its turn: cheaper than fading the photo itself. */}
            <span
              className={cn(
                'absolute inset-0 bg-espresso transition-opacity duration-1000',
                behind ? (lit ? 'opacity-25' : 'opacity-60') : lit ? 'opacity-0' : 'opacity-25',
              )}
            />
            <span
              className={cn(
                'absolute inset-0 border border-champagne transition-opacity duration-1000',
                !lit && 'opacity-0',
              )}
            />
            {/* Phones: the name is on the photo; laptops show it by the button. */}
            <span
              className={cn(
                'absolute inset-x-0 bottom-0 truncate bg-linear-to-t from-espresso/85 to-transparent px-2 pt-6 pb-1.5 text-center font-serif text-sm text-cream transition-opacity duration-700 lg:hidden',
                !lit && 'opacity-0',
              )}
            >
              {look.title}
            </span>
          </span>
        </Link>
      </div>
    </m.div>
  );
}

/** A line of the headline: its words rise together; *word* is gold italic, sewn under. */
function TitleLine({ text, open, delay, children, className }) {
  const [first, ...rest] = text.split(/\s+/);
  const word = (part, i) =>
    /^\*.+\*$/.test(part) ? (
      <em
        key={i}
        className="border-b-2 border-dashed border-champagne/70 text-champagne [border-image:none]"
      >
        {part.slice(1, -1)}
      </em>
    ) : (
      <span key={i}>{part}</span>
    );
  return (
    <span className={cn('block overflow-hidden pr-[0.08em] pb-[0.12em]', className)}>
      <span
        style={{ transitionDelay: `${delay}ms` }}
        className={cn(
          'flex items-center gap-[0.22em] transition-transform duration-1200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          !open && 'translate-y-[115%]',
        )}
      >
        {word(first, 0)}
        {children}
        {rest.map((part, i) => word(part, i + 1))}
      </span>
    </span>
  );
}

/**
 * The lookbook, on one screen: the looks float at different depths round a
 * very large headline, and the light goes from one to the next. The capsule in
 * the headline shows the look whose turn it is; its name is by the button.
 * lookbook: { eyebrow, heading, text, looks } (the store sends it only with 3+ looks).
 */
export function Lookbook({ lookbook }) {
  const { t } = useTranslation('home');
  const { eyebrow, heading, text, looks } = lookbook;
  const still = useReducedMotion();
  const section = useRef(null);
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const open = useInView(section, { once: true, amount: 0.25 });
  const watched = useInView(section, { amount: 0.3 });

  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'end start'] });
  const spring = { stiffness: 50, damping: 16 };
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);

  useEffect(() => {
    if (!watched || held || still) return undefined;
    const timer = setInterval(() => setActive((now) => (now + 1) % looks.length), EVERY_MS);
    return () => clearInterval(timer);
  }, [watched, held, still, looks.length]);

  const lean = (e) => {
    if (e.pointerType !== 'mouse') return;
    const box = section.current.getBoundingClientRect();
    x.set(0.5 - (e.clientX - box.left) / box.width);
    y.set(0.5 - (e.clientY - box.top) / box.height);
  };
  const letGo = () => {
    x.set(0);
    y.set(0);
    setHeld(false);
  };

  const lines = heading.filter(Boolean);
  const longest = Math.max(...lines.map((line) => line.length), 8);
  const look = looks[active];

  return (
    <section
      ref={section}
      aria-label={t('lookbook.label')}
      onPointerMove={lean}
      onPointerLeave={letGo}
      onBlur={() => setHeld(false)}
      className="relative isolate h-[clamp(44rem,100svh,54rem)] overflow-hidden bg-espresso text-cream lg:h-[clamp(38rem,100vh,62rem)]"
    >
      {looks.slice(0, PLACES.length).map((item, i) => (
        <FloatingLook
          key={item.id}
          look={item}
          place={PLACES[i]}
          index={i}
          lit={i === active}
          open={open}
          watched={watched}
          scroll={scrollYProgress}
          mouse={{ x, y }}
          still={still}
          onPoint={() => {
            setActive(i);
            setHeld(true);
          }}
        />
      ))}

      <div className="pointer-events-none absolute inset-x-5 top-[34%] z-10 lg:inset-x-0 lg:top-[27%]">
        {eyebrow && <p className="mb-2 text-sm text-champagne lg:mb-3 lg:ml-[23vw]">{eyebrow}</p>}
        <h2
          // Sized by its longest line, so whatever the team types stays on the screen.
          style={{ '--n': longest }}
          className="font-serif text-[min(19vw,calc(170vw/var(--n)))] leading-[0.98] font-normal tracking-[-0.03em] text-cream lg:text-[min(11.5vw,19vh,calc(130vw/var(--n)))]"
        >
          {lines.map((line, i) => (
            <TitleLine
              key={line}
              text={line}
              open={open}
              delay={150 + i * 130}
              className={i % 2 ? 'ml-[14%] lg:ml-[41vw]' : 'lg:ml-[22.5vw]'}
            >
              {i === 0 && (
                <PhotoStack
                  photos={looks.map((item) => item.image)}
                  active={active}
                  width={240}
                  sizes="(min-width: 1024px) 18vw, 26vw"
                  className="h-[0.6em] w-[1.25em] shrink-0 translate-y-[0.06em] rounded-full bg-espresso-soft ring-2 ring-champagne ring-offset-4 ring-offset-espresso lg:w-[1.6em]"
                  imageClassName="object-[50%_24%]"
                />
              )}
            </TitleLine>
          ))}
        </h2>
      </div>

      {text && (
        <p className="pointer-events-none absolute z-10 hidden max-w-xs text-sm leading-relaxed text-cream/75 lg:bottom-[9%] lg:left-[24vw] lg:block">
          {text}
        </p>
      )}

      <div className="absolute inset-x-5 bottom-20 z-10 flex justify-center gap-4 lg:inset-x-auto lg:bottom-[6%] lg:left-[62vw] lg:w-[20vw] lg:flex-col lg:items-start">
        <Link to={look.to} className="group hidden min-w-0 lg:block">
          <span className="block text-[11px] tracking-[0.24em] text-champagne uppercase">
            {look.category}
          </span>
          <span className="mt-1 flex items-center gap-2 font-serif text-xl text-cream lg:text-2xl">
            <span className="truncate">{look.title}</span>
            <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
        <Button as={Link} to="/collections/all" variant="gold" size="sm" className="shrink-0">
          {t('lookbook.all')}
        </Button>
      </div>
    </section>
  );
}
