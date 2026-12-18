import { useLocation } from 'react-router';
import { Seo } from './Seo';

/**
 * Pages that are personal or have nothing to find (bag, account, checkout,
 * sign-in, search results): a plain title and "noindex", so they never show
 * in Google. Public pages (home, collections, products, information pages)
 * render their own <Seo>; this renders nothing for them.
 */
const PRIVATE = [
  ['/account/orders/', 'Order details'],
  ['/account', 'My account'],
  ['/checkout', 'Checkout'],
  ['/cart', 'Your bag'],
  ['/wishlist', 'Wishlist'],
  ['/search', 'Search'],
  ['/track', 'Track your order'],
  ['/order/', 'Order placed'],
  ['/login', 'Log in'],
  ['/register', 'Create account'],
  ['/forgot-password', 'Forgot password'],
  ['/reset-password', 'Reset password'],
  ['/verify-email', 'Confirm your email'],
];

export function PrivateSeo() {
  const { pathname } = useLocation();
  const match = PRIVATE.find(([prefix]) => pathname.startsWith(prefix));
  return match ? <Seo title={match[1]} noindex /> : null;
}
