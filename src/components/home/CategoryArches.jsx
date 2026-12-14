import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import { m } from 'motion/react';
import { CurtainReveal, SplitText } from '@/components/motion/Cinematic';
import { EASE_OUT } from '@/components/motion/easing';
import { Container } from '@/components/ui/Container';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';
import { responsive } from '@/utils/image';
import { SectionHeading } from './SectionHeading';

/**
 * Categories as arches (the brand's signature shape), each with an offset
 * gold outline behind it. Desktop: six across in a gentle wave.
 * Phones: swipeable row. Each arch grows up out of the ground in turn, then
 * its gold outline swings into place and the name rises.
 */
export function CategoryArches({ categories }) {
  const { t } = useTranslation('home');
  return (
    <section className="relative py-16 lg:py-24">
      {/* Sand band behind the lower half of the arches. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-b from-transparent via-cream-dark/60 to-transparent"
      />

      <Container className="relative">
        <SectionHeading
          eyebrow={t('categories.eyebrow')}
          title={t('categories.title')}
          action={{ label: t('categories.all'), to: '/collections/all' }}
        />
      </Container>

      <ul className="relative flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto scroll-smooth px-4 pt-3 pb-4 [scrollbar-width:none] sm:px-6 lg:mx-auto lg:grid lg:max-w-7xl lg:grid-cols-6 lg:gap-7 lg:overflow-visible lg:px-8 [&::-webkit-scrollbar]:hidden">
        {categories.map((category, index) => (
          <li
            key={category.to}
            className={cn(
              'w-[44vw] max-w-56 shrink-0 snap-start lg:w-auto lg:max-w-none',
              index % 2 === 1 && 'lg:mt-14',
            )}
          >
            <Link to={category.to} className="group block text-center">
              <div className="relative">
                {/* Offset outline arch: slides into place on hover. */}
                <m.div
                  aria-hidden="true"
                  initial={{ opacity: 0, rotate: -6 }}
                  whileInView={{ opacity: 1, rotate: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 1.2, delay: 0.6 + index * 0.12, ease: EASE_OUT }}
                  style={{ originX: 0.5, originY: 1 }}
                  className="absolute inset-0"
                >
                  <div className="size-full translate-x-2 -translate-y-2 rounded-t-full border border-gold/45 transition-transform duration-500 ease-out group-hover:translate-x-0 group-hover:translate-y-0" />
                </m.div>
                <div className="relative aspect-[3/4.3] overflow-hidden rounded-t-full">
                  <CurtainReveal
                    delay={index * 0.12}
                    zoom={1.4}
                    className="absolute inset-0"
                    innerClassName="bg-cream-dark"
                  >
                    <img
                      {...responsive(category.image, {
                        width: 280,
                        sizes: '(min-width: 1024px) 15vw, 44vw',
                      })}
                      alt=""
                      width={640}
                      height={960}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
                    />
                  </CurtainReveal>
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso/55 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <span className="absolute bottom-4 left-1/2 flex size-11 -translate-x-1/2 translate-y-3 items-center justify-center rounded-full bg-cream text-primary opacity-0 shadow-soft transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
              </div>
              <m.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.7 + index * 0.12 }}
                className="mt-5 font-serif text-base text-gold-dark italic"
              >
                {String(index + 1).padStart(2, '0')}
              </m.p>
              <SplitText
                as="p"
                text={category.label}
                delay={0.55 + index * 0.12}
                className="mt-0.5 font-serif text-xl text-ink transition-colors group-hover:text-gold-dark lg:text-2xl"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
