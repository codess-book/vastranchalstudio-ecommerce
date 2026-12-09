import { m } from 'motion/react';
import { EASE_OUT } from './easing';

/**
 * Fades and lifts its children into view once, when scrolled to.
 *   <Reveal delay={0.1}>...</Reveal>
 */
export function Reveal({ as = 'div', delay = 0, y = 28, className, children }) {
  const Component = m[as];
  return (
    <Component
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -80px 0px' }}
      transition={{ duration: 0.8, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </Component>
  );
}
