import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, LinkIcon } from 'lucide-react';
import { m } from 'motion/react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { verifyEmail } from '@/features/auth/authApi';
import { refreshSession, setSessionUser, useAuth } from '@/features/auth/session';

/** The emailed link is /verify-email#<token>: read once, then taken out of the address bar. */
const tokenFromLink = () => {
  const token = window.location.hash.slice(1);
  return /^[\w-]{20,100}$/.test(token) ? token : null;
};

export default function VerifyEmailPage() {
  const { t } = useTranslation('account');
  const { isLoggedIn } = useAuth();
  const [token] = useState(tokenFromLink);
  useEffect(() => {
    if (window.location.hash) {
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, '', pathname + search);
    }
  }, []);

  // A query, not a mutation: it runs once even when React renders twice.
  const check = useQuery({
    queryKey: ['verify-email', token],
    queryFn: async () => {
      const data = await verifyEmail(token);
      if (data.user) setSessionUser(data.user);
      else refreshSession();
      return data;
    },
    enabled: Boolean(token),
    retry: false,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  if (token && check.isPending) {
    return (
      <div className="grid min-h-60 place-items-center" aria-live="polite">
        <Spinner className="size-6" />
        <span className="sr-only">{t('verify.checking')}</span>
      </div>
    );
  }

  const ok = check.isSuccess;
  const Icon = ok ? CheckCircle2 : LinkIcon;
  return (
    <m.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <span className="grid size-14 place-items-center rounded-full bg-gold/10">
        <Icon className="size-6 text-gold-dark" />
      </span>
      <h1 className="mt-6 font-serif text-4xl font-light text-ink">
        {t(ok ? 'verify.doneTitle' : 'verify.expiredTitle')}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {t(ok ? 'verify.doneText' : 'verify.expiredText')}
      </p>
      <div className="mt-8">
        {ok ? (
          <Button as={Link} to="/" size="lg" fullWidth>
            {t('reset.continue')}
          </Button>
        ) : (
          <Button as={Link} to={isLoggedIn ? '/account' : '/login'} size="lg" fullWidth>
            {t(isLoggedIn ? 'verify.toAccount' : 'login.submit')}
          </Button>
        )}
      </div>
    </m.div>
  );
}
