import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { FormAlert } from '@/components/auth/FormAlert';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { loginWithPassword } from '@/features/auth/authApi';
import { loginSchema } from '@/features/auth/schemas';
import { useSignIn } from '@/features/auth/useSignIn';

export function EmailLogin() {
  const { state } = useLocation();
  const signIn = useSignIn();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });
  const login = useMutation({
    mutationFn: loginWithPassword,
    onSuccess: ({ data }) => signIn(data),
  });

  return (
    <form
      onSubmit={handleSubmit((values) => login.mutate(values))}
      noValidate
      className="space-y-5"
    >
      <Input
        label="Email address"
        type="email"
        autoComplete="email"
        autoFocus
        error={errors.email?.message}
        {...register('email')}
      />
      <div className="space-y-2">
        <PasswordInput
          label="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <div className="text-right">
          <Link
            to="/forgot-password"
            state={state}
            className="text-xs font-medium text-gold-dark underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>
      </div>
      {import.meta.env.DEV && (
        <p className="border border-dashed border-gold/60 bg-gold/5 px-3 py-2 text-xs text-gold-dark">
          Demo account: <strong>demo@vastranchal.in</strong> / <strong>Demo@1234</strong>
        </p>
      )}
      <FormAlert>{login.error?.message}</FormAlert>
      <Button type="submit" size="lg" fullWidth loading={login.isPending}>
        Log in
      </Button>
    </form>
  );
}
