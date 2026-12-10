/**
 * Store navigation. Static for now; in the catalog step it will be built
 * from the categories the admin manages, keeping this same shape.
 */
export const mainNav = [
  {
    label: 'Ethnic',
    to: '/collections/ethnic',
    groups: [
      {
        title: 'Ethnic Wear',
        links: [
          { label: 'Sarees', to: '/collections/sarees' },
          { label: 'Kurtis & Kurta Sets', to: '/collections/kurtis' },
          { label: 'Suits & Salwar', to: '/collections/suits' },
          { label: 'Lehengas', to: '/collections/lehengas' },
          { label: 'Dupattas', to: '/collections/dupattas' },
        ],
      },
    ],
  },
  {
    label: 'Western',
    to: '/collections/western',
    groups: [
      {
        title: 'Western Wear',
        links: [
          { label: 'Tops & Shirts', to: '/collections/tops' },
          { label: 'Dresses', to: '/collections/dresses' },
          { label: 'Co-ord Sets', to: '/collections/co-ords' },
          { label: 'Jeans & Trousers', to: '/collections/bottoms' },
          { label: 'Skirts', to: '/collections/skirts' },
        ],
      },
    ],
  },
  { label: 'New Arrivals', to: '/collections/new-arrivals' },
  { label: 'Bestsellers', to: '/collections/bestsellers' },
  { label: 'Sale', to: '/collections/sale', highlight: true },
];

export const footerNav = [
  {
    title: 'Shop',
    links: [
      { label: 'Ethnic Wear', to: '/collections/ethnic' },
      { label: 'Western Wear', to: '/collections/western' },
      { label: 'New Arrivals', to: '/collections/new-arrivals' },
      { label: 'Sale', to: '/collections/sale' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Track Order', to: '/track' },
      { label: 'Shipping Policy', to: '/pages/shipping' },
      { label: 'Returns & Exchange', to: '/pages/returns' },
      { label: 'Cancellation & Refunds', to: '/pages/cancellation' },
      { label: 'FAQs', to: '/pages/faq' },
      { label: 'Contact Us', to: '/pages/contact' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', to: '/pages/about' },
      { label: 'Privacy Policy', to: '/pages/privacy' },
      { label: 'Terms & Conditions', to: '/pages/terms' },
    ],
  },
];
