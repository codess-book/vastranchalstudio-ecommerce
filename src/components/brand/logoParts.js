import feather1 from '@/assets/brand/parts/feather-1.webp';
import feather2 from '@/assets/brand/parts/feather-2.webp';
import vBand from '@/assets/brand/parts/v-band.webp';
import vFoot from '@/assets/brand/parts/v-foot.webp';
import vTop from '@/assets/brand/parts/v-top.webp';
import wing from '@/assets/brand/parts/wing.webp';

/** The mark's artwork size; each part's box is given in the same units. */
export const ART = { w: 475, h: 447 };

/** The pieces the mark breaks into. away: where each flies to (px), and its turn. */
export const PARTS = [
  { src: vTop, box: [0, 76, 196, 112], away: [-150, -110, -38] },
  { src: vBand, box: [84, 178, 152, 129], away: [-170, 20, 55] },
  { src: vFoot, box: [102, 217, 120, 176], away: [-90, 170, -28] },
  { src: wing, box: [224, 0, 251, 447], away: [80, 130, 32] },
  { src: feather1, box: [271, 92, 203, 209], away: [170, -30, 48] },
  { src: feather2, box: [275, 172, 189, 193], away: [110, -170, -44] },
];

/** A part's place inside a box of the mark's proportions. */
export const placeOf = ([x, y, w, h]) => ({
  left: `${(x / ART.w) * 100}%`,
  top: `${(y / ART.h) * 100}%`,
  width: `${(w / ART.w) * 100}%`,
  height: `${(h / ART.h) * 100}%`,
});
