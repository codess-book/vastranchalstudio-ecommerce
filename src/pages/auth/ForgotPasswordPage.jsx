import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { m } from 'motion/react';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { AuthHeading } from '@/components/auth/AuthHeading';
import { FormAlert } from '@/components/auth/FormAlert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { requestPasswordReset } from '@/features/auth/authApi';
import { forgotSchema } from '@/features/auth/schemas';
import { apiErrorText, errorText } from '@/i18n';

export default function ForgotPasswordPage() {
  const { t } = useTranslation('account');
  const { state } = useLocation();
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({ resolver: zodResolver(forgotSchema), defaultValues: { email: '' } });
  const send = useMutation({ mutationFn: requestPasswordReset });

  const backToLogin = (
    <Link
      to="/login"
      state={state}
      className="mt-8 inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-muted uppercase hover:text-ink"
    >
      <ArrowLeft className="size-4" /> {t('forgot.back')}
    </Link>
  );

  if (send.isSuccess) {
    return (
      <m.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <span className="grid size-14 place-items-center rounded-full bg-gold/10">
          <MailCheck className="size-6 text-gold-dark" />
        </span>
        <h1 className="mt-6 font-serif text-4xl font-light text-ink">{t('forgot.sentTitle')}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          <Trans
            t={t}
            i18nKey="forgot.sentText"
            values={{ email: getValues('email') }}
            components={[<span key="email" className="font-medium break-all text-ink" />]}
          />
        </p>
        <Button variant="outline" fullWidth className="mt-6" onClick={() => send.reset()}>
          {t('forgot.another')}
        </Button>
        {backToLogin}
      </m.div>
    );
  }

  return (
    <>
      <AuthHeading eyebrow={t('forgot.eyebrow')} title={t('forgot.title')}>
        {t('forgot.text')}
      </AuthHeading>
      <form
        onSubmit={handleSubmit((values) => send.mutate(values))}
        noValidate
        className="space-y-5"
      >
        <Input
          label={t('fields.email')}
          type="email"
          autoComplete="email"
          error={errorText(errors.email)}
          {...register('email')}
        />
        <FormAlert>{send.error && apiErrorText(send.error)}</FormAlert>
        <Button type="submit" size="lg" fullWidth loading={send.isPending}>
          {t('forgot.submit')}
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted">{t('forgot.google')}</p>
      {backToLogin}
    </>
  );
}
