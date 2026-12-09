import { useId } from 'react';
import { cn } from '@/utils/cn';

/**
 * Text input with label, hint and error. Works with react-hook-form:
 * spread `register('email')` onto it (React 19 passes `ref` as a prop).
 */
export function Input({
  label,
  hint,
  error,
  leftIcon,
  rightSlot,
  id,
  className,
  inputClassName,
  ...props
}) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium tracking-wide text-ink">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3.5 text-muted [&>svg]:size-4.5">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-12 w-full border bg-white px-4 text-[15px] text-ink placeholder:text-muted/70',
            'transition-colors outline-none focus:border-primary',
            error ? 'border-danger' : 'border-line hover:border-muted/50',
            leftIcon && 'pl-10',
            rightSlot && 'pr-12',
            'disabled:cursor-not-allowed disabled:bg-cream-dark',
            inputClassName,
          )}
          {...props}
        />
        {rightSlot && <span className="absolute right-2">{rightSlot}</span>}
      </div>
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${inputId}-hint`} className="text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
