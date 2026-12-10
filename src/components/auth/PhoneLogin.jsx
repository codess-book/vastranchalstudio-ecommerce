import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, PencilLine } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FormAlert } from '@/components/auth/FormAlert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { OtpInput } from '@/components/ui/OtpInput';
import {
  DEMO_OTP,
  OTP_RESEND_SECONDS,
  requestOtp,
  updateProfile,
  verifyOtp,
} from '@/features/auth/authApi';
import { cleanPhone, phoneSchema, profileSchema } from '@/features/auth/schemas';
import { useSignIn } from '@/features/auth/useSignIn';

const slide = {
  initial: { opacity: 0, x: 24 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -24 },
  transition: { duration: 0.25 },
};

const pretty = (phone) => `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;

/**
 * Mobile number -> OTP -> (first time only) name. One account per number;
 * a new number creates the account, so there's no separate sign-up.
 */
export function PhoneLogin({ onStepChange }) {
  const [phone, setPhoneState] = useState(null);
  const [newUser, setNewUserState] = useState(null);
  // The page hides the other login options once an OTP is on its way.
  const setPhone = (value) => {
    setPhoneState(value);
    onStepChange?.(value ? 'otp' : 'phone');
  };
  const setNewUser = (user) => {
    setNewUserState(user);
    onStepChange?.('profile');
  };
  const signIn = useSignIn();

  return (
    <AnimatePresence mode="wait" initial={false}>
      {newUser ? (
        <m.div key="profile" {...slide}>
          <ProfileStep user={newUser} onDone={(user) => signIn(user, { isNew: true })} />
        </m.div>
      ) : phone ? (
        <m.div key="otp" {...slide}>
          <OtpStep
            phone={phone}
            onEdit={() => setPhone(null)}
            onVerified={({ user, isNewUser }) => (isNewUser ? setNewUser(user) : signIn(user))}
          />
        </m.div>
      ) : (
        <m.div key="phone" {...slide}>
          <PhoneStep onSent={setPhone} />
        </m.div>
      )}
    </AnimatePresence>
  );
}

function PhoneStep({ onSent }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(phoneSchema), defaultValues: { phone: '' } });
  const send = useMutation({
    mutationFn: ({ phone }) => requestOtp(phone),
    onSuccess: ({ data }) => onSent(data.phone),
  });
  const field = register('phone');

  return (
    <form onSubmit={handleSubmit((values) => send.mutate(values))} noValidate className="space-y-5">
      <Input
        label="Mobile number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        autoFocus
        placeholder="10-digit mobile number"
        leftIcon={<span className="text-[15px] text-ink">+91</span>}
        inputClassName="pl-13"
        error={errors.phone?.message}
        hint="We'll send a 6-digit code by SMS."
        {...field}
        onChange={(event) => {
          event.target.value = cleanPhone(event.target.value);
          field.onChange(event);
        }}
      />
      <FormAlert>{send.error?.message}</FormAlert>
      <Button type="submit" size="lg" fullWidth loading={send.isPending}>
        Get OTP <ArrowRight className="size-4" />
      </Button>
    </form>
  );
}

function OtpStep({ phone, onEdit, onVerified }) {
  const [code, setCode] = useState('');
  const [resendAt, setResendAt] = useState(() => Date.now() + OTP_RESEND_SECONDS * 1000);
  const [now, setNow] = useState(() => Date.now());
  const secondsLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const verify = useMutation({
    mutationFn: (value) => verifyOtp(phone, value),
    onSuccess: ({ data }) => onVerified(data),
    onError: () => setCode(''),
  });
  const resend = useMutation({
    mutationFn: () => requestOtp(phone),
    onSuccess: ({ data }) => {
      verify.reset();
      setCode('');
      setResendAt(Date.now() + data.resendIn * 1000);
      setNow(Date.now());
    },
  });

  const change = (value) => {
    setCode(value);
    if (verify.isError) verify.reset();
    // Submit as soon as the last digit lands (also catches SMS autofill).
    if (value.length === 6) verify.mutate(value);
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (code.length === 6) verify.mutate(code);
      }}
      className="space-y-6"
    >
      <div>
        <p className="text-sm text-muted">Enter the 6-digit code sent to</p>
        <p className="mt-1 flex items-center gap-3 text-[15px] font-medium text-ink">
          {pretty(phone)}
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1 text-xs font-medium tracking-wide text-gold-dark hover:text-ink"
          >
            <PencilLine className="size-3.5" /> Edit
          </button>
        </p>
      </div>

      <OtpInput
        value={code}
        onChange={change}
        autoFocus
        disabled={verify.isPending}
        error={verify.error?.message}
      />

      {import.meta.env.DEV && (
        <p className="border border-dashed border-gold/60 bg-gold/5 px-3 py-2 text-xs text-gold-dark">
          Demo mode: use code <strong className="tracking-widest">{DEMO_OTP}</strong>
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        fullWidth
        loading={verify.isPending}
        disabled={code.length < 6}
      >
        Verify &amp; continue
      </Button>

      <p className="text-center text-sm text-muted">
        Didn&apos;t get the code?{' '}
        {secondsLeft > 0 ? (
          <span>
            Resend in{' '}
            <span className="font-medium text-ink tabular-nums">
              0:{String(secondsLeft).padStart(2, '0')}
            </span>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => resend.mutate()}
            disabled={resend.isPending}
            className="font-medium text-gold-dark underline-offset-4 hover:underline disabled:opacity-60"
          >
            {resend.isPending ? 'Sending…' : 'Resend OTP'}
          </button>
        )}
      </p>
    </form>
  );
}

function ProfileStep({ user, onDone }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: '', email: '' } });
  const save = useMutation({
    mutationFn: (values) => updateProfile(user.id, values),
    onSuccess: ({ data }) => onDone(data),
  });

  return (
    <form onSubmit={handleSubmit((values) => save.mutate(values))} noValidate className="space-y-5">
      <div>
        <p className="text-[11px] font-medium tracking-[0.3em] text-gold-dark uppercase">
          Number verified
        </p>
        <h2 className="mt-2 font-serif text-2xl text-ink">Almost there, tell us your name</h2>
      </div>
      <Input
        label="Full name"
        autoComplete="name"
        autoFocus
        error={errors.name?.message}
        {...register('name')}
      />
      <Input
        label="Email (optional)"
        type="email"
        autoComplete="email"
        hint="For order confirmations and invoices."
        error={errors.email?.message}
        {...register('email')}
      />
      <FormAlert>{save.error?.message}</FormAlert>
      <Button type="submit" size="lg" fullWidth loading={save.isPending}>
        Create my account
      </Button>
    </form>
  );
}
