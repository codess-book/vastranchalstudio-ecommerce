import { useQuery } from '@tanstack/react-query';
import { fetchCategories } from '@/features/catalog/catalogApi';

const GROUPS = [
  { id: 'ethnic', label: 'Ethnic', title: 'Ethnic Wear' },
  { id: 'western', label: 'Western', title: 'Western Wear' },
];

/**
 * The store menu: Ethnic and Western list the categories the admin made
 * (in the admin's order), then the fixed collection pages.
 */
export function buildMainNav(categories = []) {
  return [
    ...GROUPS.map((group) => {
      const links = categories
        .filter((c) => c.group === group.id)
        .map((c) => ({ label: c.label, to: `/collections/${c.slug}` }));
      return {
        label: group.label,
        to: `/collections/${group.id}`,
        ...(links.length && { groups: [{ title: group.title, links }] }),
      };
    }),
    { label: 'New Arrivals', to: '/collections/new-arrivals' },
    { label: 'Bestsellers', to: '/collections/bestsellers' },
    { label: 'Sale', to: '/collections/sale', highlight: true },
  ];
}

/** Store categories in menu order; shared by the menu and the home page. */
export function useCategories() {
  return useQuery({
    queryKey: ['store', 'categories'],
    queryFn: fetchCategories,
    select: (response) => response.data,
    staleTime: 5 * 60_000,
  });
}

/** The menu; shows the top links straight away and the categories once loaded. */
export function useMainNav() {
  const { data } = useCategories();
  return buildMainNav(data);
}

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
