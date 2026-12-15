import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { setSessionUser } from '@/features/auth/session';
import { mergeGuestWishlist } from '@/features/wishlist/useWishlist';

/**
 * Finish any sign-in: remember the shopper, move the wishlist saved on this
 * device into the account, and greet them. AuthLayout then sends them back
 * to where they were.
 */
export function useSignIn() {
  const { t } = useTranslation('account');
  return useCallback(
    (user, { isNew = false } = {}) => {
      setSessionUser(user);
      // Not worth stopping the sign-in for: the device copy stays and is tried next time.
      mergeGuestWishlist(user.id).catch(() => {});
      const first = user.name?.split(' ')[0];
      toast.success(
        t(isNew ? 'welcomeNew' : 'welcomeBack', { context: first ? 'name' : undefined, first }),
      );
    },
    [t],
  );
}
