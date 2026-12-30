import { useTranslation } from 'react-i18next';
import { useNavigation } from 'react-router';

/**
 * A thin gold line along the top while the next page loads, so a tap always
 * shows that something is happening. It waits a moment before appearing, so
 * pages that open at once never flash it.
 */
export function RouteProgress() {
  const { t } = useTranslation();
  const loading = useNavigation().state === 'loading';
  if (!loading) return null;
  return (
    <div
      role="progressbar"
      aria-label={t('pageLoading')}
      className="pointer-events-none fixed inset-x-0 top-0 z-[120] h-0.5 print:hidden"
    >
      <div className="h-full origin-left animate-route-progress bg-gold" />
    </div>
  );
}
