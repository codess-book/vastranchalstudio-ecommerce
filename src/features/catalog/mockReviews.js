/**
 * DEMO REVIEWS, generated deterministically per product so the review UI can
 * be built before the reviews API exists. Real reviews come from verified
 * buyers and appear only after admin approval.
 */

const NAMES = [
  'Ananya V.',
  'Priya S.',
  'Megha R.',
  'Sneha K.',
  'Kavya M.',
  'Ritika J.',
  'Pooja T.',
  'Neha G.',
  'Aditi P.',
  'Shreya B.',
  'Isha D.',
  'Divya N.',
  'Simran K.',
  'Nisha A.',
  'Tanvi L.',
  'Riya C.',
  'Swati H.',
  'Komal Y.',
];

const CITIES = [
  'Indore',
  'Bhopal',
  'Pune',
  'Jaipur',
  'Mumbai',
  'Delhi',
  'Ahmedabad',
  'Bengaluru',
  'Lucknow',
  'Hyderabad',
  'Ujjain',
  'Nagpur',
];

const TEXTS = {
  ethnic: [
    [
      5,
      'Absolutely stunning',
      'The colour is even richer in person and the zari work is beautiful. Got so many compliments at my cousin’s wedding.',
    ],
    [
      5,
      'Worth every rupee',
      'Fabric quality is premium and the drape is lovely. Packaging was neat and it arrived a day early.',
    ],
    [
      4,
      'Beautiful, slightly different shade',
      'Lovely piece and very elegant. The shade is a little darker than the photos, but I still love it.',
    ],
    [
      5,
      'Perfect for the festive season',
      'Wore it for Diwali puja and it looked graceful. Easy to drape and comfortable for hours.',
    ],
    [
      4,
      'Good quality',
      'Material feels good and the finishing is neat. Blouse piece is generous. Delivery took 5 days.',
    ],
    [
      3,
      'Nice but delicate',
      'Looks nice, but the fabric needs careful handling. Would recommend dry cleaning only.',
    ],
    [
      5,
      'My mother loved it',
      'Bought it as a gift for my mother and she was so happy. The border is gorgeous.',
    ],
    [
      4,
      'Elegant and light',
      'Not heavy at all, which I liked. The pallu is very pretty. Would buy again.',
    ],
  ],
  kurta: [
    [
      5,
      'So comfortable',
      'The cotton is soft and breathable, perfect for office wear in summer. Fits true to size.',
    ],
    [
      4,
      'Easy to carry all day',
      'The set is very easy to carry all day long for office wear. Pant waistband is comfortable.',
    ],
    [
      5,
      'Lovely print',
      'The block print looks even better in person. Colours did not fade after washing.',
    ],
    [4, 'Good fit', 'Fits well and the fabric is soft. Sleeves are slightly long but fine.'],
    [3, 'Decent', 'Nice design but the fabric is a bit thin. Good for the price.'],
    [
      5,
      'Bought two colours',
      'Loved the first one so much that I ordered another colour. Very elegant for daily wear.',
    ],
  ],
  western: [
    [5, 'Great fit', 'Fits beautifully and the fabric has a nice weight. Looks very premium.'],
    [
      4,
      'Stylish and comfy',
      'Wore it to a brunch and felt great. Runs slightly large, size down if between sizes.',
    ],
    [5, 'Exactly as shown', 'Looks exactly like the photos. Stitching quality is excellent.'],
    [4, 'Nice piece', 'Good quality and modern cut. Wish there were more colours.'],
    [3, 'Okay', 'Fabric is good but the length was a bit long for me. Had to alter it.'],
    [5, 'Love it', 'My new favourite outfit. Comfortable enough to wear all day.'],
  ],
};

const FITS = [
  'True to size',
  'True to size',
  'True to size',
  'Runs slightly large',
  'Runs slightly small',
];

/** Stable pseudo-random generator per product, so data never changes between visits. */
function seeded(seedText) {
  let seed = [...seedText].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) || 1;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

export function generateReviews(product) {
  const random = seeded(product.slug);
  const pool =
    product.group === 'western'
      ? TEXTS.western
      : product.category === 'kurtis'
        ? TEXTS.kurta
        : TEXTS.ethnic;
  const count = 3 + Math.floor(random() * 14);
  const freeSize = product.sizes.length === 1;

  return Array.from({ length: count }, (_, i) => {
    const [rating, title, body] = pool[Math.floor(random() * pool.length)];
    const daysAgo = Math.floor(random() * 160) + i;
    return {
      id: `${product.slug}-r${i}`,
      rating,
      title,
      body,
      author: NAMES[Math.floor(random() * NAMES.length)],
      city: CITIES[Math.floor(random() * CITIES.length)],
      verified: random() > 0.15,
      size: freeSize ? null : product.sizes[Math.floor(random() * product.sizes.length)],
      fit: freeSize ? null : FITS[Math.floor(random() * FITS.length)],
      helpful: Math.floor(random() * 24),
      createdAt: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
    };
  });
}

/** { average, count, breakdown: { 5: n, 4: n, ... } } */
export function summarize(reviews) {
  const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach((review) => {
    breakdown[review.rating] += 1;
  });
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return {
    average: reviews.length ? Math.round((total / reviews.length) * 10) / 10 : 0,
    count: reviews.length,
    breakdown,
  };
}
