/**
 * Garment size charts, in inches (cm is calculated). In the catalog step the
 * admin manages these per category; products only reference a chart key.
 */

const table = (title, columns, rows) => ({ title, columns, rows });

const TOPWEAR = table(
  'Topwear',
  ['Bust', 'Shoulder', 'Waist', 'Hip', 'Sleeve Length'],
  [
    ['XS', 36, 14, 33, 40, 17],
    ['S', 38, 14.5, 35, 42, 17],
    ['M', 40, 15, 37, 44, 17.5],
    ['L', 42, 15.5, 39, 46, 17.5],
    ['XL', 44, 16, 41, 48, 18],
    ['XXL', 46, 16.5, 43, 50, 18],
  ],
);

const COMFORT_PANT = table(
  'Pant',
  ['All-round Waist', 'Hip', 'Inseam', 'Length'],
  [
    ['XS', 28, 38, 27.5, 39],
    ['S', 30, 40, 27, 39],
    ['M', 32, 42, 26.5, 39],
    ['L', 34, 44, 26.5, 39],
    ['XL', 36, 46, 26, 39],
    ['XXL', 38, 48, 26, 39],
  ],
);

const DRESS = table(
  'Dress',
  ['Bust', 'Shoulder', 'Waist', 'Hip', 'Length'],
  [
    ['XS', 34, 13.5, 28, 37, 48],
    ['S', 36, 14, 30, 39, 48],
    ['M', 38, 14.5, 32, 41, 49],
    ['L', 40, 15, 34, 43, 49],
    ['XL', 42, 15.5, 36, 45, 50],
    ['XXL', 44, 16, 38, 47, 50],
  ],
);

const LEHENGA = table(
  'Lehenga & Blouse',
  ['Blouse Bust (max)', 'Lehenga Waist (max)', 'Hip', 'Lehenga Length'],
  [
    ['S', 36, 30, 40, 42],
    ['M', 38, 32, 42, 42],
    ['L', 40, 34, 44, 43],
    ['XL', 42, 36, 46, 43],
  ],
);

const TROUSER = table(
  'Trousers',
  ['Waist', 'Hip', 'Rise', 'Inseam', 'Length'],
  [
    ['26', 26, 36, 11.5, 29, 40],
    ['28', 28, 38, 12, 29, 40],
    ['30', 30, 40, 12, 29.5, 41],
    ['32', 32, 42, 12.5, 29.5, 41],
    ['34', 34, 44, 13, 30, 41],
  ],
);

export const SIZE_CHARTS = {
  saree: {
    note: 'Sarees are free size: 5.5 m of fabric plus a 0.8 m unstitched blouse piece, so the blouse can be tailored to your exact measurements.',
    tables: [],
  },
  'kurta-set': { tables: [TOPWEAR, COMFORT_PANT] },
  kurta: { tables: [TOPWEAR] },
  'co-ord': { tables: [TOPWEAR, COMFORT_PANT] },
  top: { tables: [TOPWEAR] },
  dress: { tables: [DRESS] },
  lehenga: {
    note: 'The blouse is semi-stitched with extra margin, so it can be altered up to the size shown.',
    tables: [LEHENGA],
  },
  bottom: { tables: [TROUSER] },
};

export const HOW_TO_MEASURE = [
  { label: 'Bust', text: 'Around the fullest part of your bust, keeping the tape level.' },
  { label: 'Shoulder', text: 'From one shoulder tip to the other, across the back.' },
  { label: 'Waist', text: 'Around your natural waist, the narrowest part of your torso.' },
  { label: 'Hip', text: 'Around the fullest part of your hips, feet together.' },
];

export const toCm = (inches) => Math.round(inches * 2.54);
