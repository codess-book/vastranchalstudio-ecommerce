import { ArrowUpRight, MoveRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Curtain } from '@/components/motion/Curtain';
import { Reveal } from '@/components/motion/Reveal';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';
import { responsive } from '@/utils/image';
import { SectionHeading } from './SectionHeading';

/**
 * Categories as arches (the brand's signature shape), each with an offset
 * gold outline behind it. Desktop: all in one row, in a gentle wave (up to
 * eight; seven or eight need a wide screen for one row, so smaller laptops show
 * two rows of four). The row is wider than the page's text, so the photos
 * stay large on big screens. Phones: a swipeable row, with a hint to swipe
 * until the visitor does.
 */
const WIDE = 'mx-auto max-w-[min(100%,108rem)] px-4 sm:px-6 lg:px-10';

export function CategoryArches({ categories }) {
  const { t } = useTranslation('home');
  const many = categories.length > 6;
  const [swiped, setSwiped] = useState(false);
  return (
    <section className="relative pt-16 pb-12 lg:pt-24 lg:pb-16">
      {/* Sand band behind the lower half of the arches. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-b from-transparent via-cream-dark/60 to-transparent"
      />

      <div className={cn('relative', WIDE)}>
        <SectionHeading
          title={t('categories.title')}
          action={{ label: t('categories.all'), to: '/collections/all' }}
        />
      </div>

      <ul
        style={{ '--n': categories.length }}
        onScroll={(e) => !swiped && e.currentTarget.scrollLeft > 24 && setSwiped(true)}
        className={cn(
          'relative flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto scroll-smooth px-4 pt-3 pb-4 [scrollbar-width:none] sm:gap-5 sm:px-6 lg:px-10 [&::-webkit-scrollbar]:hidden',
          'lg:mx-auto lg:grid lg:max-w-[min(100%,108rem)] lg:overflow-visible',
          many
            ? 'lg:grid-cols-4 lg:gap-x-8 lg:gap-y-12 xl:grid-cols-[repeat(var(--n),minmax(0,1fr))] xl:gap-x-6'
            : 'lg:grid-cols-6 lg:gap-8',
        )}
      >
        {categories.map((category, index) => (
          <Reveal
            as="li"
            key={category.to}
            delay={index * 0.08}
            className={cn(
              'w-[62vw] max-w-72 shrink-0 snap-start sm:w-[40vw]',
              'lg:w-auto lg:max-w-none',
              index % 2 === 1 && 'lg:mt-10',
            )}
          >
            <Link to={category.to} className="group block text-center">
              <div className="relative">
                {/* Offset outline arch: slides into place on hover. */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 translate-x-2 -translate-y-2 rounded-t-full border border-gold/45 transition-transform duration-500 ease-out group-hover:translate-x-0 group-hover:translate-y-0"
                />
                <Curtain
                  delay={index * 0.09}
                  className="aspect-[3/4.3] rounded-t-full bg-cream-dark shadow-soft"
                >
                  <img
                    {...responsive(category.image, {
                      width: 360,
                      sizes: many
                        ? '(min-width: 1280px) 13vw, (min-width: 1024px) 23vw, 62vw'
                        : '(min-width: 1024px) 16vw, 62vw',
                    })}
                    alt=""
                    width={640}
                    height={960}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso/55 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <span className="absolute bottom-4 left-1/2 flex size-11 -translate-x-1/2 translate-y-3 items-center justify-center rounded-full bg-cream text-primary opacity-0 shadow-soft transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowUpRight className="size-4" />
                  </span>
                </Curtain>
              </div>
              <p className="mt-5 font-serif text-base text-gold-dark italic">
                {String(index + 1).padStart(2, '0')}
              </p>
              <p
                className={cn(
                  'mt-0.5 font-serif text-xl text-ink transition-colors group-hover:text-gold-dark',
                  many ? 'lg:text-2xl xl:text-xl' : 'lg:text-2xl',
                )}
              >
                {category.label}
              </p>
            </Link>
          </Reveal>
        ))}
      </ul>

      {/* Phones: a hint that the row goes on, until the visitor swipes. */}
      <p
        aria-hidden="true"
        className={cn(
          'mt-3 flex items-center justify-center gap-2 text-[11px] font-medium tracking-[0.24em] text-gold-dark uppercase transition-opacity duration-500 lg:hidden',
          swiped && 'opacity-0',
        )}
      >
        {t('categories.swipe')}
        <MoveRight className="size-4 animate-nudge motion-reduce:animate-none" />
      </p>
    </section>
  );
}
