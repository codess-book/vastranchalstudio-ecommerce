import { m, useTransform } from 'motion/react';
import { cn } from '@/utils/cn';

/** "in *tradition* and *ease*." -> [{ text: 'in' }, { em: 'tradition', text: '' }, ...] */
function toWords(text) {
  return text.split(' ').map((token) => {
    const match = token.match(/^\*(.+)\*(.*)$/);
    return match ? { em: match[1], text: match[2] } : { text: token };
  });
}

/** One word that brightens from faint to full as its slice of scroll passes. */
function Word({ word, range, progress, still, emClassName }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return (
    <>
      <m.span style={still ? undefined : { opacity }} className="inline-block">
        {word.em && <em className={emClassName}>{word.em}</em>}
        {word.text}
      </m.span>{' '}
    </>
  );
}

/** The brand line; its words light up one by one as `progress` goes from 0 to 1. */
export function LitWords({ text, progress, still, emClassName = 'text-gold-dark', className }) {
  const words = toWords(text);
  return (
    <>
      <p className="sr-only">{text.replaceAll('*', '')}</p>
      <p
        aria-hidden="true"
        className={cn(
          'mx-auto font-serif text-[1.65rem] leading-snug sm:text-3xl lg:text-[2.5rem]',
          className,
        )}
      >
        {words.map((word, i) => (
          <Word
            key={i}
            word={word}
            still={still}
            progress={progress}
            range={[i / words.length, (i + 1) / words.length]}
            emClassName={emClassName}
          />
        ))}
      </p>
    </>
  );
}
