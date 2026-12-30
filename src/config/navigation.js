import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchCategories } from '@/features/catalog/catalogApi';

const GROUPS = [
  { id: 'ethnic', label: 'nav.ethnic', title: 'nav.ethnicWear' },
  { id: 'western', label: 'nav.western', title: 'nav.westernWear' },
  { id: 'bags', label: 'nav.bags', title: 'nav.bagsTitle' },
];

/**
 * The store menu: Ethnic, Western and Bags list the categories the admin made
 * (in the admin's order), then the fixed collection pages.
 */
export function buildMainNav(categories = [], t = (key) => key) {
  return [
    ...GROUPS.map((group) => {
      const links = categories
        .filter((c) => c.group === group.id)
        .map((c) => ({ label: c.label, to: `/collections/${c.slug}`, image: c.image }));
      return {
        label: t(group.label),
        to: `/collections/${group.id}`,
        ...(links.length && { groups: [{ title: t(group.title), links }] }),
      };
    }),
    { label: t('nav.newArrivals'), to: '/collections/new-arrivals' },
    { label: t('nav.bestsellers'), to: '/collections/bestsellers' },
    { label: t('nav.sale'), to: '/collections/sale', highlight: true },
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
  const { t } = useTranslation();
  const { data } = useCategories();
  return buildMainNav(data, t);
}

/** Footer links; their words are in common.json under footer.links.<id>. */
export const footerNav = [
  {
    id: 'shop',
    links: [
      { id: 'ethnicWear', to: '/collections/ethnic' },
      { id: 'westernWear', to: '/collections/western' },
      { id: 'bags', to: '/collections/bags' },
      { id: 'newArrivals', to: '/collections/new-arrivals' },
      { id: 'sale', to: '/collections/sale' },
    ],
  },
  {
    id: 'help',
    links: [
      { id: 'trackOrder', to: '/track' },
      { id: 'shipping', to: '/pages/shipping' },
      { id: 'returns', to: '/pages/returns' },
      { id: 'cancellation', to: '/pages/cancellation' },
      { id: 'faq', to: '/pages/faq' },
      { id: 'contact', to: '/pages/contact' },
    ],
  },
  {
    id: 'company',
    links: [
      { id: 'about', to: '/pages/about' },
      { id: 'privacy', to: '/pages/privacy' },
      { id: 'terms', to: '/pages/terms' },
    ],
  },
];
