import { Heart, Menu, Search, ShoppingBag, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { JoiningLogo } from '@/components/brand/JoiningLogo';
import { Container } from '@/components/ui/Container';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/utils/cn';
import { DesktopNav } from './DesktopNav';
import { InstallButton } from './InstallButton';
import { LanguageToggle } from './LanguageToggle';

/**
 * Mobile:  [menu][हिंदी]   [logo]    [search][bag]
 * Desktop: [logo]  [nav ... ]  [हिंदी][search][wishlist][account][bag]
 *
 * On the home page (`floating`) it lies clear over the top, turns into a
 * cream capsule once the page scrolls (`scrolled`), and slips away while the
 * visitor reads downwards (`hidden`). Everywhere else it is a plain bar that
 * stays, because filter and product bars sit right under it.
 */
export function Header({
  floating = false,
  scrolled = false,
  hidden = false,
  onOpenMenu,
  onOpenSearch,
  cartCount = 0,
  wishlistCount = 0,
}) {
  const { t } = useTranslation();
  return (
    <header
      className={cn(
        'sticky top-0 z-40 text-ink transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
        !floating && 'border-b border-line bg-cream/95 backdrop-blur-md',
        // Someone using the keyboard must always see where they are.
        floating && hidden && '-translate-y-[170%] has-[:focus-visible]:translate-y-0',
      )}
    >
      <Container className="relative isolate flex h-16 items-center justify-between gap-4 lg:h-20">
        {floating && (
          <div
            aria-hidden="true"
            className={cn(
              'absolute inset-x-2 inset-y-1.5 -z-10 rounded-full bg-cream/97 shadow-lift transition-[opacity,scale] duration-500 lg:inset-y-2',
              !scrolled && 'scale-x-95 opacity-0',
            )}
          />
        )}
        <div className="flex items-center gap-1 lg:hidden">
          <IconButton label={t('header.openMenu')} onClick={onOpenMenu} className="-ml-2">
            <Menu className="size-5.5" />
          </IconButton>
          <LanguageToggle className="h-8 px-2.5" />
        </div>

        <Link
          to="/"
          aria-label={t('header.home')}
          className="absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0"
        >
          <span data-header-logo="" className="block">
            <JoiningLogo height={40} className="lg:h-12" />
          </span>
        </Link>

        <DesktopNav />

        <div className="flex items-center gap-0.5">
          <LanguageToggle className="mr-2 hidden lg:inline-flex" />
          {/* Narrower phones find it in the menu. */}
          <InstallButton className="max-[359px]:hidden lg:hidden" />
          <IconButton label={t('header.search')} onClick={onOpenSearch}>
            <Search className="size-5" />
          </IconButton>
          <IconButton
            as={Link}
            to="/wishlist"
            label={t('header.wishlist')}
            count={wishlistCount}
            data-wish-target=""
            className="hidden lg:inline-flex"
          >
            <Heart className="size-5" />
          </IconButton>
          <IconButton
            as={Link}
            to="/account"
            label={t('header.account')}
            className="hidden lg:inline-flex"
          >
            <User className="size-5" />
          </IconButton>
          <IconButton
            as={Link}
            to="/cart"
            label={t('header.bag')}
            count={cartCount}
            data-bag-target=""
            className="-mr-2 lg:mr-0"
          >
            <ShoppingBag className="size-5" />
          </IconButton>
        </div>
      </Container>
    </header>
  );
}
