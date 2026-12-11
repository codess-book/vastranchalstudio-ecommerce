import { Heart, Menu, Search, ShoppingBag, User } from 'lucide-react';
import { Link } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { Container } from '@/components/ui/Container';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/utils/cn';
import { DesktopNav } from './DesktopNav';

/**
 * Mobile:  [menu]      [logo]      [search][bag]
 * Desktop: [logo]  [nav ... ]  [search][wishlist][account][bag]
 *
 * `transparent`: floats over a dark hero with light text and logo; the
 * layout turns it solid as soon as the page scrolls.
 */
export function Header({
  transparent = false,
  onOpenMenu,
  onOpenSearch,
  cartCount = 0,
  wishlistCount = 0,
}) {
  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b transition-[background-color,border-color,color] duration-500',
        transparent
          ? 'border-cream/10 bg-transparent text-cream'
          : 'border-line bg-cream/95 text-ink backdrop-blur-md',
      )}
    >
      <Container className="relative flex h-16 items-center justify-between gap-4 lg:h-20">
        <div className="flex items-center gap-1 lg:hidden">
          <IconButton label="Open menu" onClick={onOpenMenu} className="-ml-2">
            <Menu className="size-5.5" />
          </IconButton>
        </div>

        <Link
          to="/"
          aria-label="Vastranchal Studio home"
          className="absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0"
        >
          <Logo height={40} tone={transparent ? 'light' : 'color'} className="lg:h-12" />
        </Link>

        <DesktopNav light={transparent} />

        <div className="flex items-center gap-0.5">
          <IconButton label="Search" onClick={onOpenSearch}>
            <Search className="size-5" />
          </IconButton>
          <IconButton
            as={Link}
            to="/wishlist"
            label="Wishlist"
            count={wishlistCount}
            className="hidden lg:inline-flex"
          >
            <Heart className="size-5" />
          </IconButton>
          <IconButton as={Link} to="/account" label="Account" className="hidden lg:inline-flex">
            <User className="size-5" />
          </IconButton>
          <IconButton
            as={Link}
            to="/cart"
            label="Bag"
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
