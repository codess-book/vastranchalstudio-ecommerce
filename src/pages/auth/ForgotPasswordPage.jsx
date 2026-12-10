import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { m } from 'motion/react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { AuthHeading } from '@/components/auth/AuthHeading';
import { FormAlert } from '@/components/auth/FormAlert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { requestPasswordReset } from '@/features/auth/authApi';
import { forgotSchema } from '@/features/auth/schemas';

export default function ForgotPasswordPage() {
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
      to="/login?method=email"
      state={state}
      className="mt-8 inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-muted uppercase hover:text-ink"
    >
      <ArrowLeft className="size-4" /> Back to log in
    </Link>
  );

  if (send.isSuccess) {
    return (
      <m.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <span className="grid size-14 place-items-center rounded-full bg-gold/10">
          <MailCheck className="size-6 text-gold-dark" />
        </span>
        <h1 className="mt-6 font-serif text-4xl font-light text-ink">Check your inbox</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          If an account exists for{' '}
          <span className="font-medium text-ink">{getValues('email')}</span>, you&apos;ll get a link
          to reset your password. It&apos;s valid for 30 minutes. Do check your spam folder too.
        </p>
        {import.meta.env.DEV && (
          <Link
            to="/reset-password?token=demo"
            className="mt-6 block border border-dashed border-gold/60 bg-gold/5 px-3 py-2 text-xs text-gold-dark"
          >
            Demo mode: open the reset link →
          </Link>
        )}
        <Button variant="outline" fullWidth className="mt-6" onClick={() => send.reset()}>
          Use a different email
        </Button>
        {backToLogin}
      </m.div>
    );
  }

  return (
    <>
      <AuthHeading eyebrow="Account help" title="Forgot your password?">
        Enter the email you signed up with and we&apos;ll send you a link to set a new one.
      </AuthHeading>
      <form
        onSubmit={handleSubmit((values) => send.mutate(values))}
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
        <FormAlert>{send.error?.message}</FormAlert>
        <Button type="submit" size="lg" fullWidth loading={send.isPending}>
          Send reset link
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Signed up with your mobile number?{' '}
        <Link
          to="/login"
          state={state}
          className="font-medium text-gold-dark underline-offset-4 hover:underline"
        >
          Log in with OTP
        </Link>
      </p>
      {backToLogin}
    </>
  );
}
