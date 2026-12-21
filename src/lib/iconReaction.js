/** Shared by the "added to bag" and "saved to wishlist" animations. */

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** How much of a box is on screen, in square pixels. */
export function visibleArea(rect) {
  const w = Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0);
  const h = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
  return w > 0 && h > 0 ? w * h : 0;
}

/** The icon the shopper can see right now (header, or the phone tab bar). */
export function findTarget(selector) {
  const found = [...document.querySelectorAll(selector)]
    .map((el) => ({ el, rect: el.getBoundingClientRect() }))
    .filter(({ rect }) => visibleArea(rect) > 0);
  // Prefer the one nearest the top (the header), like the eye expects.
  found.sort((a, b) => a.rect.top - b.rect.top);
  return found[0] ?? null;
}

/** The icon reacts: a gulp, a ripple and a small mark floating off it. */
export function celebrate(
  el,
  { mark = '+1', color = 'var(--color-gold)', markColor = 'var(--color-gold-dark)' } = {},
) {
  const rect = el.getBoundingClientRect();
  const icon = el.querySelector('svg') ?? el;
  icon.animate(
    [
      { transform: 'scale(1) rotate(0)' },
      { transform: 'scale(1.32) rotate(-10deg)', offset: 0.3 },
      { transform: 'scale(0.9) rotate(6deg)', offset: 0.6 },
      { transform: 'scale(1.06) rotate(0)', offset: 0.8 },
      { transform: 'scale(1) rotate(0)' },
    ],
    { duration: 560, easing: 'ease-out' },
  );

  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const float = (style, text, frames, options) => {
    const span = document.createElement('span');
    span.setAttribute('aria-hidden', 'true');
    span.textContent = text;
    Object.assign(span.style, { position: 'fixed', pointerEvents: 'none', zIndex: '90', ...style });
    document.body.append(span);
    span
      .animate(frames, options)
      .finished.catch(() => {})
      .finally(() => span.remove());
  };

  float(
    {
      left: `${cx - 22}px`,
      top: `${cy - 22}px`,
      width: '44px',
      height: '44px',
      borderRadius: '9999px',
      border: `2px solid ${color}`,
    },
    '',
    [
      { transform: 'scale(0.5)', opacity: 0.9 },
      { transform: 'scale(1.9)', opacity: 0 },
    ],
    { duration: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  );
  float(
    {
      left: `${cx + 6}px`,
      top: `${cy - 26}px`,
      font: '600 12px/1 var(--font-sans)',
      color: markColor,
    },
    mark,
    [
      { transform: 'translateY(6px)', opacity: 0 },
      { transform: 'translateY(0)', opacity: 1, offset: 0.25 },
      { transform: 'translateY(-18px)', opacity: 0 },
    ],
    { duration: 900, easing: 'ease-out' },
  );
}
