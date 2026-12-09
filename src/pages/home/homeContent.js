/**
 * Home page content. DEMO DATA with placeholder stock photography
 * (see src/assets/demo/CREDITS.md). In the catalog step, banners and
 * categories come from the admin panel and products from the API,
 * keeping these same shapes.
 */
import catCoOrds from '@/assets/demo/cat-co-ords.webp';
import catDresses from '@/assets/demo/cat-dresses.webp';
import catKurtaSets from '@/assets/demo/cat-kurta-sets.webp';
import catLehengas from '@/assets/demo/cat-lehengas.webp';
import catSarees from '@/assets/demo/cat-sarees.webp';
import catWestern from '@/assets/demo/cat-western.webp';
import editEthnic from '@/assets/demo/edit-ethnic.webp';
import editWestern from '@/assets/demo/edit-western.webp';
import heroLehenga from '@/assets/demo/hero-lehenga.webp';
import heroSaree from '@/assets/demo/hero-saree.webp';
import heroWestern from '@/assets/demo/hero-western.webp';
import p1 from '@/assets/demo/p1.webp';
import p2 from '@/assets/demo/p2.webp';
import p3 from '@/assets/demo/p3.webp';
import p4 from '@/assets/demo/p4.webp';
import p5 from '@/assets/demo/p5.webp';
import p6 from '@/assets/demo/p6.webp';
import p7 from '@/assets/demo/p7.webp';
import p8 from '@/assets/demo/p8.webp';
import story from '@/assets/demo/story.webp';

export const heroSlides = [
  {
    eyebrow: 'Festive Edit 2026',
    lines: ['The Silk', 'Story'],
    cta: 'Shop sarees',
    to: '/collections/sarees',
    image: heroSaree,
    alt: 'Woman in a teal silk saree with temple jewellery',
  },
  {
    eyebrow: 'Bridal & Occasion',
    lines: ['Wedding', 'Season'],
    cta: 'Shop lehengas',
    to: '/collections/lehengas',
    image: heroLehenga,
    alt: 'Woman in a blush pink embroidered lehenga',
  },
  {
    eyebrow: 'Western Wear',
    lines: ['New', 'Collection'],
    cta: 'Shop western wear',
    to: '/collections/western',
    image: heroWestern,
    alt: 'Woman in an ivory draped gown',
  },
];

export const tickerItems = ['Sarees', 'Kurta Sets', 'Lehengas', 'Co-ord Sets', 'Dresses', 'Tops'];

export const categories = [
  { label: 'Sarees', to: '/collections/sarees', image: catSarees },
  { label: 'Kurta Sets', to: '/collections/kurtis', image: catKurtaSets },
  { label: 'Lehengas', to: '/collections/lehengas', image: catLehengas },
  { label: 'Co-ord Sets', to: '/collections/co-ords', image: catCoOrds },
  { label: 'Dresses', to: '/collections/dresses', image: catDresses },
  { label: 'Western', to: '/collections/western', image: catWestern },
];

export const newArrivals = [
  {
    slug: 'kanjivaram-silk-saree-plum',
    name: 'Kanjivaram Silk Saree',
    category: 'Sarees',
    images: [p1],
    price: 4299,
    mrp: 6499,
    badge: 'New',
  },
  {
    slug: 'banarasi-tissue-saree-rose',
    name: 'Banarasi Tissue Saree',
    category: 'Sarees',
    images: [p2],
    price: 3799,
    mrp: 4999,
  },
  {
    slug: 'block-print-kurta-set-ivory',
    name: 'Block Print Kurta Set',
    category: 'Kurta Sets',
    images: [p3],
    price: 1899,
    mrp: 2599,
    badge: 'New',
  },
  {
    slug: 'printed-co-ord-set-aqua',
    name: 'Printed Co-ord Set',
    category: 'Co-ord Sets',
    images: [p4],
    price: 2199,
    mrp: 2199,
  },
  {
    slug: 'embroidered-lehenga-marigold',
    name: 'Embroidered Lehenga',
    category: 'Lehengas',
    images: [p5],
    price: 8999,
    mrp: 12999,
    badge: 'Sale',
  },
  {
    slug: 'boxy-linen-dress-black',
    name: 'Boxy Linen Dress',
    category: 'Dresses',
    images: [p6],
    price: 1699,
    mrp: 2299,
  },
  {
    slug: 'tie-dye-chiffon-saree',
    name: 'Tie-Dye Chiffon Saree',
    category: 'Sarees',
    images: [p7],
    price: 2499,
    mrp: 3299,
  },
  {
    slug: 'printed-georgette-saree',
    name: 'Printed Georgette Saree',
    category: 'Sarees',
    images: [p8],
    price: 1999,
    mrp: 2799,
  },
];

export const edits = [
  {
    eyebrow: 'The Ethnic Edit',
    title: 'Heritage,',
    emphasis: 'reimagined',
    text: 'Silks, zari and rich jewel tones for festivals, weddings and every celebration in between.',
    to: '/collections/ethnic',
    image: editEthnic,
  },
  {
    eyebrow: 'The Western Edit',
    title: 'Effortless',
    emphasis: 'modern',
    text: 'Clean lines and easy silhouettes that move from workdays to weekends.',
    to: '/collections/western',
    image: editWestern,
  },
];

export const looks = [
  {
    title: 'Blush Bridal',
    category: 'Lehengas',
    to: '/collections/lehengas',
    image: heroLehenga,
    alt: 'Blush pink bridal lehenga',
  },
  {
    title: 'Garden Party',
    category: 'Co-ord Sets',
    to: '/collections/co-ords',
    image: catCoOrds,
    alt: 'Floral printed co-ord set',
  },
  {
    title: 'Temple Gold',
    category: 'Sarees',
    to: '/collections/sarees',
    image: catSarees,
    alt: 'Silk saree draped in the traditional style',
  },
  {
    title: 'Ivory Evening',
    category: 'Dresses',
    to: '/collections/dresses',
    image: heroWestern,
    alt: 'Ivory draped evening gown',
  },
  {
    title: 'Courtyard Story',
    category: 'Lehengas',
    to: '/collections/lehengas',
    image: catLehengas,
    alt: 'Embroidered lehenga in a palace doorway',
  },
  {
    title: 'Everyday Ease',
    category: 'Kurta Sets',
    to: '/collections/kurtis',
    image: p3,
    alt: 'Block print cotton kurta set',
  },
];

export const storyImage = story;

/** Words wrapped in *asterisks* are set in gold italics. */
export const manifesto = {
  eyebrow: 'A silhouette for every story',
  text: 'From the first light of a festive morning to quiet everyday moments, dressed in *tradition* and *ease*.',
};
