import { useEffect, useState } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { ContactFab } from '@/components/layout/ContactFab';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { MobileMenu } from '@/components/layout/MobileMenu';
import { SearchModal } from '@/components/layout/SearchModal';

export function RootLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  // Cart and wishlist counts come from their stores in the cart step.
  const cartCount = 0;
  const wishlistCount = 0;

  // On the home page the header floats transparently over the dark hero,
  // then turns solid once the visitor scrolls.
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const transparentHeader = pathname === '/' && !scrolled;

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-50 bg-primary px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <AnnouncementBar />
      <Header
        transparent={transparentHeader}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
      />

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <Footer />
      {/* Spacer so the footer is not hidden behind the mobile tab bar. */}
      <div
        aria-hidden="true"
        className="h-[calc(3.75rem+env(safe-area-inset-bottom))] bg-primary lg:hidden"
      />

      <MobileBottomNav onOpenMenu={() => setMenuOpen(true)} cartCount={cartCount} />
      <ContactFab />
      <MobileMenu open={menuOpen} onOpenChange={setMenuOpen} />
      <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
      <ScrollRestoration />
    </div>
  );
}
