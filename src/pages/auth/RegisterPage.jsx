import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { AuthHeading } from '@/components/auth/AuthHeading';
import { FormAlert } from '@/components/auth/FormAlert';
import { AuthDivider, GoogleButton } from '@/components/auth/GoogleButton';
import { GOOGLE_ENABLED } from '@/features/auth/google';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
import { register as registerAccount } from '@/features/auth/authApi';
import { cleanPhone, registerSchema } from '@/features/auth/schemas';
import { useSignIn } from '@/features/auth/useSignIn';
import { apiErrorText, errorText } from '@/i18n';

const legalLink = 'text-ink underline underline-offset-2';

export default function RegisterPage() {
  const { t } = useTranslation('account');
  const { state } = useLocation();
  const signIn = useSignIn();
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', phone: '', password: '', terms: false },
    mode: 'onTouched',
  });
  const password = useWatch({ control, name: 'password' });
  const create = useMutation({
    mutationFn: ({ terms: _terms, ...values }) => registerAccount(values),
    onSuccess: (user) => signIn(user, { isNew: true }),
    // "Email already has an account" belongs under the email field.
    onError: (error) => {
      if (error.field === 'email') setError('email', { message: apiErrorText(error) });
    },
  });
  const phone = register('phone');

  return (
    <>
      <AuthHeading eyebrow={t('register.eyebrow')} title={t('register.title')}>
        {t('register.have')}{' '}
        <Link
          to="/login"
          state={state}
          className="font-medium text-gold-dark underline-offset-4 hover:underline"
        >
          {t('register.login')}
        </Link>
      </AuthHeading>

      {GOOGLE_ENABLED && (
        <>
          <GoogleButton onSuccess={(user) => signIn(user, { isNew: true })} />
          <div className="my-7">
            <AuthDivider>{t('orEmail')}</AuthDivider>
          </div>
        </>
      )}

      <form
        onSubmit={handleSubmit((values) => create.mutate(values))}
        noValidate
        className="space-y-5"
      >
        <Input
          label={t('fields.name')}
          autoComplete="name"
          error={errorText(errors.name)}
          {...register('name')}
        />
        <Input
          label={t('fields.email')}
          type="email"
          autoComplete="email"
          error={errorText(errors.email)}
          {...register('email')}
        />
        <Input
          label={t('fields.phoneOptional')}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          leftIcon={<span className="text-[15px] text-ink">+91</span>}
          inputClassName="pl-13"
          hint={t('register.phoneHint')}
          error={errorText(errors.phone)}
          {...phone}
          onChange={(event) => {
            event.target.value = cleanPhone(event.target.value);
            phone.onChange(event);
          }}
        />
        <div className="space-y-2.5">
          <PasswordInput
            label={t('fields.password')}
            autoComplete="new-password"
            hint={t('password.hint')}
            error={errorText(errors.password)}
            {...register('password')}
          />
          <PasswordStrength password={password} />
        </div>
        <div>
          <Checkbox
            label={
              <span className="text-[13px] text-muted">
                <Trans
                  t={t}
                  i18nKey="register.terms"
                  components={[
                    <Link key="terms" to="/pages/terms" className={legalLink} />,
                    <Link key="privacy" to="/pages/privacy" className={legalLink} />,
                  ]}
                />
              </span>
            }
            aria-invalid={errors.terms ? true : undefined}
            {...register('terms')}
          />
          {errors.terms && (
            <p role="alert" className="mt-1.5 text-xs text-danger">
              {errorText(errors.terms)}
            </p>
          )}
        </div>
        <FormAlert>
          {create.error && create.error.field !== 'email' && apiErrorText(create.error)}
        </FormAlert>
        <Button type="submit" size="lg" fullWidth loading={create.isPending}>
          {t('register.submit')}
        </Button>
      </form>
    </>
  );
}
