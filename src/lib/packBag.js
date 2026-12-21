import logo from '@/assets/brand/logo-full-light.webp';
import { celebrate, findTarget, reducedMotion, visibleArea } from './iconReaction';

const BAG_ICON = '[data-bag-target]';

/**
 * "Added to bag" animation: a Vastranchal shopping bag slides in from the
 * right, a hand lowers the piece into it, and the bag flies up into the bag
 * icon, which gulps, ripples gold and shows "+1".
 *
 *   await packBag({ image: product.images[0] });
 *   cart.add(...)  // it resolves as the piece drops in; the rest plays on
 *
 * Bag icons opt in with data-bag-target; product photos with data-fly-source
 * (the one on screen is used, as it has already been downloaded).
 * Plain DOM + Web Animations on transforms, so it survives the page
 * re-rendering and never blocks: it always resolves, at once with reduced motion.
 */

// The scene is drawn at this size and scaled down on small screens.
const SCENE = { width: 220, height: 510 };
const BAG = { top: 290, height: 220 };
const HELD_AT = 86; // where the hand first holds the piece, from the scene's top
const DIP = 226; // how far down it goes, into the bag

const SOFT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const DROP_MS = 1280; // the piece is in the bag
const LEAVE_MS = 1750; // the bag sets off for the icon
const FLIGHT_MS = 620;

/** The product photo on screen, in the size the page already has. */
function photoOnScreen() {
  const photos = [...document.querySelectorAll('img[data-fly-source]')]
    .map((el) => ({ el, seen: visibleArea(el.getBoundingClientRect()) }))
    .filter((photo) => photo.seen > 0)
    .sort((a, b) => b.seen - a.seen);
  return photos[0]?.el.currentSrc;
}

/** One absolutely placed layer of the scene. */
function layer(parent, html, style) {
  const el = document.createElement('div');
  el.innerHTML = html;
  Object.assign(el.style, { position: 'absolute', willChange: 'transform', ...style });
  parent.append(el);
  return el;
}

const HANDLE = (color) =>
  `<path d="M66 32V-6C66 -54 154 -54 154 -6V32" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;

// Behind the piece: the far handle, the inside of the bag and tissue paper.
const BAG_BACK = `<svg width="220" height="220" viewBox="0 0 220 220" overflow="visible">
  <g transform="translate(0 -9)">${HANDLE('#8a5f2c')}</g>
  <path d="M10 0L24 -13H196L210 0 209 40H11Z" fill="#120c0a"/>
  <path d="M20 14L42 -20 66 4 92 -26 118 2 146 -22 170 4 194 -14 202 14Z" fill="#f3e8d6"/>
</svg>`;

// In front of it: the bag's face, sewn round with gold.
const BAG_FRONT = `<svg width="220" height="220" viewBox="0 0 220 220" overflow="visible">
  <defs><linearGradient id="pack-bag" x1="0" x2="1"><stop offset="0" stop-color="#3a2a24"/><stop offset=".18" stop-color="#2b201c"/><stop offset="1" stop-color="#1c1512"/></linearGradient></defs>
  <path d="M10 0H210L204 214Q204 220 198 220H22Q16 220 16 214Z" fill="url(#pack-bag)"/>
  <path d="M20 10H200L195 210H25Z" fill="none" stroke="#dcc08e" stroke-width="1.4" stroke-dasharray="7 5"/>
  ${HANDLE('#c79a5b')}
  <circle cx="66" cy="32" r="4.5" fill="#dcc08e"/><circle cx="154" cy="32" r="4.5" fill="#dcc08e"/>
  <image href="${logo}" x="40" y="74" width="140" height="78"/>
</svg>`;

// A silk sleeve with a zari border, bangles, and fingers that pinch at (60, 215).
// The sleeve is long, so its end always stays above the screen.
const HAND = `<svg width="120" height="260" viewBox="0 0 120 260" overflow="visible">
  <path d="M26 -900H94L84 50H36Z" fill="#8e2f46"/>
  <path d="M35.500 28H84.500L83 58Q60 66 37 58Z" fill="#c79a5b"/>
  <path d="M36 35Q60 42 84 35M36.500 50Q60 58 83.500 50" fill="none" stroke="#f3dfb4" stroke-width="1.500" stroke-dasharray="4 3"/>
  <g fill="#c58a63" stroke="#c58a63">
    <path stroke="none" d="M42 60Q60 66 78 60C78 96 73 116 71 136H49C47 116 42 96 42 60Z"/>
    <path stroke="none" d="M49 130C39 144 36 162 40 184H80C84 162 81 144 71 130Z"/>
    <g fill="none" stroke-width="10.500" stroke-linecap="round" stroke-linejoin="round">
      <path d="M45 180Q46 198 53 210"/><path d="M76 178Q76 196 68 210"/><path d="M56 182V214"/><path d="M66 182Q66 200 63 214"/>
      <path stroke="#b87a54" d="M42 160Q30 180 40 194T54 208"/>
    </g>
  </g>
  <path d="M51 178V200M61.500 180V204M71.500 178V199" stroke="#a56a47" stroke-width="1.300" stroke-linecap="round" fill="none"/>
  <g fill="#a8344d"><ellipse cx="56.500" cy="216" rx="3" ry="4"/><ellipse cx="63" cy="216" rx="3" ry="4"/><ellipse cx="68.500" cy="211" rx="2.600" ry="3.600"/></g>
  <g fill="none" stroke-width="3.600"><path d="M45 100Q60 107 75 100" stroke="#dcc08e"/><path d="M45.500 106Q60 113 74.500 106" stroke="#a8344d"/><path d="M46 112Q60 119 74 112" stroke="#dcc08e"/><path d="M46.500 118Q60 125 73.500 118" stroke="#c79a5b"/></g>
</svg>`;

// The piece, gathered where the fingers hold it (132 x 160).
const CLOTH =
  'M66 0C76 7 82 16 92 32C110 56 124 98 131 150Q116 160 99 151T66 152T33 151T1 150C8 98 22 56 40 32C50 16 56 7 66 0Z';

let playing = null; // a second piece added quickly replaces the first scene

function buildScene(image) {
  const phone = window.innerWidth < 640;
  const scale = phone ? 0.72 : Math.min(1, (window.innerHeight - 60) / SCENE.height);
  const root = document.createElement('div');
  root.setAttribute('aria-hidden', 'true');
  Object.assign(root.style, {
    position: 'fixed',
    right: phone ? '14px' : 'max(5vw, 40px)',
    bottom: phone ? '104px' : `${Math.max(30, (window.innerHeight - SCENE.height * scale) / 3)}px`,
    width: `${SCENE.width}px`,
    height: `${SCENE.height}px`,
    transformOrigin: '100% 100%',
    transform: `scale(${scale})`,
    pointerEvents: 'none',
    zIndex: '100',
  });
  // Its own layer, so it can fly while root keeps the scale. Origin: the bag's middle.
  const stage = layer(root, '', {
    inset: '0',
    transformOrigin: `50% ${BAG.top + BAG.height / 2}px`,
  });
  const at = { left: '0', top: `${BAG.top}px` };
  const shadow = layer(stage, '', {
    left: '-10px',
    top: `${BAG.top + BAG.height - 16}px`,
    width: '240px',
    height: '34px',
    background: 'radial-gradient(closest-side, rgb(35 28 32 / 0.35), transparent)',
  });
  const back = layer(stage, BAG_BACK, at);
  const arm = layer(stage, '', { left: '44px', top: `${HELD_AT}px`, width: '132px' });
  const cloth = layer(arm, '', {
    left: '0',
    top: '-8px',
    width: '132px',
    height: '160px',
    clipPath: `path('${CLOTH}')`,
    transformOrigin: '50% 0',
    background: `linear-gradient(90deg, rgb(20 10 5 / 0.35), transparent 14%, rgb(255 255 255 / 0.16) 24%, transparent 34%, rgb(20 10 5 / 0.22) 45%, transparent 56%, rgb(255 255 255 / 0.14) 66%, rgb(20 10 5 / 0.2) 78%, transparent 88%, rgb(20 10 5 / 0.35)), url("${image}") 50% 62% / 250% auto, #a8344d`,
  });
  const hand = layer(arm, HAND, { left: '6px', top: '-215px' });
  const front = layer(stage, BAG_FRONT, at);
  document.body.append(root);
  return { root, stage, shadow, back, arm, cloth, hand, front, scale };
}

/** Slides in, packs, and leaves for the bag icon. Resolves once the piece is in. */
async function play(scene) {
  const { root, stage, shadow, back, arm, cloth, hand, front, scale } = scene;
  const move = (el, frames, options) => el.animate(frames, { fill: 'both', ...options });

  move(
    stage,
    [
      { transform: `translateX(${360 / scale}px) rotate(9deg)` },
      { transform: 'translateX(-10px) rotate(-2.500deg)', offset: 0.7 },
      { transform: 'none' },
    ],
    { duration: 620, easing: SOFT },
  );
  // The hand comes down with the piece, waits a breath, and dips into the bag.
  move(
    arm,
    [
      { transform: 'translateY(-640px)', easing: SOFT },
      { transform: 'none', offset: 0.55, easing: 'linear' },
      { transform: 'translateY(-8px)', offset: 0.64, easing: 'cubic-bezier(0.5, 0, 0.4, 1)' },
      { transform: `translateY(${DIP}px)` },
    ],
    { duration: DROP_MS - 180, delay: 180 },
  );
  move(
    cloth,
    [
      { transform: 'rotate(7deg)' },
      { transform: 'rotate(-5deg)', offset: 0.55 },
      { transform: 'rotate(3deg)', offset: 0.75 },
      { transform: 'rotate(0) scaleX(0.94)' },
    ],
    { duration: DROP_MS - 180, delay: 180, easing: 'ease-in-out' },
  );
  await wait(DROP_MS);

  // Rest of the show, not waited for.
  (async () => {
    cloth.style.visibility = 'hidden';
    move(arm, [{ transform: `translateY(${DIP}px)` }, { transform: 'translateY(-760px)' }], {
      duration: 620,
      easing: 'cubic-bezier(0.5, 0, 0.6, 1)',
    });
    for (const el of [back, front]) {
      el.style.transformOrigin = '50% 100%';
      move(
        el,
        [
          { transform: 'none' },
          { transform: 'scale(1.05, 0.94)', offset: 0.3 },
          { transform: 'scale(0.97, 1.04)', offset: 0.62 },
          { transform: 'none' },
        ],
        { duration: 440, easing: 'ease-out' },
      );
    }
    await wait(LEAVE_MS - DROP_MS);
    hand.style.visibility = 'hidden';

    const bag = findTarget(BAG_ICON);
    if (bag) {
      const from = front.getBoundingClientRect();
      const x = (bag.rect.left + bag.rect.width / 2 - (from.left + from.width / 2)) / scale;
      const y = (bag.rect.top + bag.rect.height / 2 - (from.top + from.height / 2)) / scale;
      move(shadow, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 });
      // Up fast and across late: a tossed arc from two easings on one path.
      await move(
        stage,
        [
          { transform: 'none', opacity: 1 },
          {
            transform: `translate(${x * 0.2 - 18}px, ${y * 0.5}px) scale(0.55) rotate(-8deg)`,
            opacity: 1,
            offset: 0.5,
          },
          {
            transform: `translate(${x}px, ${y}px) scale(${22 / (SCENE.width * scale)}) rotate(6deg)`,
            opacity: 0.4,
          },
        ],
        { duration: FLIGHT_MS, easing: 'ease-in' },
      ).finished;
      celebrate(bag.el);
    } else {
      await move(stage, [{ opacity: 1 }, { opacity: 0 }], { duration: 250 }).finished;
    }
  })()
    .catch(() => {})
    .finally(() => root.remove());
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function packBag({ image }) {
  try {
    if (reducedMotion()) {
      const bag = findTarget(BAG_ICON);
      if (bag) celebrate(bag.el);
      return;
    }
    playing?.remove();
    const scene = buildScene(photoOnScreen() ?? image);
    playing = scene.root;
    await play(scene);
  } catch {
    // Animation is a nicety: never let it get in the way of adding to bag.
  }
}
