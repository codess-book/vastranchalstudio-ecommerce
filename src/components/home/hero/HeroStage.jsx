import { cn } from '@/utils/cn';

/**
 * The lit wall at the top of the home page. It slides up under the transparent
 * header. A fine gold jaali covers the wall, strongest at the edges and fading
 * away behind the portrait, with paper grain over it. All still images: they
 * cost nothing while the hero moves.
 */
export function HeroStage({ children, className, ...rest }) {
  return (
    <section
      className={cn('relative -mt-16 overflow-hidden bg-cream-dark text-ink lg:-mt-20', className)}
      {...rest}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#fffaf2,rgb(248_243_236/0.75)_45%,transparent_80%)]" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-jaal opacity-35 [mask-image:radial-gradient(ellipse_70%_75%_at_50%_45%,transparent_35%,#000_95%)]"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-grain opacity-40" />
      {children}
    </section>
  );
}
