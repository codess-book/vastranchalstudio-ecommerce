import { Mail, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { AuthHeading, LegalNote } from '@/components/auth/AuthHeading';
import { EmailLogin } from '@/components/auth/EmailLogin';
import { AuthDivider, GoogleButton } from '@/components/auth/GoogleButton';
import { PhoneLogin } from '@/components/auth/PhoneLogin';
import { useSignIn } from '@/features/auth/useSignIn';
import { cn } from '@/utils/cn';

const METHODS = [
  { value: 'phone', label: 'Mobile number', icon: Smartphone },
  { value: 'email', label: 'Email', icon: Mail },
];

export default function LoginPage() {
  const { state } = useLocation();
  const [params, setParams] = useSearchParams();
  const method = params.get('method') === 'email' ? 'email' : 'phone';
  const signIn = useSignIn();
  const [phoneStep, setPhoneStep] = useState('phone');
  // Mid-OTP: just the code, no tabs or Google to distract.
  const focused = method === 'phone' && phoneStep !== 'phone';
  const fromCheckout = state?.from?.startsWith('/checkout');

  const choose = (value) =>
    setParams(value === 'phone' ? {} : { method: value }, { replace: true, state });

  return (
    <>
      <AuthHeading
        eyebrow={fromCheckout ? 'One quick step' : 'Welcome'}
        title={fromCheckout ? 'Log in to place your order' : 'Log in or sign up'}
      >
        {fromCheckout
          ? 'Your bag is saved. Verify your number to track this order and get delivery updates.'
          : 'Track orders, save your wishlist and check out faster.'}
      </AuthHeading>

      {!focused && (
        <div
          role="tablist"
          aria-label="Log in with"
          className="mb-7 grid grid-cols-2 border border-line bg-white p-1"
        >
          {METHODS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={method === value}
              onClick={() => choose(value)}
              className={cn(
                'flex h-10 items-center justify-center gap-2 text-xs font-medium tracking-[0.15em] uppercase transition-colors',
                method === value ? 'bg-primary text-white' : 'text-muted hover:text-ink',
              )}
            >
              <Icon className="size-4" />
              {label}
            </button>
          ))}
        </div>
      )}

      <div role="tabpanel">
        {method === 'phone' ? <PhoneLogin onStepChange={setPhoneStep} /> : <EmailLogin />}
      </div>

      {!focused && (
        <>
          <div className="my-7">
            <AuthDivider />
          </div>
          <GoogleButton
            onSuccess={(user) => signIn(user)}
            onError={(error) => toast.error(error.message)}
          />
          <p className="mt-8 text-center text-sm text-muted">
            {method === 'phone' ? (
              <>New here? Just enter your number and we&apos;ll create your account.</>
            ) : (
              <>
                New to Vastranchal?{' '}
                <Link
                  to="/register"
                  state={state}
                  className="font-medium text-gold-dark underline-offset-4 hover:underline"
                >
                  Create an account
                </Link>
              </>
            )}
          </p>
        </>
      )}
      <div className="mt-6">
        <LegalNote />
      </div>
    </>
  );
}
