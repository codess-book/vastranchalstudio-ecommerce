import { passwordStrength } from '@/features/auth/schemas';
import { cn } from '@/utils/cn';

const LEVELS = [
  null,
  { label: 'Weak', color: 'bg-danger', text: 'text-danger' },
  { label: 'Fair', color: 'bg-gold', text: 'text-gold-dark' },
  { label: 'Good', color: 'bg-success/70', text: 'text-success' },
  { label: 'Strong', color: 'bg-success', text: 'text-success' },
];

/** Four-segment meter under the password field. */
export function PasswordStrength({ password }) {
  const score = passwordStrength(password);
  if (!score) return null;
  const level = LEVELS[score];
  return (
    <div className="flex items-center gap-3" aria-live="polite">
      <div className="flex flex-1 gap-1">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={cn(
              'h-1 flex-1 transition-colors duration-300',
              step <= score ? level.color : 'bg-line',
            )}
          />
        ))}
      </div>
      <span className={cn('w-12 text-right text-xs font-medium', level.text)}>{level.label}</span>
    </div>
  );
}
