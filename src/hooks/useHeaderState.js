import { useEffect, useState } from 'react';

/**
 * How the header should look for where the visitor is on the page:
 *   scrolled: away from the very top; hidden: reading on downwards
 *   (it comes back with the smallest scroll up).
 */
export function useHeaderState() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y < 320) setHidden(false);
      else if (Math.abs(y - last) < 6)
        return; // a trembling finger, or iOS settling
      else setHidden(y > last);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return { scrolled, hidden };
}
