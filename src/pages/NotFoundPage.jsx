import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Seo } from '@/components/seo/Seo';

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <Seo title={t('notFound.title')} noindex />
      <p className="text-sm font-semibold tracking-widest text-primary">404</p>
      <h1 className="font-serif text-4xl text-ink">{t('notFound.title')}</h1>
      <p className="max-w-md text-muted">{t('notFound.text')}</p>
      <Link to="/" className="mt-2 bg-primary px-6 py-3 text-sm text-white hover:bg-primary-dark">
        {t('notFound.home')}
      </Link>
    </section>
  );
}
