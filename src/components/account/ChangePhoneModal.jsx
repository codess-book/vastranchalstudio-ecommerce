import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { FormAlert } from '@/components/auth/FormAlert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { OtpInput } from '@/components/ui/OtpInput';
import { confirmPhoneChange, DEMO_OTP, requestPhoneChange } from '@/features/auth/authApi';
import { cleanPhone, phoneField } from '@/features/auth/schemas';
import { setSessionUser } from '@/features/auth/session';

/** New number -> OTP sent to that number -> saved. Unmounts (resets) on close. */
function ChangePhoneFlow({ user, onDone }) {
  const [phone, setPhone] = useState('');
  const [sentTo, setSentTo] = useState(null);
  const [code, setCode] = useState('');
  const [touched, setTouched] = useState(false);
  const valid = phoneField.safeParse(phone).success;

  const send = useMutation({
    mutationFn: () => requestPhoneChange(user.id, phone),
    onSuccess: ({ data }) => setSentTo(data.phone),
  });
  const verify = useMutation({
    mutationFn: (value) => confirmPhoneChange(user.id, sentTo, value),
    onSuccess: ({ data }) => {
      setSessionUser(data);
      toast.success('Mobile number updated');
      onDone();
    },
    onError: () => setCode(''),
  });

  if (sentTo) {
    return (
      <div className="space-y-5">
        <p className="text-sm text-muted">
          Enter the code sent to <span className="font-medium text-ink">+91 {sentTo}</span>.{' '}
          <button
            type="button"
            onClick={() => setSentTo(null)}
            className="font-medium text-gold-dark hover:text-ink"
          >
            Change
          </button>
        </p>
        <OtpInput
          value={code}
          autoFocus
          disabled={verify.isPending}
          error={verify.error?.message}
          onChange={(value) => {
            setCode(value);
            if (verify.isError) verify.reset();
            if (value.length === 6) verify.mutate(value);
          }}
        />
        {import.meta.env.DEV && (
          <p className="border border-dashed border-gold/60 bg-gold/5 px-3 py-2 text-xs text-gold-dark">
            Demo mode: use code <strong className="tracking-widest">{DEMO_OTP}</strong>
          </p>
        )}
        <Button
          fullWidth
          size="lg"
          loading={verify.isPending}
          disabled={code.length < 6}
          onClick={() => verify.mutate(code)}
        >
          Verify &amp; save
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        setTouched(true);
        if (valid && phone !== user.phone) send.mutate();
      }}
    >
      <Input
        label="New mobile number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        autoFocus
        leftIcon={<span className="text-[15px] text-ink">+91</span>}
        inputClassName="pl-13"
        value={phone}
        onChange={(event) => setPhone(cleanPhone(event.target.value))}
        error={
          touched &&
          (!valid
            ? 'Enter a valid 10-digit mobile number.'
            : phone === user.phone
              ? 'This is already your number.'
              : undefined)
        }
        hint="We'll send a code to this number to confirm it's yours."
      />
      <FormAlert>{send.error?.message}</FormAlert>
      <Button type="submit" fullWidth size="lg" loading={send.isPending}>
        Send OTP
      </Button>
    </form>
  );
}

export function ChangePhoneModal({ user, open, onOpenChange }) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={user.phone ? 'Change mobile number' : 'Add mobile number'}
      description="Used to log in and for delivery updates."
    >
      {open && <ChangePhoneFlow user={user} onDone={() => onOpenChange(false)} />}
    </Modal>
  );
}
