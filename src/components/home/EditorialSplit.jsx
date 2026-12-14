import { ArrowRight } from 'lucide-react';
import { m, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Link } from 'react-router';
import { Reveal } from '@/components/motion/Reveal';
import { Container } from '@/components/ui/Container';
import { Emphasis } from '@/components/ui/Emphasis';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';
import { responsive } from '@/utils/image';
import { SectionHeading } from './SectionHeading';

/**
 * One editorial panel. The first is an arch, the second a tall rectangle set
 * lower (staggered), and each photo drifts slower than the page (parallax).
 */
function EditPanel({ edit, index }) {
  const { t } = useTranslation('home');
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  const arch = index % 2 === 0;

  return (
    <Reveal delay={index * 0.12} className={cn(!arch && 'lg:mt-28')}>
      <Link ref={ref} to={edit.to} className="group block">
        <div
          className={cn(
            'relative aspect-[4/5] overflow-hidden bg-cream-dark shadow-soft',
            arch ? 'rounded-t-[999px]' : 'rounded-sm',
          )}
        >
          <m.img
            {...responsive(edit.image, { width: 720, sizes: '(min-width: 1024px) 50vw, 100vw' })}
            alt=""
            loading="lazy"
            decoding="async"
            style={{ y }}
            className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover transition-transform duration-[1.6s] ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/5 to-transparent" />
          {/* Thin inset frame, like a gallery mount. */}
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-3 border border-cream/25 transition-colors duration-500 group-hover:border-champagne/60 sm:inset-4',
              arch ? 'rounded-t-[999px]' : 'rounded-[1px]',
            )}
          />
          <div className="absolute inset-x-0 bottom-0 p-7 text-cream sm:p-10">
            <p className="mb-3 text-[11px] tracking-[0.3em] text-champagne uppercase">
              {edit.eyebrow}
            </p>
            <h3 className="font-serif text-4xl leading-none font-light sm:text-5xl xl:text-6xl">
              {edit.title} <em className="text-champagne">{edit.emphasis}</em>
            </h3>
          </div>
        </div>

        <div className="mt-6 flex items-start justify-between gap-6">
          <p className="max-w-sm text-sm leading-relaxed text-muted">{edit.text}</p>
          <span className="inline-flex shrink-0 items-center gap-3 text-xs font-medium tracking-[0.22em] text-primary uppercase">
            <span className="border-b border-primary/30 pb-1 transition-colors group-hover:border-primary">
              {t('edits.shop')}
            </span>
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1.5" />
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

export function EditorialSplit({ edits }) {
  const { t } = useTranslation('home');
  return (
    <section className="bg-cream py-20 lg:py-32">
      <Container>
        <SectionHeading
          eyebrow={t('edits.eyebrow')}
          title={<Emphasis text={t('edits.title')} />}
          action={{ label: t('edits.all'), to: '/collections/all' }}
        />
        <div className="grid gap-14 sm:gap-16 lg:grid-cols-2 lg:gap-12 xl:gap-20">
          {edits.map((edit, index) => (
            <EditPanel key={edit.id ?? edit.to} edit={edit} index={index} />
          ))}
        </div>
      </Container>
    </section>
  );
}
