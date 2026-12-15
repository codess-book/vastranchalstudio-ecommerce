import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2, LinkIcon } from 'lucide-react';
import { m } from 'motion/react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { AuthHeading } from '@/components/auth/AuthHeading';
import { FormAlert } from '@/components/auth/FormAlert';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { Button } from '@/components/ui/Button';
import { resetPassword } from '@/features/auth/authApi';
import { resetSchema } from '@/features/auth/schemas';
import { setSessionUser } from '@/features/auth/session';
import { apiErrorText, errorText } from '@/i18n';

function Result({ icon: Icon, title, children, action }) {
  return (
    <m.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <span className="grid size-14 place-items-center rounded-full bg-gold/10">
        <Icon className="size-6 text-gold-dark" />
      </span>
      <h1 className="mt-6 font-serif text-4xl font-light text-ink">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">{children}</p>
      <div className="mt-8">{action}</div>
    </m.div>
  );
}

/**
 * The emailed link is /reset-password#<token>. The token sits after #, so
 * browsers never send it to any server; it is read once and then taken out
 * of the address bar, so it doesn't stay in the history.
 */
const tokenFromLink = () => {
  const token = window.location.hash.slice(1);
  return /^[\w-]{20,100}$/.test(token) ? token : null;
};

export default function ResetPasswordPage() {
  const { t } = useTranslation('account');
  const [token] = useState(tokenFromLink);
  useEffect(() => {
    if (window.location.hash) {
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, '', pathname + search);
    }
  }, []);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '', confirm: '' },
    mode: 'onTouched',
  });
  const password = useWatch({ control, name: 'password' });
  // The API signs the shopper in on this device once the password is set.
  const reset = useMutation({ mutationFn: resetPassword, onSuccess: setSessionUser });
  const expired = !token || reset.error?.code === 'RESET_LINK_INVALID';

  if (reset.isSuccess) {
    return (
      <Result
        icon={CheckCircle2}
        title={t('reset.doneTitle')}
        action={
          <Button as={Link} to="/" size="lg" fullWidth>
            {t('reset.continue')}
          </Button>
        }
      >
        {t('reset.doneText')}
      </Result>
    );
  }

  if (expired) {
    return (
      <Result
        icon={LinkIcon}
        title={t('reset.expiredTitle')}
        action={
          <Button as={Link} to="/forgot-password" size="lg" fullWidth>
            {t('reset.newLink')}
          </Button>
        }
      >
        {t('reset.expiredText')}
      </Result>
    );
  }

  return (
    <>
      <AuthHeading eyebrow={t('forgot.eyebrow')} title={t('reset.title')}>
        {t('reset.text')}
      </AuthHeading>
      <form
        onSubmit={handleSubmit(({ password: value }) => reset.mutate({ token, password: value }))}
        noValidate
        className="space-y-5"
      >
        <div className="space-y-2.5">
          <PasswordInput
            label={t('fields.newPassword')}
            autoComplete="new-password"
            hint={t('password.hint')}
            error={errorText(errors.password)}
            {...register('password')}
          />
          <PasswordStrength password={password} />
        </div>
        <PasswordInput
          label={t('fields.confirmPassword')}
          autoComplete="new-password"
          error={errorText(errors.confirm)}
          {...register('confirm')}
        />
        <FormAlert>{reset.error && apiErrorText(reset.error)}</FormAlert>
        <Button type="submit" size="lg" fullWidth loading={reset.isPending}>
          {t('reset.submit')}
        </Button>
      </form>
    </>
  );
}
