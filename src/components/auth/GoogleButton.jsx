import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/Spinner';
import { loginWithGoogle } from '@/features/auth/authApi';
import { GOOGLE_ENABLED, loadGoogle, setGoogleHandler } from '@/features/auth/google';
import { apiErrorText } from '@/i18n';
import { cn } from '@/utils/cn';

/**
 * "Continue with Google", with Google's own button (Google Identity
 * Services). Google gives us a signed ID token, the API checks it with
 * Google and signs the shopper in. No secret is used in the browser.
 * Renders nothing until VITE_GOOGLE_CLIENT_ID is set (GOOGLE_ENABLED).
 */
export function GoogleButton({ onSuccess, className }) {
  const { t, i18n } = useTranslation('account');
  const slot = useRef(null);
  const [status, setStatus] = useState('loading'); // loading | ready | failed
  const [pending, setPending] = useState(false);

  const onSuccessRef = useRef(onSuccess);
  useEffect(() => {
    onSuccessRef.current = onSuccess;
  });

  useEffect(() => {
    setGoogleHandler(async ({ credential }) => {
      setPending(true);
      try {
        onSuccessRef.current(await loginWithGoogle(credential));
      } catch (error) {
        toast.error(apiErrorText(error));
      } finally {
        setPending(false);
      }
    });
  }, []);

  useEffect(() => {
    if (!GOOGLE_ENABLED) return undefined;
    let cancelled = false;
    loadGoogle()
      .then((google) => {
        if (cancelled || !slot.current) return;
        // Google's button is 200–400px wide; fill the form up to that.
        const width = Math.max(200, Math.min(400, Math.floor(slot.current.offsetWidth)));
        slot.current.replaceChildren();
        google.renderButton(slot.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'rectangular',
          text: 'continue_with',
          logo_alignment: 'center',
          width,
          locale: i18n.resolvedLanguage === 'hi' ? 'hi' : 'en',
        });
        setStatus('ready');
      })
      .catch(() => !cancelled && setStatus('failed'));
    return () => {
      cancelled = true;
    };
  }, [i18n.resolvedLanguage]);

  if (!GOOGLE_ENABLED) return null;

  return (
    <div className={cn('relative', className)}>
      <div
        ref={slot}
        className={cn(
          'flex min-h-11 w-full justify-center',
          (status !== 'ready' || pending) && 'pointer-events-none opacity-60',
        )}
      />
      {(status === 'loading' || pending) && (
        <div className="absolute inset-0 grid place-items-center" aria-live="polite">
          <Spinner className="size-5" />
          <span className="sr-only">{t('google.loading')}</span>
        </div>
      )}
      {status === 'failed' && (
        <p role="status" className="text-center text-xs text-muted">
          {t('google.failed')}
        </p>
      )}
    </div>
  );
}

export function AuthDivider({ children }) {
  const { t } = useTranslation('account');
  return (
    <div className="flex items-center gap-4 text-[11px] tracking-[0.2em] text-muted uppercase">
      <span className="h-px flex-1 bg-line" />
      {children ?? t('or')}
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
