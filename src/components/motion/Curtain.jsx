import { m } from 'motion/react';
import { cn } from '@/utils/cn';
import { EASE_OUT } from './easing';

const cloth = {
  hidden: { y: '101%' },
  shown: (delay) => ({ y: '0%', transition: { duration: 1.15, delay, ease: EASE_OUT } }),
};
// The photo moves against the curtain, so it seems to stand still behind it.
const photo = {
  hidden: { y: '-85%', scale: 1.2 },
  shown: (delay) => ({ y: '0%', scale: 1, transition: { duration: 1.15, delay, ease: EASE_OUT } }),
};

/** A frame whose photo is unveiled from the floor up, once, when scrolled to. */
export function Curtain({ delay = 0, className, children }) {
  return (
    <m.div
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.25 }}
      className={cn('relative overflow-hidden', className)}
    >
      <m.div variants={cloth} custom={delay} className="absolute inset-0 overflow-hidden">
        <m.div variants={photo} custom={delay} className="absolute inset-0">
          {children}
        </m.div>
      </m.div>
    </m.div>
  );
}
