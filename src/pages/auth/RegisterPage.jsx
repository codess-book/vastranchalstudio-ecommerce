import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { toast } from 'sonner';
import { AuthHeading } from '@/components/auth/AuthHeading';
import { FormAlert } from '@/components/auth/FormAlert';
import { AuthDivider, GoogleButton } from '@/components/auth/GoogleButton';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
import { register as registerAccount } from '@/features/auth/authApi';
import { cleanPhone, registerSchema } from '@/features/auth/schemas';
import { useSignIn } from '@/features/auth/useSignIn';

export default function RegisterPage() {
  const { state } = useLocation();
  const signIn = useSignIn();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', phone: '', password: '', terms: false },
    mode: 'onTouched',
  });
  const password = useWatch({ control, name: 'password' });
  const create = useMutation({
    mutationFn: ({ terms: _terms, ...values }) => registerAccount(values),
    onSuccess: ({ data }) => signIn(data, { isNew: true }),
  });
  const phone = register('phone');

  return (
    <>
      <AuthHeading eyebrow="Join the circle" title="Create your account">
        Already have one?{' '}
        <Link
          to="/login?method=email"
          state={state}
          className="font-medium text-gold-dark underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </AuthHeading>

      <GoogleButton
        onSuccess={(user) => signIn(user, { isNew: true })}
        onError={(error) => toast.error(error.message)}
      />
      <div className="my-7">
        <AuthDivider>or with email</AuthDivider>
      </div>

      <form
        onSubmit={handleSubmit((values) => create.mutate(values))}
        noValidate
        className="space-y-5"
      >
        <Input
          label="Full name"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Mobile number"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          leftIcon={<span className="text-[15px] text-ink">+91</span>}
          inputClassName="pl-13"
          hint="For delivery updates. Never shared."
          error={errors.phone?.message}
          {...phone}
          onChange={(event) => {
            event.target.value = cleanPhone(event.target.value);
            phone.onChange(event);
          }}
        />
        <div className="space-y-2.5">
          <PasswordInput
            label="Password"
            autoComplete="new-password"
            hint="At least 8 characters, with a letter and a number."
            error={errors.password?.message}
            {...register('password')}
          />
          <PasswordStrength password={password} />
        </div>
        <div>
          <Checkbox
            label={
              <span className="text-[13px] text-muted">
                I agree to the{' '}
                <Link to="/pages/terms" className="text-ink underline underline-offset-2">
                  Terms of Use
                </Link>{' '}
                and{' '}
                <Link to="/pages/privacy" className="text-ink underline underline-offset-2">
                  Privacy Policy
                </Link>
              </span>
            }
            aria-invalid={errors.terms ? true : undefined}
            {...register('terms')}
          />
          {errors.terms && (
            <p role="alert" className="mt-1.5 text-xs text-danger">
              {errors.terms.message}
            </p>
          )}
        </div>
        <FormAlert>{create.error?.message}</FormAlert>
        <Button type="submit" size="lg" fullWidth loading={create.isPending}>
          Create account
        </Button>
      </form>
    </>
  );
}
