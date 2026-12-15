import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { AuthHeading, LegalNote } from '@/components/auth/AuthHeading';
import { EmailLogin } from '@/components/auth/EmailLogin';
import { AuthDivider, GoogleButton } from '@/components/auth/GoogleButton';
import { GOOGLE_ENABLED } from '@/features/auth/google';
import { useSignIn } from '@/features/auth/useSignIn';

/**
 * Log in with email + password, or Google. (Log in by mobile OTP comes
 * back once SMS sending is set up.)
 */
export default function LoginPage() {
  const { t } = useTranslation('account');
  const { state } = useLocation();
  const signIn = useSignIn();
  const fromCheckout = state?.from?.startsWith('/checkout');

  return (
    <>
      <AuthHeading
        eyebrow={t(fromCheckout ? 'login.checkoutEyebrow' : 'login.eyebrow')}
        title={t(fromCheckout ? 'login.checkoutTitle' : 'login.title')}
      >
        {t(fromCheckout ? 'login.checkoutText' : 'login.text')}
      </AuthHeading>

      {GOOGLE_ENABLED && (
        <>
          <GoogleButton onSuccess={(user) => signIn(user)} />
          <div className="my-7">
            <AuthDivider>{t('orEmail')}</AuthDivider>
          </div>
        </>
      )}

      <EmailLogin />

      <p className="mt-8 text-center text-sm text-muted">
        {t('login.new')}{' '}
        <Link
          to="/register"
          state={state}
          className="font-medium text-gold-dark underline-offset-4 hover:underline"
        >
          {t('login.create')}
        </Link>
      </p>
      <div className="mt-6">
        <LegalNote />
      </div>
    </>
  );
}
