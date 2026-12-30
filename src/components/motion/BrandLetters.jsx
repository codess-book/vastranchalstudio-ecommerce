import { cn } from '@/utils/cn';

const LETTERS = [...'VASTRANCHAL'];

/**
 * The shop's name in tall capitals, its letters rising one by one once `show`
 * is true. Plain CSS transitions: the browser runs them on its own, so they
 * finish even while the page is still busy loading.
 *   delay: seconds before the first letter.
 *   letterClassName: extra classes for each letter (a gilded fill, say).
 */
export function BrandLetters({ show, delay = 0, className, letterClassName }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex w-max overflow-hidden px-[0.05em] pt-[0.06em] font-serif leading-[0.76] font-medium',
        className,
      )}
    >
      {LETTERS.map((letter, i) => (
        <span
          key={i}
          style={{ transitionDelay: `${delay + i * 0.05}s` }}
          className={cn(
            'block transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
            letterClassName,
            !show && 'translate-y-[110%]',
          )}
        >
          {letter}
        </span>
      ))}
    </span>
  );
}
