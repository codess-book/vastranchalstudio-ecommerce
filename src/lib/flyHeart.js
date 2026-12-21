import { celebrate, findTarget, reducedMotion, visibleArea } from './iconReaction';

/**
 * "Saved to wishlist" animation: petals burst from the pressed heart, the
 * piece's photo comes up as a gold-stitched heart, beats once, and flies into
 * the wishlist icon (or back into the pressed button when no icon is on screen).
 *
 *   onClick={(e) => { flyHeart({ button: e.currentTarget, image }); wishlist.toggle(product); }}
 *
 * Wishlist icons opt in with data-wish-target. Nothing waits for it: plain DOM
 * + Web Animations on transforms, and it never throws. With reduced motion only
 * the icon reacts.
 */

// Drawn in a 100 x 92 box.
const HEART =
  'M50 90C18 66 3 48 3 28C3 13 14 3 27 3C37 3 46 9 50 18C54 9 63 3 73 3C86 3 97 13 97 28C97 48 82 66 50 90Z';
const SHAPE = { width: 100, height: 92 };
const PETAL = 'M0 -9C6 -5 6 4 0 9C-6 4 -6 -5 0 -9Z';
const PETAL_COLORS = ['#a8344d', '#dcc08e', '#d98a9a', '#c79a5b'];

const RISE_MS = 480;
const BEAT_MS = 340;
const FLIGHT_MS = 560;
const SOFT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const ROSE = { mark: '♥', color: 'var(--color-rose)', markColor: 'var(--color-rose)' };

const middle = (rect) => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
const clamp = (n, low, high) => Math.max(low, Math.min(n, high));

let playing = null; // a second heart pressed quickly replaces the first

function box(parent, style, html = '') {
  const el = document.createElement('div');
  el.innerHTML = html;
  Object.assign(el.style, { position: 'absolute', willChange: 'transform', ...style });
  parent.append(el);
  return el;
}

/** The piece's photo: the pressed card's own, else the big one on the product page. */
function findPhoto(button) {
  const inCard = button.closest('article')?.querySelector('img');
  const photos = inCard ? [inCard] : [...document.querySelectorAll('img[data-fly-source]')];
  return photos
    .map((el) => ({ src: el.currentSrc, rect: el.getBoundingClientRect() }))
    .map((photo) => ({ ...photo, seen: visibleArea(photo.rect) }))
    .filter((photo) => photo.seen > 0)
    .sort((a, b) => b.seen - a.seen)[0];
}

/** Where the heart shows itself: over the part of the photo on screen, else above the button. */
function restingPlace(photo, from, size) {
  const edge = size / 2 + 12;
  const point = photo
    ? {
        x: (Math.max(photo.rect.left, 0) + Math.min(photo.rect.right, window.innerWidth)) / 2,
        y: (Math.max(photo.rect.top, 0) + Math.min(photo.rect.bottom, window.innerHeight)) / 2,
      }
    : { x: from.x, y: from.y - size };
  return {
    x: clamp(point.x, edge, window.innerWidth - edge),
    y: clamp(point.y, edge, window.innerHeight - edge),
  };
}

function burst(root, from) {
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2 + 0.3;
    const far = 34 + (i % 3) * 14;
    const x = Math.cos(angle) * far;
    const y = Math.sin(angle) * far;
    const petal = box(
      root,
      { left: `${from.x - 6}px`, top: `${from.y - 9}px`, width: '12px', height: '18px' },
      `<svg width="12" height="18" viewBox="-6 -9 12 18"><path d="${PETAL}" fill="${PETAL_COLORS[i % 4]}"/></svg>`,
    );
    petal.animate(
      [
        { transform: 'scale(0)', opacity: 1, easing: SOFT },
        {
          transform: `translate(${x}px, ${y}px) rotate(${i * 40}deg)`,
          opacity: 1,
          offset: 0.5,
          easing: 'ease-in',
        },
        {
          transform: `translate(${x * 1.25}px, ${y + 34}px) rotate(${i * 40 + 120}deg) scale(0.6)`,
          opacity: 0,
        },
      ],
      { duration: 900, fill: 'both' },
    );
  }
}

async function play(root, button, image) {
  const from = middle(button.getBoundingClientRect());
  const photo = findPhoto(button);
  const size = photo ? clamp(photo.rect.width * 0.6, 92, 150) : 110;
  const rest = restingPlace(photo, from, size);
  const k = size / SHAPE.width;

  burst(root, from);

  // Sideways and up-down are separate layers: two easings together make the arc.
  const across = box(root, { left: `${rest.x}px`, top: `${rest.y}px` });
  const along = box(across, {});
  const heart = box(
    along,
    {
      left: `${-SHAPE.width / 2}px`,
      top: `${-SHAPE.height / 2}px`,
      width: `${SHAPE.width}px`,
      height: `${SHAPE.height}px`,
    },
    `<svg width="100" height="92" viewBox="0 0 100 92" overflow="visible" style="position:absolute;inset:0">
      <path d="${HEART}" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linejoin="round"/>
      <path d="${HEART}" fill="none" stroke="#c79a5b" stroke-width="1.600" stroke-linejoin="round" transform="translate(50 46) scale(1.075) translate(-50 -46)"/>
    </svg>`,
  );
  const face = box(heart, { inset: '0', clipPath: `path('${HEART}')`, background: '#a8344d' });
  face.style.backgroundImage = `url("${photo?.src || image}")`;
  face.style.backgroundSize = 'cover';
  face.style.backgroundPosition = '50% 18%';
  box(
    heart,
    { inset: '0' },
    `<svg width="100" height="92" viewBox="0 0 100 92"><path d="${HEART}" fill="none" stroke="#f3dfb4" stroke-width="1.500" stroke-dasharray="5 3.500" transform="translate(50 46) scale(0.9) translate(-50 -46)"/></svg>`,
  );

  const move = (el, frames, duration, easing) =>
    el.animate(frames, { duration, easing, fill: 'both' }).finished;

  const dx = from.x - rest.x;
  const dy = from.y - rest.y;
  move(across, [{ transform: `translateX(${dx}px)` }, { transform: 'none' }], RISE_MS, SOFT);
  move(along, [{ transform: `translateY(${dy}px)` }, { transform: 'none' }], RISE_MS, SOFT);
  await move(
    heart,
    [
      { transform: 'scale(0.1) rotate(-24deg)', opacity: 0 },
      { transform: `scale(${k * 0.6}) rotate(-8deg)`, opacity: 1, offset: 0.3 },
      { transform: `scale(${k * 1.08}) rotate(3deg)`, offset: 0.75 },
      { transform: `scale(${k})`, opacity: 1 },
    ],
    RISE_MS,
    'ease-out',
  );
  await move(
    heart,
    [
      { transform: `scale(${k})` },
      { transform: `scale(${k * 1.12})`, offset: 0.35 },
      { transform: `scale(${k * 0.97})`, offset: 0.7 },
      { transform: `scale(${k})` },
    ],
    BEAT_MS,
    'ease-in-out',
  );

  // Looked up only now: the page may have scrolled, and the header with it.
  const target = findTarget('[data-wish-target]')?.el ?? (button.isConnected ? button : null);
  if (!target) {
    await move(heart, [{ opacity: 1 }, { opacity: 0 }], 200, 'ease-out');
    return;
  }
  const to = middle((target.querySelector('svg') ?? target).getBoundingClientRect());
  move(
    across,
    [{ transform: 'none' }, { transform: `translateX(${to.x - rest.x}px)` }],
    FLIGHT_MS,
    'cubic-bezier(0.3, 0, 0.6, 1)',
  );
  move(
    along,
    [{ transform: 'none' }, { transform: `translateY(${to.y - rest.y}px)` }],
    FLIGHT_MS,
    'cubic-bezier(0.6, -0.25, 0.8, 0.7)',
  );
  await move(
    heart,
    [
      { transform: `scale(${k})`, opacity: 1 },
      { transform: `scale(${k * 0.55}) rotate(10deg)`, opacity: 1, offset: 0.6 },
      { transform: 'scale(0.16)', opacity: 0.5 },
    ],
    FLIGHT_MS,
    'ease-in',
  );
  celebrate(target, ROSE);
}

export async function flyHeart({ button, image }) {
  let root;
  try {
    if (reducedMotion()) {
      celebrate(findTarget('[data-wish-target]')?.el ?? button, ROSE);
      return;
    }
    playing?.remove();
    root = document.createElement('div');
    root.setAttribute('aria-hidden', 'true');
    Object.assign(root.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: 90 });
    document.body.append(root);
    playing = root;
    await play(root, button, image);
  } catch {
    // Animation is a nicety: never let it get in the way of saving.
  } finally {
    root?.remove();
  }
}
