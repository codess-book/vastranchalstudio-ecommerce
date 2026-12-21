import { Heart, Home, LayoutGrid, ShoppingBag, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { cn } from '@/utils/cn';

const itemClass = (active) =>
  cn(
    'relative flex flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium tracking-wide',
    active ? 'text-primary' : 'text-muted',
  );

/** App-style tab bar on phones; hidden on desktop. */
export function MobileBottomNav({ onOpenMenu, cartCount = 0 }) {
  const { t } = useTranslation();
  const tabs = [
    { to: '/', label: t('bottomNav.home'), icon: Home, end: true },
    { to: '/wishlist', label: t('bottomNav.wishlist'), icon: Heart },
    { to: '/cart', label: t('bottomNav.bag'), icon: ShoppingBag, count: cartCount },
    { to: '/account', label: t('bottomNav.account'), icon: User },
  ];

  return (
    <nav
      aria-label={t('bottomNav.label')}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <div className="flex h-15">
        <NavLink to={tabs[0].to} end className={({ isActive }) => itemClass(isActive)}>
          <Home className="size-5" />
          {tabs[0].label}
        </NavLink>
        <button type="button" onClick={onOpenMenu} className={itemClass(false)}>
          <LayoutGrid className="size-5" />
          {t('bottomNav.shop')}
        </button>
        {tabs.slice(1).map(({ to, label, icon: Icon, count }) => (
          <NavLink key={to} to={to} className={({ isActive }) => itemClass(isActive)}>
            <span
              className="relative"
              data-bag-target={to === '/cart' ? '' : undefined}
              data-wish-target={to === '/wishlist' ? '' : undefined}
            >
              <Icon className="size-5" />
              {count > 0 && (
                <span
                  key={count}
                  className="absolute -top-1.5 -right-2 min-w-4 animate-pop rounded-full bg-primary px-1 text-center text-[9px] leading-4 text-white"
                >
                  {count}
                </span>
              )}
            </span>
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
