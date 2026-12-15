import { useTranslation } from 'react-i18next';
import { passwordStrength } from '@/features/auth/schemas';
import { cn } from '@/utils/cn';

const LEVELS = [
  null,
  { key: 'weak', color: 'bg-danger', text: 'text-danger' },
  { key: 'fair', color: 'bg-gold', text: 'text-gold-dark' },
  { key: 'good', color: 'bg-success/70', text: 'text-success' },
  { key: 'strong', color: 'bg-success', text: 'text-success' },
];

/** Four-segment meter under the password field. */
export function PasswordStrength({ password }) {
  const { t } = useTranslation('account');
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
      <span className={cn('min-w-12 text-right text-xs font-medium', level.text)}>
        {t(`password.${level.key}`)}
      </span>
    </div>
  );
}
