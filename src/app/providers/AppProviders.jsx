import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import { Toaster } from 'sonner';
import { QueryProvider } from './QueryProvider';

// Every app-wide provider is composed here (query, auth, cart, toasts...).
export function AppProviders({ children }) {
  return (
    <QueryProvider>
      {/*
        LazyMotion + `m` components load only the animation features we use
        (smaller bundle). reducedMotion="user" turns movement off for people
        who disabled animations in their OS settings.
      */}
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </LazyMotion>
      <Toaster
        position="top-center"
        toastOptions={{
          classNames: {
            toast: 'rounded-none! border-line! font-sans! shadow-soft!',
            title: 'text-ink! text-sm!',
            description: 'text-muted!',
          },
        }}
      />
    </QueryProvider>
  );
}
