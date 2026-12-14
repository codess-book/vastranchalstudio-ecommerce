import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '@/i18n';
import { cn } from '@/utils/cn';

/**
 * One tap switches the whole shop between English and हिंदी. The button
 * shows the *other* language, written in its own script, so a shopper who
 * reads only Hindi can find it. The choice is remembered on this phone.
 */
export function LanguageToggle({ className, full = false }) {
  const { t, i18n } = useTranslation();
  const next = LANGUAGES.find((l) => l.id !== i18n.resolvedLanguage) ?? LANGUAGES[0];
  return (
    <button
      type="button"
      lang={next.id}
      onClick={() => i18n.changeLanguage(next.id)}
      aria-label={t('language.switchTo', { name: next.label })}
      title={t('language.switchTo', { name: next.label })}
      className={cn(
        'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-current/25 px-3 text-xs font-medium transition-colors hover:border-current',
        className,
      )}
    >
      <Languages className="size-3.5" aria-hidden="true" />
      {full ? next.label : <span>{next.label}</span>}
    </button>
  );
}
