import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2, LinkIcon } from 'lucide-react';
import { m } from 'motion/react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router';
import { AuthHeading } from '@/components/auth/AuthHeading';
import { FormAlert } from '@/components/auth/FormAlert';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { Button } from '@/components/ui/Button';
import { resetPassword } from '@/features/auth/authApi';
import { resetSchema } from '@/features/auth/schemas';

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

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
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
  const reset = useMutation({ mutationFn: resetPassword });

  if (!token) {
    return (
      <Result
        icon={LinkIcon}
        title="This link has expired"
        action={
          <Button as={Link} to="/forgot-password" size="lg" fullWidth>
            Request a new link
          </Button>
        }
      >
        Reset links work once and only for 30 minutes. Request a fresh one and we&apos;ll email it
        right away.
      </Result>
    );
  }

  if (reset.isSuccess) {
    return (
      <Result
        icon={CheckCircle2}
        title="Password updated"
        action={
          <Button as={Link} to="/login?method=email" size="lg" fullWidth>
            Log in
          </Button>
        }
      >
        You can now log in with your new password. For your security, we&apos;ve logged you out on
        other devices.
      </Result>
    );
  }

  return (
    <>
      <AuthHeading eyebrow="Account help" title="Set a new password">
        Choose something you haven&apos;t used here before.
      </AuthHeading>
      <form
        onSubmit={handleSubmit(({ password: value }) => reset.mutate({ token, password: value }))}
        noValidate
        className="space-y-5"
      >
        <div className="space-y-2.5">
          <PasswordInput
            label="New password"
            autoComplete="new-password"
            autoFocus
            hint="At least 8 characters, with a letter and a number."
            error={errors.password?.message}
            {...register('password')}
          />
          <PasswordStrength password={password} />
        </div>
        <PasswordInput
          label="Confirm new password"
          autoComplete="new-password"
          error={errors.confirm?.message}
          {...register('confirm')}
        />
        <FormAlert>{reset.error?.message}</FormAlert>
        <Button type="submit" size="lg" fullWidth loading={reset.isPending}>
          Update password
        </Button>
      </form>
    </>
  );
}
