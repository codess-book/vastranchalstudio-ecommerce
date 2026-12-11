/**
 * "Added to bag" animation: the product photo lifts off, flies in an arc
 * into the bag icon and drops in; the bag gulps, a gold ring ripples out
 * and a "+1" floats up.
 *
 *   await flyToBag({ image: product.images[0], from: event.currentTarget });
 *   cart.add(...)  // after it lands, so the count ticks up as it drops in
 *
 * Bag icons opt in with data-bag-target; product photos with
 * data-fly-source (the most visible one is used as the starting point).
 * Plain DOM + Web Animations, so it survives the page re-rendering and
 * never blocks: it always resolves, and quickly with reduced motion.
 */
const FLIGHT_MS = 820;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function visibleArea(rect) {
  const w = Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0);
  const h = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
  return w > 0 && h > 0 ? w * h : 0;
}

/** The bag icon the shopper can see right now (header, or the phone tab bar). */
function findBag() {
  const bags = [...document.querySelectorAll('[data-bag-target]')]
    .map((el) => ({ el, rect: el.getBoundingClientRect() }))
    .filter(({ rect }) => visibleArea(rect) > 0);
  // Prefer the one nearest the top (the header), like the eye expects.
  bags.sort((a, b) => a.rect.top - b.rect.top);
  return bags[0] ?? null;
}

function findSource(fallback) {
  const photos = [...document.querySelectorAll('img[data-fly-source]')]
    .map((el) => ({ el, rect: el.getBoundingClientRect() }))
    .map((p) => ({ ...p, seen: visibleArea(p.rect) }))
    .filter((p) => p.seen > 0.3 * p.rect.width * p.rect.height)
    .sort((a, b) => b.seen - a.seen);
  if (photos[0]) return photos[0].rect;
  return fallback?.getBoundingClientRect() ?? null;
}

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** The bag reacts: a gulp, a gold ripple and a "+1". */
function celebrate(bag) {
  const { el, rect } = bag;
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

  const ring = document.createElement('span');
  Object.assign(ring.style, {
    position: 'fixed',
    left: `${cx - 22}px`,
    top: `${cy - 22}px`,
    width: '44px',
    height: '44px',
    borderRadius: '9999px',
    border: '2px solid var(--color-gold)',
    pointerEvents: 'none',
    zIndex: '90',
  });
  document.body.append(ring);
  ring
    .animate(
      [
        { transform: 'scale(0.5)', opacity: 0.9 },
        { transform: 'scale(1.9)', opacity: 0 },
      ],
      { duration: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
    .finished.finally(() => ring.remove());

  const plus = document.createElement('span');
  plus.textContent = '+1';
  Object.assign(plus.style, {
    position: 'fixed',
    left: `${cx + 6}px`,
    top: `${cy - 26}px`,
    font: '600 12px/1 var(--font-sans)',
    color: 'var(--color-gold-dark)',
    pointerEvents: 'none',
    zIndex: '90',
  });
  document.body.append(plus);
  plus
    .animate(
      [
        { transform: 'translateY(6px)', opacity: 0 },
        { transform: 'translateY(0)', opacity: 1, offset: 0.25 },
        { transform: 'translateY(-18px)', opacity: 0 },
      ],
      { duration: 900, easing: 'ease-out' },
    )
    .finished.finally(() => plus.remove());
}

export async function flyToBag({ image, from }) {
  try {
    const bag = findBag();
    if (!bag) return;
    if (reducedMotion() || !image) {
      celebrate(bag);
      return;
    }
    const start = findSource(from);
    if (!start) {
      celebrate(bag);
      return;
    }

    // A 3:4 card the size of the photo (capped), centred on it.
    const width = Math.min(start.width, 200);
    const height = width * (4 / 3);
    const x0 = start.left + start.width / 2 - width / 2;
    const y0 = start.top + Math.min(start.height, height * 1.4) / 2 - height / 2;
    const x1 = bag.rect.left + bag.rect.width / 2 - width / 2;
    const y1 = bag.rect.top + bag.rect.height / 2 - height / 2;
    // Arc control point: up and over, like a toss.
    const cx = (x0 + x1) / 2 - 40;
    // Stay on screen: never arc much higher than the bag itself.
    const lift = Math.max(80, Math.abs(x1 - x0) * 0.2);
    const cy = Math.max(Math.min(y0, y1) - lift, y1 - 60);
    const endScale = Math.max(0.1, 22 / width);

    const card = document.createElement('div');
    Object.assign(card.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      width: `${width}px`,
      height: `${height}px`,
      backgroundImage: `url("${image}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center top',
      borderRadius: '6px',
      boxShadow: '0 18px 40px rgb(35 28 32 / 0.28), 0 0 0 2px rgb(255 255 255 / 0.9)',
      pointerEvents: 'none',
      zIndex: '100',
      willChange: 'transform, opacity',
    });
    document.body.append(card);

    // Lift off (a short pop), then follow the curve, shrinking as it drops in.
    const frames = [{ transform: `translate(${x0}px, ${y0}px) scale(1)`, opacity: 1 }];
    frames.push({
      transform: `translate(${x0}px, ${y0 - 10}px) scale(1.06) rotate(-2deg)`,
      opacity: 1,
      offset: 0.12,
    });
    const steps = 14;
    for (let i = 1; i <= steps; i += 1) {
      const t = easeInOut(i / steps);
      const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const y = (1 - t) ** 2 * (y0 - 10) + 2 * (1 - t) * t * cy + t * t * y1;
      const scale = 1.06 + (endScale - 1.06) * t;
      frames.push({
        transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${-2 + 14 * t}deg)`,
        opacity: i === steps ? 0.35 : 1,
        borderRadius: `${6 + 40 * t}px`,
        offset: 0.12 + 0.88 * (i / steps),
      });
    }
    await card.animate(frames, { duration: FLIGHT_MS, easing: 'linear', fill: 'forwards' })
      .finished;
    card.remove();
    celebrate({ el: bag.el, rect: bag.el.getBoundingClientRect() });
  } catch {
    // Animation is a nicety: never let it get in the way of adding to bag.
  }
}
