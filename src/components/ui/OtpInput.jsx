import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';

/**
 * One box per digit. Supports typing, backspace, arrow keys, pasting the
 * whole code, and SMS autofill on phones (autocomplete="one-time-code").
 */
export function OtpInput({ length = 6, value = '', onChange, error, autoFocus, disabled }) {
  const { t } = useTranslation();
  const refs = useRef([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');

  const focus = (index) => refs.current[Math.max(0, Math.min(length - 1, index))]?.focus();

  const setAt = (index, digit) => {
    const next = digits.slice();
    next[index] = digit;
    onChange(next.join('').slice(0, length));
  };

  const handleChange = (index, raw) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) return;
    // Autofill / paste into one box delivers several digits at once.
    if (clean.length > 1) {
      const merged = (digits.slice(0, index).join('') + clean).slice(0, length);
      onChange(merged);
      focus(merged.length);
      return;
    }
    setAt(index, clean);
    focus(index + 1);
  };

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      if (digits[index]) setAt(index, '');
      else if (index > 0) {
        setAt(index - 1, '');
        focus(index - 1);
      }
    } else if (event.key === 'ArrowLeft') focus(index - 1);
    else if (event.key === 'ArrowRight') focus(index + 1);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2 sm:gap-3" role="group" aria-label={t('ui.otp')}>
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (refs.current[index] = el)}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onFocus={(e) => e.target.select()}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={length}
            autoFocus={autoFocus && index === 0}
            disabled={disabled}
            aria-label={`Digit ${index + 1}`}
            aria-invalid={error ? true : undefined}
            className={cn(
              'size-12 border bg-white text-center text-xl font-medium text-ink sm:size-13',
              'transition-colors outline-none focus:border-primary',
              error ? 'border-danger' : digit ? 'border-ink/40' : 'border-line',
            )}
          />
        ))}
      </div>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
