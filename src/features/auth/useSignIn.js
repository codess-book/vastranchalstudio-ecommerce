import { useCallback } from 'react';
import { toast } from 'sonner';
import { setSessionUser } from '@/features/auth/session';

/**
 * Finish any login method: store the user and greet them. AuthLayout then
 * sends them back to where they were. (The real API also merges the guest
 * bag and wishlist into the account at this point.)
 */
export function useSignIn() {
  return useCallback((user, { isNew = false } = {}) => {
    setSessionUser(user);
    const first = user.name?.split(' ')[0];
    toast.success(
      isNew
        ? `Welcome to Vastranchal${first ? `, ${first}` : ''}!`
        : `Welcome back${first ? `, ${first}` : ''}!`,
    );
  }, []);
}
