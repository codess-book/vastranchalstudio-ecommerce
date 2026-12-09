import { cn } from '@/utils/cn';

/** Page-width wrapper: same side padding and max width on every page. */
export function Container({ as: Component = 'div', className, children }) {
  return (
    <Component className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)}>
      {children}
    </Component>
  );
}
