import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/Button';
import { Emphasis } from '@/components/ui/Emphasis';
import { HeroStage } from './hero/HeroStage';

/**
 * The top of the home page while no banner slide is live (none added yet,
 * or all hidden / out of their dates), and while the slides load: the
 * same wall as the slider, so nothing jumps when they arrive.
 */
export function BrandBanner({ loading = false }) {
  const { t } = useTranslation('home');
  return (
    <HeroStage>
      <div className="relative flex min-h-[max(calc(100svh-5rem),600px)] flex-col items-center justify-center px-4 pt-28 pb-14 text-center lg:min-h-[max(calc(100svh-2.25rem),660px)]">
        {!loading && (
          <>
            <Logo height={96} />
            <p className="mt-8 text-[11px] font-medium tracking-[0.4em] text-gold-dark uppercase">
              {t('banner.eyebrow')}
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
              <Emphasis text={t('banner.title')} className="text-gold-dark" />
            </h1>
            <Button as={Link} to="/collections/all" size="lg" className="mt-10">
              {t('banner.cta')}
            </Button>
          </>
        )}
      </div>
    </HeroStage>
  );
}
