import { useMutation } from '@tanstack/react-query';
import { MailWarning } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { resendVerification } from '@/features/auth/authApi';
import { apiErrorText } from '@/i18n';
import { cn } from '@/utils/cn';

/**
 * "Please confirm your email", with a button to send the link again.
 * Shopping is never blocked by it; it keeps the account safe (and lets
 * "Continue with Google" join it without dropping the password).
 */
export function VerifyEmailNotice({ user, className }) {
  const { t } = useTranslation('account');
  const resend = useMutation({
    mutationFn: resendVerification,
    onSuccess: () => toast.success(t('verify.sent', { email: user.email })),
    onError: (error) => toast.error(apiErrorText(error)),
  });
  if (user.emailVerified) return null;

  return (
    <div
      role="status"
      className={cn(
        'flex flex-wrap items-center gap-3 border border-gold/40 bg-gold/5 px-4 py-3 text-sm text-ink',
        className,
      )}
    >
      <MailWarning className="size-4 shrink-0 text-gold-dark" />
      <p className="min-w-0 flex-1">
        {t('verify.notice')} <span className="font-medium break-all">{user.email}</span>
      </p>
      <button
        type="button"
        onClick={() => resend.mutate()}
        disabled={resend.isPending}
        className="text-xs font-medium tracking-[0.15em] text-gold-dark uppercase hover:text-ink disabled:opacity-60"
      >
        {t('verify.resend')}
      </button>
    </div>
  );
}
