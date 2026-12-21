import { useMutation } from '@tanstack/react-query';
import { MailCheck } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { resendVerification, verifyEmailCode } from '@/features/auth/authApi';
import { refreshSession, setSessionUser } from '@/features/auth/session';
import { apiErrorText } from '@/i18n';
import { cn } from '@/utils/cn';

/** The server sends at most one email a minute. */
const WAIT_SECONDS = 60;

/**
 * "Verify your email" without leaving the page: tap the button, get a
 * 6-digit code by email, type it here. The email also has a link; opened in
 * another tab, this notices when the shopper comes back.
 * Shopping is never blocked by it: only Cash on Delivery needs it.
 *
 *   title       the first line, e.g. why it is asked at checkout
 *   onVerified  called once the code was right
 */
export function VerifyEmailNotice({ user, title, onVerified, className }) {
  const { t } = useTranslation('account');
  const inputId = useId();
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  // The link in the email was opened in another tab or on another device.
  const { emailVerified } = user;
  useEffect(() => {
    if (emailVerified) return undefined;
    const check = () => document.visibilityState === 'visible' && refreshSession();
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, [emailVerified]);

  const verify = useMutation({
    mutationFn: verifyEmailCode,
    onSuccess: (fresh) => {
      toast.success(t('verify.doneTitle'));
      setSessionUser(fresh);
      onVerified?.();
    },
    onError: () => setCode(''),
  });

  const send = useMutation({
    mutationFn: resendVerification,
    onSuccess: (result) => {
      if (result.verified) {
        refreshSession();
        return;
      }
      setCodeSent(true);
      setWait(WAIT_SECONDS);
      verify.reset();
      toast.success(t('verify.codeSent', { email: user.email }));
    },
    onError: (error) => {
      // One was sent moments ago (at sign-up, say): its code still works.
      if (error.code === 'VERIFY_EMAIL_TOO_SOON') {
        setCodeSent(true);
        setWait(error.params?.count ?? WAIT_SECONDS);
      } else {
        toast.error(apiErrorText(error));
      }
    },
  });

  if (emailVerified) return null;

  const type = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 6);
    setCode(digits);
    if (verify.isError) verify.reset();
    if (digits.length === 6 && !verify.isPending) verify.mutate(digits);
  };

  return (
    <section
      aria-label={t('verify.title')}
      className={cn('border border-gold/40 bg-gold/5 p-4 text-sm text-ink sm:p-5', className)}
    >
      <div className="flex items-start gap-3">
        <MailCheck className="mt-0.5 size-5 shrink-0 text-gold-dark" />
        <div className="min-w-0 flex-1">
          <p className="font-medium">{title ?? t('verify.title')}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {t(codeSent ? 'verify.enterCode' : 'verify.how')}{' '}
            <span className="font-medium break-all text-ink">{user.email}</span>
          </p>

          {!codeSent ? (
            <Button
              size="sm"
              className="mt-3"
              onClick={() => send.mutate()}
              loading={send.isPending}
            >
              {t('verify.sendCode')}
            </Button>
          ) : (
            <form
              noValidate
              className="mt-3"
              onSubmit={(event) => {
                event.preventDefault();
                if (code.length === 6 && !verify.isPending) verify.mutate(code);
              }}
            >
              <label htmlFor={inputId} className="sr-only">
                {t('verify.codeLabel')}
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  id={inputId}
                  // The shopper just asked for the code: typing it is the next step.
                  autoFocus
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="••••••"
                  value={code}
                  onChange={(event) => type(event.target.value)}
                  disabled={verify.isPending}
                  aria-invalid={verify.isError || undefined}
                  aria-describedby={verify.isError ? `${inputId}-error` : undefined}
                  className={cn(
                    'h-11 w-40 border bg-white px-3 text-center text-lg font-semibold tracking-[0.35em] text-ink outline-none placeholder:text-muted/40 focus:border-primary',
                    verify.isError ? 'border-danger' : 'border-line',
                  )}
                />
                <Button type="submit" loading={verify.isPending} disabled={code.length !== 6}>
                  {t('verify.confirm')}
                </Button>
              </div>
              {verify.isError && (
                <p id={`${inputId}-error`} role="alert" className="mt-2 text-xs text-danger">
                  {apiErrorText(verify.error)}
                </p>
              )}
              <p className="mt-3 text-xs text-muted">
                {t('verify.spam')}{' '}
                {wait > 0 ? (
                  t('verify.resendIn', { seconds: wait })
                ) : (
                  <button
                    type="button"
                    onClick={() => send.mutate()}
                    disabled={send.isPending}
                    className="font-medium text-gold-dark underline underline-offset-4 hover:text-ink disabled:opacity-60"
                  >
                    {t('verify.resend')}
                  </button>
                )}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
