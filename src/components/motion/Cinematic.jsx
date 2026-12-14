import { m, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { Emphasis } from '@/components/ui/Emphasis';
import { cn } from '@/utils/cn';
import { EASE_OUT } from './easing';

/*
 * The home page's "film" moves: words rising out of a mask, photos uncovered
 * like a curtain, gold lines drawing themselves. Each plays once, either when
 * scrolled into view or when `play` turns true (the hero waits for the intro).
 * With reduced motion everything is simply shown.
 */

/** Plays on scroll by default; with `play` given, plays when it turns true. */
const trigger = (play, amount = 0.35) =>
  play === undefined
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount } }
    : { initial: 'hidden', animate: play ? 'show' : 'hidden' };

/** Joined scripts (Hindi) must not be cut into letters; Latin words may be. */
const LATIN = /^[\p{Script=Latin}\p{P}\p{N}]+$/u;

/** "Find your *silhouette*" -> [{ word: 'Find' }, …, { word: 'silhouette', em: true }] */
function toWords(text) {
  const words = [];
  for (const part of String(text ?? '').split(/(\*[^*]+\*)/)) {
    const em = part.length > 2 && part.startsWith('*') && part.endsWith('*');
    const body = em ? part.slice(1, -1) : part;
    body
      .split(/\s+/)
      .filter(Boolean)
      .forEach((word, i) => {
        // Text straight after a gold word ("*intention*, worn") keeps its comma attached.
        const glued = i === 0 && !em && words.length > 0 && !/^\s/.test(body);
        if (glued) words[words.length - 1].tail = word;
        else words.push({ word, em });
      });
  }
  return words;
}

const rise = {
  hidden: { y: '115%', rotate: 4 },
  show: { y: '0%', rotate: 0, transition: { duration: 1, ease: EASE_OUT } },
};

/**
 * Text whose words (or letters, with `letters`) rise one after another from
 * behind an invisible line. Understands the admin's *gold italic* markup.
 */
export function SplitText({
  text,
  as = 'span',
  className,
  emClassName = 'text-gold-dark',
  delay = 0,
  stagger = 0.07,
  letters = false,
  play,
}) {
  const still = useReducedMotion();
  const Tag = as;
  if (still) {
    return (
      <Tag className={className}>
        <Emphasis text={text} className={emClassName} />
      </Tag>
    );
  }

  const MotionTag = m[as];
  const words = toWords(text);
  return (
    <MotionTag
      className={className}
      {...trigger(play)}
      variants={{
        show: {
          transition: { staggerChildren: letters ? stagger / 2.5 : stagger, delayChildren: delay },
        },
      }}
    >
      <span className="sr-only">{String(text ?? '').replaceAll('*', '')}</span>
      <span aria-hidden="true">
        {words.map(({ word, em, tail }, i) => {
          const Word = em ? 'em' : 'span';
          const pieces = letters && LATIN.test(word) ? [...word] : [word];
          return (
            <span key={i}>
              <span className="-mb-[0.14em] inline-block overflow-hidden pr-[0.04em] pb-[0.14em] align-bottom">
                <Word className={cn('inline-block', em && emClassName)}>
                  {pieces.map((piece, j) => (
                    <m.span key={j} variants={rise} className="inline-block origin-bottom-left">
                      {piece}
                    </m.span>
                  ))}
                </Word>
                {tail && (
                  <m.span variants={rise} className="inline-block origin-bottom-left">
                    {tail}
                  </m.span>
                )}
              </span>{' '}
            </span>
          );
        })}
      </span>
    </MotionTag>
  );
}

/** Where the curtain comes from: the frame slides in, the photo slides the other way. */
const CURTAIN_FROM = {
  bottom: { frame: { y: '100%' }, photo: { y: '-100%' } },
  top: { frame: { y: '-100%' }, photo: { y: '100%' } },
  left: { frame: { x: '-100%' }, photo: { x: '100%' } },
  right: { frame: { x: '100%' }, photo: { x: '-100%' } },
};
const CURTAIN_EASE = [0.77, 0, 0.18, 1];

/**
 * Uncovers its content like a curtain being drawn, while the photo inside
 * settles from a slight zoom. `className` sizes the frame (keep any rounding
 * on a parent so the final shape is unchanged).
 *
 * Only transforms move (the frame one way, the photo the other), so the
 * browser hands the whole thing to the graphics chip: smooth on cheap phones.
 * The frame clips only while the curtain moves (focus rings, shadows and
 * hover zoom are free afterwards).
 */
export function CurtainReveal({
  from = 'bottom',
  delay = 0,
  duration = 1.3,
  zoom = 1.25,
  play,
  className,
  innerClassName,
  children,
}) {
  const still = useReducedMotion();
  const [done, setDone] = useState(false);
  if (still) return <div className={className}>{children}</div>;
  const { frame, photo } = CURTAIN_FROM[from];
  const slide = { duration, delay, ease: CURTAIN_EASE };
  return (
    <m.div className={cn(className, !done && 'overflow-hidden')} {...trigger(play, 0.2)}>
      <m.div
        className="size-full"
        style={done ? undefined : { willChange: 'transform' }}
        onAnimationComplete={(name) => name === 'show' && setDone(true)}
        variants={{ hidden: frame, show: { x: 0, y: 0, transition: slide } }}
      >
        <m.div
          className={cn('size-full', innerClassName)}
          variants={{
            hidden: { ...photo, scale: zoom },
            show: {
              x: 0,
              y: 0,
              scale: 1,
              transition: {
                default: slide,
                scale: { duration: duration + 0.5, delay, ease: EASE_OUT },
              },
            },
          }}
        >
          {children}
        </m.div>
      </m.div>
    </m.div>
  );
}

/** A thin gold rule that draws itself from one end. */
export function DrawLine({ className, delay = 0, origin = 'left', play }) {
  return (
    <m.span
      aria-hidden="true"
      className={cn('block h-px bg-gold', className)}
      style={{ originX: origin === 'left' ? 0 : origin === 'right' ? 1 : 0.5 }}
      {...trigger(play)}
      variants={{
        hidden: { scaleX: 0 },
        show: { scaleX: 1, transition: { duration: 1.1, delay, ease: EASE_OUT } },
      }}
    />
  );
}

/** Fades and lifts in (for buttons, small print) as part of a sequence. */
export function FadeUp({ as = 'div', delay = 0, y = 18, play, className, children }) {
  const MotionTag = m[as];
  return (
    <MotionTag
      className={className}
      {...trigger(play)}
      variants={{
        hidden: { opacity: 0, y },
        show: { opacity: 1, y: 0, transition: { duration: 0.9, delay, ease: EASE_OUT } },
      }}
    >
      {children}
    </MotionTag>
  );
}
