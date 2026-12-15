import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { FormAlert } from '@/components/auth/FormAlert';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { loginWithPassword } from '@/features/auth/authApi';
import { loginSchema } from '@/features/auth/schemas';
import { useSignIn } from '@/features/auth/useSignIn';
import { apiErrorText, errorText } from '@/i18n';

export function EmailLogin() {
  const { t } = useTranslation('account');
  const { state } = useLocation();
  const signIn = useSignIn();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });
  const login = useMutation({ mutationFn: loginWithPassword, onSuccess: (user) => signIn(user) });

  return (
    <form
      onSubmit={handleSubmit((values) => login.mutate(values))}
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
      <div className="space-y-2">
        <PasswordInput
          label={t('fields.password')}
          autoComplete="current-password"
          error={errorText(errors.password)}
          {...register('password')}
        />
        <div className="text-right">
          <Link
            to="/forgot-password"
            state={state}
            className="text-xs font-medium text-gold-dark underline-offset-4 hover:underline"
          >
            {t('login.forgot')}
          </Link>
        </div>
      </div>
      <FormAlert>{login.error && apiErrorText(login.error)}</FormAlert>
      <Button type="submit" size="lg" fullWidth loading={login.isPending}>
        {t('login.submit')}
      </Button>
    </form>
  );
}
