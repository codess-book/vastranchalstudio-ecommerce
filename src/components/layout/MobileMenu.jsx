import { ChevronDown, ChevronRight, Heart, Package, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { InstagramIcon, WhatsAppIcon } from '@/components/brand/SocialIcons';
import { Drawer } from '@/components/ui/Drawer';
import { useMainNav } from '@/config/navigation';
import { site } from '@/config/site';
import { cn } from '@/utils/cn';
import { InstallButton } from './InstallButton';
import { LanguageToggle } from './LanguageToggle';

const rowClass =
  'flex w-full items-center justify-between px-5 py-4 text-left text-[13px] font-medium tracking-[0.14em] uppercase';

export function MobileMenu({ open, onOpenChange }) {
  const { t } = useTranslation();
  const mainNav = useMainNav();
  const close = () => onOpenChange(false);

  return (
    <Drawer open={open} onOpenChange={onOpenChange} side="left" title={t('menu.title')}>
      <div className="border-b border-line px-5 py-3">
        <LanguageToggle full className="h-10 px-4 text-sm" />
      </div>
      <InstallButton row />
      <nav aria-label={t('menu.label')}>
        <ul className="divide-y divide-line border-b border-line">
          {mainNav.map((item) =>
            item.groups ? (
              <li key={item.label}>
                {/* Native <details>: accessible accordion with no extra JS */}
                <details className="group">
                  <summary
                    className={cn(
                      rowClass,
                      'cursor-pointer list-none [&::-webkit-details-marker]:hidden',
                    )}
                  >
                    {item.label}
                    <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="bg-cream pb-2">
                    {item.groups.flatMap((group) =>
                      group.links.map((link) => (
                        <li key={link.to}>
                          <Link
                            to={link.to}
                            onClick={close}
                            className="block px-8 py-3 text-sm text-ink hover:text-primary"
                          >
                            {link.label}
                          </Link>
                        </li>
                      )),
                    )}
                    <li>
                      <Link
                        to={item.to}
                        onClick={close}
                        className="block px-8 py-3 text-xs font-medium tracking-[0.12em] text-gold-dark uppercase"
                      >
                        {t('nav.viewAll', { name: item.label })}
                      </Link>
                    </li>
                  </ul>
                </details>
              </li>
            ) : (
              <li key={item.label}>
                <Link
                  to={item.to}
                  onClick={close}
                  className={cn(rowClass, item.highlight && 'text-gold-dark')}
                >
                  {item.label}
                  <ChevronRight className="size-4 text-muted" />
                </Link>
              </li>
            ),
          )}
        </ul>

        <ul className="flex flex-col py-3">
          {[
            { to: '/account', label: t('menu.myAccount'), icon: User },
            { to: '/account/orders', label: t('menu.myOrders'), icon: Package },
            { to: '/wishlist', label: t('menu.wishlist'), icon: Heart },
          ].map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                onClick={close}
                className="flex items-center gap-3 px-5 py-3 text-sm text-ink hover:text-primary"
              >
                <Icon className="size-4.5 text-muted" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mx-5 mt-2 flex gap-3 border-t border-line pt-5 pb-8">
        <a
          href={site.whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="flex flex-1 items-center justify-center gap-2 border border-line py-3 text-xs font-medium tracking-wider text-ink uppercase"
        >
          <WhatsAppIcon className="size-4 text-[#25D366]" /> WhatsApp
        </a>
        <a
          href={site.instagramHref}
          target="_blank"
          rel="noreferrer"
          className="flex flex-1 items-center justify-center gap-2 border border-line py-3 text-xs font-medium tracking-wider text-ink uppercase"
        >
          <InstagramIcon className="size-4 text-[#C13584]" /> Instagram
        </a>
      </div>
    </Drawer>
  );
}
