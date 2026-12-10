import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { BadgeCheck, KeyRound, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { ChangePhoneModal } from '@/components/account/ChangePhoneModal';
import { PageTitle, SectionCard } from '@/components/account/OrderBits';
import { FormAlert } from '@/components/auth/FormAlert';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { site } from '@/config/site';
import { changePassword, hasPassword, updateProfile } from '@/features/auth/authApi';
import { accountSchema, changePasswordSchema, GENDERS } from '@/features/auth/schemas';
import { setSessionUser, useAuth } from '@/features/auth/session';
import { cn } from '@/utils/cn';

function PersonalDetails({ user }) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      name: user.name ?? '',
      email: user.email ?? '',
      gender: user.gender ?? '',
      birthday: user.birthday ?? '',
    },
  });
  const gender = useWatch({ control, name: 'gender' });
  const save = useMutation({
    mutationFn: (values) => updateProfile(user.id, values),
    onSuccess: ({ data }, values) => {
      setSessionUser(data);
      reset(values);
      toast.success('Profile updated');
    },
  });
  const google = user.provider === 'google';

  return (
    <SectionCard title="Personal details">
      <form onSubmit={handleSubmit((values) => save.mutate(values))} noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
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
            readOnly={google}
            hint={
              google ? 'Linked to your Google account.' : 'For order confirmations and invoices.'
            }
            error={errors.email?.message}
            {...register('email')}
          />
          <fieldset>
            <legend className="mb-1.5 text-xs font-medium tracking-wide text-ink">
              Gender (optional)
            </legend>
            <div className="flex flex-wrap gap-2">
              {GENDERS.map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    'inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-xs transition-colors',
                    gender === option.value
                      ? 'border-primary bg-primary text-cream'
                      : 'border-line bg-white text-ink hover:border-ink',
                  )}
                >
                  <input
                    type="radio"
                    value={option.value}
                    className="sr-only"
                    {...register('gender')}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
          <Input
            label="Birthday (optional)"
            type="date"
            hint="We'll send you a little something on your birthday."
            error={errors.birthday?.message}
            {...register('birthday')}
          />
        </div>
        <FormAlert className="mt-5">{save.error?.message}</FormAlert>
        <div className="mt-6 flex justify-end gap-3">
          {isDirty && (
            <Button type="button" variant="ghost" onClick={() => reset()}>
              Discard
            </Button>
          )}
          <Button type="submit" disabled={!isDirty} loading={save.isPending}>
            Save changes
          </Button>
        </div>
      </form>
    </SectionCard>
  );
}

function PasswordForm({ user, firstTime, onDone }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current: '', password: '', confirm: '' },
    mode: 'onTouched',
  });
  const password = useWatch({ control, name: 'password' });
  const change = useMutation({
    mutationFn: ({ current, password: next }) =>
      changePassword(user.id, { current, password: next }),
    onSuccess: () => {
      toast.success(
        firstTime ? 'Password set. You can now log in with email.' : 'Password changed',
      );
      onDone();
    },
  });

  return (
    <form
      onSubmit={handleSubmit((values) => change.mutate(values))}
      noValidate
      className="mt-5 grid gap-5 border-t border-line pt-5 sm:grid-cols-2"
    >
      {!firstTime && (
        <PasswordInput
          label="Current password"
          autoComplete="current-password"
          className="sm:col-span-2 sm:max-w-[calc(50%-0.625rem)]"
          {...register('current')}
        />
      )}
      <div className="space-y-2.5">
        <PasswordInput
          label="New password"
          autoComplete="new-password"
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
      <FormAlert className="sm:col-span-2">{change.error?.message}</FormAlert>
      <div className="flex justify-end gap-3 sm:col-span-2">
        <Button type="button" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={change.isPending}>
          {firstTime ? 'Set password' : 'Update password'}
        </Button>
      </div>
    </form>
  );
}

function Row({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-cream text-gold-dark">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink">{title}</p>
        <div className="mt-0.5 text-sm text-muted">{children}</div>
      </div>
      {action}
    </div>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [withPassword, setWithPassword] = useState(() => hasPassword(user.id));

  return (
    <div className="space-y-6">
      <PageTitle title="Profile & security">Keep your details up to date.</PageTitle>

      <PersonalDetails user={user} />

      <SectionCard title="Login & security">
        <div className="space-y-6">
          <Row
            icon={Smartphone}
            title="Mobile number"
            action={
              <Button variant="outline" size="sm" onClick={() => setPhoneOpen(true)}>
                {user.phone ? 'Change' : 'Add'}
              </Button>
            }
          >
            {user.phone ? (
              <span className="inline-flex items-center gap-2">
                +91 {user.phone}
                <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                  <BadgeCheck className="size-3.5" /> Verified
                </span>
              </span>
            ) : (
              'Add a number to log in with OTP and get delivery updates.'
            )}
          </Row>

          <div className="border-t border-line pt-6">
            <Row
              icon={KeyRound}
              title="Password"
              action={
                !passwordOpen && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPasswordOpen(true)}
                    disabled={!withPassword && !user.email}
                  >
                    {withPassword ? 'Change' : 'Set password'}
                  </Button>
                )
              }
            >
              {withPassword
                ? 'Log in with your email and password.'
                : user.email
                  ? 'Set a password to also log in with your email.'
                  : 'Add an email above to set a password.'}
            </Row>
            {passwordOpen && (
              <PasswordForm
                user={user}
                firstTime={!withPassword}
                onDone={() => {
                  setPasswordOpen(false);
                  setWithPassword(hasPassword(user.id));
                }}
              />
            )}
          </div>
        </div>
      </SectionCard>

      <section className="border border-line bg-white/60 p-5 sm:p-6">
        <p className="text-sm font-medium text-ink">Delete account</p>
        <p className="mt-1 text-sm text-muted">
          Want your account and personal data removed? Message us on{' '}
          <a
            href={site.whatsappLink('Hi! Please delete my Vastranchal account and personal data.')}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-ink underline underline-offset-2 hover:text-gold-dark"
          >
            WhatsApp
          </a>{' '}
          and we&apos;ll take care of it within 7 days.
        </p>
      </section>

      <ChangePhoneModal user={user} open={phoneOpen} onOpenChange={setPhoneOpen} />
    </div>
  );
}
