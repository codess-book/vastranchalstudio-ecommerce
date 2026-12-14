/**
 * Photos from the admin are stored full size on Cloudinary. Each place on the
 * site asks for a copy only as wide as it is shown (plus 2x for sharp
 * phone screens), in the best format the browser takes (AVIF/WebP) and
 * compressed without visible loss.
 *
 * Widths are snapped to a short fixed list: every distinct size is a new
 * copy Cloudinary makes once and counts against the free plan, so we keep
 * the number of copies small.
 */

const STEPS = [240, 360, 480, 640, 800, 960, 1280, 1600, 2000];
const UPLOAD = '/image/upload/';

const isCloudinary = (url) =>
  typeof url === 'string' && url.includes('res.cloudinary.com') && url.includes(UPLOAD);

const step = (width) => STEPS.find((s) => s >= width) ?? STEPS.at(-1);

/**
 * The URL of a copy `width` pixels wide. quality 'best' for the product
 * page's main photos and zoom, where fabric detail matters.
 * Other URLs (local files) are returned unchanged.
 */
export function sized(url, width, { quality = 'auto' } = {}) {
  if (!isCloudinary(url)) return url;
  const q = quality === 'best' ? 'q_auto:best' : 'q_auto';
  return url.replace(UPLOAD, `${UPLOAD}f_auto,${q},c_limit,w_${step(width)}/`);
}

/**
 * src + srcSet + sizes for an <img>. `width` is the widest it is shown in
 * CSS pixels on a large screen; `sizes` tells the browser how wide it shows
 * on each screen, so phones download the small copy.
 *
 *   <img {...responsive(url, { width: 400, sizes: '(min-width: 1024px) 25vw, 50vw' })} />
 */
export function responsive(url, { width, sizes, quality } = {}) {
  if (!isCloudinary(url)) return { src: url };
  const widths = [...new Set([width / 2, width, width * 2].map((w) => step(Math.round(w))))];
  return {
    src: sized(url, width, { quality }),
    srcSet: widths.map((w) => `${sized(url, w, { quality })} ${w}w`).join(', '),
    sizes: sizes ?? `${width}px`,
  };
}

/**
 * A tiny, already-blurred copy (a couple of KB) for soft backdrops. Blurring
 * in the browser with CSS costs a lot on phones; Cloudinary does it once.
 * Returns null for photos not on Cloudinary (the caller blurs with CSS then).
 */
export function blurred(url) {
  if (!isCloudinary(url)) return null;
  return url.replace(UPLOAD, `${UPLOAD}f_auto,q_auto:low,c_limit,w_64,e_blur:600/`);
}
