import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router';

/**
 * The page scrolls smoothly (index.css), which is right for links within a
 * page (#reviews) but wrong between pages: a new page would glide up from
 * where the old one was, and on a slow phone it could stop halfway. So for
 * one frame on every page change scrolling is instant, while
 * <ScrollRestoration> moves to the top (or back to where the shopper was).
 *
 * Place it just before <ScrollRestoration />: sibling effects run in order,
 * so this runs first.
 */
export function InstantPageScroll() {
  // Only a new page: a jump within the page (#reviews) keeps its smooth glide.
  const { pathname, search } = useLocation();
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.scrollBehavior = 'auto';
    const frame = requestAnimationFrame(() => {
      root.style.scrollBehavior = '';
    });
    return () => {
      cancelAnimationFrame(frame);
      root.style.scrollBehavior = '';
    };
  }, [pathname, search]);
  return null;
}
