import { m } from 'motion/react';
import { cn } from '@/utils/cn';
import { EASE_OUT } from './easing';

const line = { hidden: {}, shown: { transition: { staggerChildren: 0.07 } } };
const rise = {
  hidden: { y: '125%', rotate: 5 },
  shown: { y: '0%', rotate: 0, transition: { duration: 0.95, ease: EASE_OUT } },
};
const sew = {
  hidden: { x: '-101%' },
  shown: { x: '0%', transition: { duration: 0.9, delay: 0.5, ease: EASE_OUT } },
};

/**
 * "In *slow silk*." -> In, slow, silk, "." with, for each word:
 *   em: it was marked; more: the mark goes on; space: a space follows it.
 */
function toWords(text) {
  const parts = String(text ?? '').split(/(\*[^*]+\*)/);
  return parts.flatMap((part, p) => {
    const em = part.length > 2 && part.startsWith('*') && part.endsWith('*');
    const words = (em ? part.slice(1, -1) : part).split(/\s+/).filter(Boolean);
    const spaceAfter = em ? /^\s/.test(parts[p + 1] ?? '') : /\s$/.test(part);
    return words.map((word, i) => {
      const last = i === words.length - 1;
      return { word, em, more: em && !last, space: !last || spaceAfter };
    });
  });
}

/**
 * A big section title. Its words rise into place when scrolled to, then a
 * gold running stitch is sewn under the *marked* ones. Words are never cut
 * into letters, so Hindi stays whole.
 *   text: one line, or an array of lines. tone="dark" on dark backgrounds.
 */
export function Headline({ text, id, tone = 'light', className }) {
  const dark = tone === 'dark';
  return (
    <m.h2
      id={id}
      variants={line}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: '0px 0px -90px 0px' }}
      className={cn(
        'text-[2rem] font-normal tracking-[-0.015em] sm:text-4xl lg:text-5xl',
        dark ? 'text-cream' : 'text-ink',
        className,
        'leading-[1.1]', // last: a font size in className would drop it
      )}
    >
      {[text].flat().map((row, r) => (
        <span key={r} className="block">
          {toWords(row).map(({ word, em, more, space }, i) => (
            <span key={i}>
              <span className="relative inline-block align-bottom">
                {/* The padding leaves room for descenders and Hindi's upper marks. */}
                <span className="-mx-[0.1em] -my-[0.25em] block overflow-hidden px-[0.1em] py-[0.25em]">
                  <m.span
                    variants={rise}
                    className={cn(
                      'block origin-bottom-left',
                      em && (dark ? 'text-champagne italic' : 'text-gold-dark italic'),
                    )}
                  >
                    {word}
                  </m.span>
                </span>
                {em && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute bottom-0 left-0 h-0.5 overflow-hidden',
                      more ? '-right-[0.24em]' : 'right-0',
                    )}
                  >
                    <m.span
                      variants={sew}
                      className="block size-full bg-[repeating-linear-gradient(90deg,var(--color-gold)_0_7px,transparent_7px_12px)]"
                    />
                  </span>
                )}
              </span>
              {space && ' '}
            </span>
          ))}{' '}
        </span>
      ))}
    </m.h2>
  );
}
