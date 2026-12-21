import { cn } from '@/utils/cn';

/** The lit wall at the top of the home page. It slides up under the transparent header. */
export function HeroStage({ children, className, ...rest }) {
  return (
    <section
      className={cn('relative -mt-16 overflow-hidden bg-cream-dark text-ink lg:-mt-20', className)}
      {...rest}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#fffaf2,rgb(248_243_236/0.75)_45%,transparent_80%)]" />
      {children}
    </section>
  );
}
