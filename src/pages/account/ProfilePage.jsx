import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { BadgeCheck, KeyRound, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { PageTitle, SectionCard } from '@/components/account/OrderBits';
import { FormAlert } from '@/components/auth/FormAlert';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { site } from '@/config/site';
import { changePassword, updateProfile } from '@/features/auth/authApi';
import { accountSchema, changePasswordSchema, cleanPhone, GENDERS } from '@/features/auth/schemas';
import { setSessionUser, useAuth } from '@/features/auth/session';
import { apiErrorText, errorText } from '@/i18n';
import { cn } from '@/utils/cn';

const detailsOf = (user) => ({
  name: user.name ?? '',
  phone: user.phone ?? '',
  gender: user.gender ?? '',
  birthday: user.birthday ?? '',
});

function PersonalDetails({ user }) {
  const { t } = useTranslation('account');
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty },
  } = useForm({ resolver: zodResolver(accountSchema), defaultValues: detailsOf(user) });
  const gender = useWatch({ control, name: 'gender' });
  const save = useMutation({
    mutationFn: ({ gender: value, ...rest }) => updateProfile({ ...rest, gender: value || null }),
    onSuccess: (updated) => {
      setSessionUser(updated);
      reset(detailsOf(updated));
      toast.success(t('profile.saved'));
    },
  });
  const phone = register('phone');

  return (
    <SectionCard title={t('profile.details')}>
      <form onSubmit={handleSubmit((values) => save.mutate(values))} noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label={t('fields.name')}
            autoComplete="name"
            error={errorText(errors.name)}
            {...register('name')}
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
          <fieldset>
            <legend className="mb-1.5 text-xs font-medium tracking-wide text-ink">
              {t('profile.gender')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {GENDERS.map((value) => (
                <label
                  key={value}
                  className={cn(
                    'inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-xs transition-colors',
                    gender === value
                      ? 'border-primary bg-primary text-cream'
                      : 'border-line bg-white text-ink hover:border-ink',
                  )}
                >
                  <input type="radio" value={value} className="sr-only" {...register('gender')} />
                  {t(`profile.genders.${value}`)}
                </label>
              ))}
            </div>
          </fieldset>
          <Input
            label={t('profile.birthday')}
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            hint={t('profile.birthdayHint')}
            error={errorText(errors.birthday)}
            {...register('birthday')}
          />
        </div>
        <FormAlert className="mt-5">{save.error && apiErrorText(save.error)}</FormAlert>
        <div className="mt-6 flex justify-end gap-3">
          {isDirty && (
            <Button type="button" variant="ghost" onClick={() => reset()}>
              {t('profile.discard')}
            </Button>
          )}
          <Button type="submit" disabled={!isDirty} loading={save.isPending}>
            {t('profile.save')}
          </Button>
        </div>
      </form>
    </SectionCard>
  );
}

function PasswordForm({ firstTime, onDone }) {
  const { t } = useTranslation('account');
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current: '', password: '', confirm: '' },
    mode: 'onTouched',
  });
  const password = useWatch({ control, name: 'password' });
  const change = useMutation({
    mutationFn: ({ current, password: next }) =>
      changePassword(firstTime ? { password: next } : { current, password: next }),
    onSuccess: (updated) => {
      setSessionUser(updated);
      toast.success(t(firstTime ? 'profile.passwordSet' : 'profile.passwordChanged'));
      onDone();
    },
    onError: (error) => {
      if (error.field === 'current' || error.field === 'password') {
        setError(error.field, { message: apiErrorText(error) });
      }
    },
  });
  const formError =
    change.error && !['current', 'password'].includes(change.error.field) && change.error;

  return (
    <form
      onSubmit={handleSubmit((values) => change.mutate(values))}
      noValidate
      className="mt-5 grid gap-5 border-t border-line pt-5 sm:grid-cols-2"
    >
      {!firstTime && (
        <PasswordInput
          label={t('fields.currentPassword')}
          autoComplete="current-password"
          className="sm:col-span-2 sm:max-w-[calc(50%-0.625rem)]"
          error={errorText(errors.current)}
          {...register('current')}
        />
      )}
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
      <FormAlert className="sm:col-span-2">{formError && apiErrorText(formError)}</FormAlert>
      <div className="flex justify-end gap-3 sm:col-span-2">
        <Button type="button" variant="ghost" onClick={onDone}>
          {t('profile.cancel')}
        </Button>
        <Button type="submit" loading={change.isPending}>
          {t(firstTime ? 'profile.setPassword' : 'profile.updatePassword')}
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
        <div className="mt-0.5 text-sm break-words text-muted">{children}</div>
      </div>
      {action}
    </div>
  );
}

export default function ProfilePage() {
  const { t } = useTranslation('account');
  const { user } = useAuth();
  const [passwordOpen, setPasswordOpen] = useState(false);

  return (
    <div className="space-y-6">
      <PageTitle title={t('profile.title')}>{t('profile.text')}</PageTitle>

      <PersonalDetails key={user.id} user={user} />

      <SectionCard title={t('profile.security')}>
        <div className="space-y-6">
          <Row icon={Mail} title={t('fields.email')}>
            <span className="inline-flex flex-wrap items-center gap-2 text-ink">
              {user.email}
              {user.emailVerified && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                  <BadgeCheck className="size-3.5" /> {t('verify.confirmed')}
                </span>
              )}
            </span>
            <span className="mt-0.5 block text-xs">
              {user.hasGoogle ? t('profile.emailGoogle') : t('profile.emailFixed')}
            </span>
          </Row>

          <div className="border-t border-line pt-6">
            <Row
              icon={KeyRound}
              title={t('fields.password')}
              action={
                !passwordOpen && (
                  <Button variant="outline" size="sm" onClick={() => setPasswordOpen(true)}>
                    {t(user.hasPassword ? 'profile.change' : 'profile.setPassword')}
                  </Button>
                )
              }
            >
              {t(user.hasPassword ? 'profile.passwordOn' : 'profile.passwordOff')}
            </Row>
            {passwordOpen && (
              <PasswordForm firstTime={!user.hasPassword} onDone={() => setPasswordOpen(false)} />
            )}
          </div>
        </div>
      </SectionCard>

      <section className="border border-line bg-white/60 p-5 sm:p-6">
        <p className="text-sm font-medium text-ink">{t('profile.deleteTitle')}</p>
        <p className="mt-1 text-sm text-muted">
          {t('profile.deleteText')}{' '}
          <a
            href={site.whatsappLink('Hi! Please delete my Vastranchal account and personal data.')}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-ink underline underline-offset-2 hover:text-gold-dark"
          >
            {t('profile.deleteLink')}
          </a>
        </p>
      </section>
    </div>
  );
}
