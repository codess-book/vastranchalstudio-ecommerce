import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/brand/Logo';
import { FadeUp, SplitText } from '@/components/motion/Cinematic';
import { Button } from '@/components/ui/Button';
import { useIntroOpen } from './intro';

/**
 * The top of the home page while no banner slide is live (none added yet,
 * or all hidden / out of their dates), and while the slides load: same
 * height as the slider, so nothing jumps when they arrive.
 */
export function BrandBanner({ loading = false, gate }) {
  const play = useIntroOpen(gate);
  const { t } = useTranslation('home');
  return (
    <section className="relative -mt-16 overflow-hidden bg-espresso text-cream lg:-mt-20">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgb(184_134_75/0.16),rgb(28_21_18/0.85)_65%,rgb(28_21_18)_100%)]" />
      <div className="relative flex min-h-[max(100svh,640px)] flex-col items-center justify-center px-4 pt-28 pb-14 text-center lg:min-h-[max(100svh,760px)]">
        {!loading && (
          <>
            <FadeUp play={play} y={30}>
              <Logo tone="light" height={96} />
            </FadeUp>
            <FadeUp
              as="p"
              play={play}
              delay={0.3}
              className="mt-8 text-[11px] font-medium tracking-[0.4em] text-champagne uppercase"
            >
              {t('banner.eyebrow')}
            </FadeUp>
            <SplitText
              as="h1"
              text={t('banner.title')}
              play={play}
              delay={0.45}
              emClassName="text-champagne"
              className="mt-4 font-serif text-5xl leading-tight font-light sm:text-7xl"
            />
            <FadeUp play={play} delay={1}>
              <Button as={Link} to="/collections/all" variant="gold" size="lg" className="mt-10">
                {t('banner.cta')}
              </Button>
            </FadeUp>
          </>
        )}
      </div>
    </section>
  );
}
