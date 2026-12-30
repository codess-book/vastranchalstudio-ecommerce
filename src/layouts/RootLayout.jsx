import { useState } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { ContactFab } from '@/components/layout/ContactFab';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { MobileMenu } from '@/components/layout/MobileMenu';
import { SearchModal } from '@/components/layout/SearchModal';
import { useCart } from '@/features/cart/useCart';
import { useWishlist } from '@/features/wishlist/useWishlist';
import { useHeaderState } from '@/hooks/useHeaderState';
import { cn } from '@/utils/cn';
import { PrivateSeo } from '@/components/seo/PrivateSeo';
import { InstantPageScroll } from '@/components/layout/InstantPageScroll';
import { PaperGrain } from '@/components/layout/PaperGrain';
import { RouteProgress } from '@/components/layout/RouteProgress';

export function RootLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { count: cartCount } = useCart();
  const { count: wishlistCount } = useWishlist();

  const { pathname } = useLocation();
  const { scrolled, hidden } = useHeaderState();
  // Product and bag pages show their own action bar instead of the tab bar.
  const actionBarPage =
    pathname.startsWith('/products/') || (pathname === '/cart' && cartCount > 0);

  return (
    <div className="flex min-h-screen flex-col">
      <PaperGrain />
      <RouteProgress />
      <PrivateSeo />
      <a
        href="#main"
        className="sr-only z-50 bg-primary px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <AnnouncementBar />
      <Header
        floating={pathname === '/'}
        scrolled={scrolled}
        hidden={hidden}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
      />

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <Footer />
      {/* Spacer so the footer is not hidden behind the mobile tab bar / bag bar. */}
      <div
        aria-hidden="true"
        className={cn(
          'bg-primary lg:hidden',
          actionBarPage
            ? 'h-[calc(4.75rem+env(safe-area-inset-bottom))]'
            : 'h-[calc(3.75rem+env(safe-area-inset-bottom))]',
        )}
      />

      {!actionBarPage && (
        <MobileBottomNav onOpenMenu={() => setMenuOpen(true)} cartCount={cartCount} />
      )}
      <ContactFab raised={actionBarPage} />
      <MobileMenu open={menuOpen} onOpenChange={setMenuOpen} />
      <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
      <InstantPageScroll />
      <ScrollRestoration />
    </div>
  );
}
