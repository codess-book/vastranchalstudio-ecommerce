import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { useMainNav } from '@/config/navigation';
import { cn } from '@/utils/cn';

const linkClass = ({ isActive }, light) =>
  cn(
    'relative flex h-full items-center text-[13px] font-medium tracking-[0.14em] uppercase transition-colors',
    'after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-current after:transition-transform',
    light ? 'hover:text-champagne' : 'hover:text-primary',
    'hover:after:scale-x-100',
    isActive && (light ? 'text-champagne after:scale-x-100' : 'text-primary after:scale-x-100'),
  );

/**
 * Desktop menu. Dropdowns open on hover and on keyboard focus
 * (focus-within), so they work without a mouse too.
 */
export function DesktopNav({ light = false }) {
  const { t } = useTranslation();
  const mainNav = useMainNav();
  return (
    <nav aria-label={t('nav.main')} className="hidden h-full lg:block">
      <ul className="flex h-full items-center gap-8">
        {mainNav.map((item) => (
          <li key={item.label} className="group relative h-full">
            <NavLink
              to={item.to}
              className={(state) =>
                cn(
                  linkClass(state, light),
                  item.highlight && (light ? 'text-champagne' : 'text-gold-dark'),
                )
              }
            >
              {item.label}
              {item.groups && (
                <ChevronDown className="ml-1 size-3.5 transition-transform group-hover:rotate-180" />
              )}
            </NavLink>

            {item.groups && (
              <div
                className={cn(
                  'invisible absolute top-full left-1/2 z-40 -translate-x-1/2 pt-px opacity-0 transition-all duration-200',
                  'group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100',
                )}
              >
                <div className="min-w-60 border border-line bg-white p-6 text-ink shadow-soft">
                  {item.groups.map((group) => (
                    <div key={group.title}>
                      <p className="mb-3 font-serif text-lg text-primary">{group.title}</p>
                      <ul className="flex flex-col gap-2.5">
                        {group.links.map((link) => (
                          <li key={link.to}>
                            <NavLink
                              to={link.to}
                              className="text-sm text-ink transition-colors hover:text-primary"
                            >
                              {link.label}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                      <NavLink
                        to={item.to}
                        className="mt-4 inline-block text-xs font-medium tracking-[0.12em] text-gold-dark uppercase hover:underline"
                      >
                        {t('nav.viewAll', { name: item.label })}
                      </NavLink>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
