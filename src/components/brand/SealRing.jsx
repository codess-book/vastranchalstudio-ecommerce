import { useId } from 'react';

const WORDS = 'VASTRANCHAL STUDIO ✦ VASTRANCHAL STUDIO ✦ ';
const RADIUS = 39.5;

/** The shop's name running in a circle, over a stitched ring. Takes its colour from the text. */
export function SealRing({ className }) {
  const id = useId();
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <path id={id} fill="none" d={`M50 ${50 - RADIUS}a${RADIUS} ${RADIUS} 0 1 1 -.01 0`} />
      <text fontSize="8.4" fill="currentColor" className="font-sans font-medium">
        <textPath href={`#${id}`} textLength={2 * Math.PI * RADIUS - 2}>
          {WORDS}
        </textPath>
      </text>
      <circle
        cx="50"
        cy="50"
        r="32"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeDasharray="3 2.03"
      />
    </svg>
  );
}
