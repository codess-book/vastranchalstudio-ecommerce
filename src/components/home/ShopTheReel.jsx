import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { InstagramIcon } from '@/components/brand/SocialIcons';
import { Reveal } from '@/components/motion/Reveal';
import { ReelViewer } from '@/components/reels/ReelViewer';
import { Container } from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';
import { site } from '@/config/site';
import { useTranslation } from 'react-i18next';
import { useReels } from '@/features/reels/reelsApi';
import { Emphasis } from '@/components/ui/Emphasis';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';
import { formatPrice } from '@/utils/format';
import { sized } from '@/utils/image';

const CARD_WIDTH = 'w-[64vw] max-w-64 sm:w-[38vw] lg:w-[calc((100%-5rem)/4.6)] lg:max-w-none';

/**
 * One reel: plays silently while it is on screen (never for visitors who
 * prefer reduced motion), paused and showing its poster otherwise.
 */
function ReelCard({ reel, index, onOpen }) {
  const { t } = useTranslation('home');
  const videoRef = useRef(null);
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const product = reel.products[0];

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduceMotion) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.6 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduceMotion]);

  return (
    <button
      type="button"
      onClick={() => onOpen(index)}
      aria-label={t('reels.watch', { caption: reel.caption })}
      className={cn(
        'group relative block shrink-0 snap-start overflow-hidden bg-espresso text-left',
        'aspect-[9/16]',
        CARD_WIDTH,
        index % 2 === 1 && 'lg:mt-12',
      )}
    >
      <video
        ref={videoRef}
        src={reel.video}
        poster={sized(reel.poster, 480)}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        className="size-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 border border-champagne/0 transition-colors duration-500 group-hover:border-champagne/60"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-black/25" />

      <span className="absolute top-4 left-4 flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] text-white/90 uppercase">
        <InstagramIcon className="size-3.5" />
        {t('reels.tag')}
      </span>
      <span className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 scale-90 place-items-center rounded-full border border-white/50 bg-white/15 text-white opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
        <Play className="ml-0.5 size-5 fill-current" />
      </span>

      <span className="absolute inset-x-0 bottom-0 p-4">
        <span className="line-clamp-2 font-serif text-lg leading-snug text-white">
          {reel.caption}
        </span>
        {product && (
          <span className="mt-3 flex items-center gap-2.5 bg-white/95 p-1.5 pr-3 backdrop-blur">
            <img
              src={product.image}
              alt=""
              className="aspect-[3/4] w-8 shrink-0 bg-cream-dark object-cover"
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs text-ink">{product.name}</span>
              <span className="block text-xs font-medium text-ink">
                {formatPrice(product.price)}
                {reel.products.length > 1 && (
                  <span className="font-normal text-muted">
                    {' '}
                    · +{reel.products.length - 1} more
                  </span>
                )}
              </span>
            </span>
          </span>
        )}
      </span>
    </button>
  );
}

/** "As seen on Instagram": the client's reels, each one shoppable. */
export function ShopTheReel() {
  const { t } = useTranslation('home');
  const { data: reels, isPending, isError } = useReels();
  const [openIndex, setOpenIndex] = useState(null);
  const trackRef = useRef(null);

  if (isError || (reels && reels.length === 0)) return null;

  const scrollBy = (direction) => {
    const track = trackRef.current;
    track?.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <section aria-labelledby="reels-title" className="overflow-hidden bg-cream py-20 lg:py-28">
      <Container>
        <Reveal className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:mb-14">
          <div>
            <p className="mb-3 flex items-center gap-3 text-[11px] font-medium tracking-[0.28em] text-gold-dark uppercase">
              <span aria-hidden="true" className="h-px w-8 bg-gold" />
              {t('reels.eyebrow')}
            </p>
            <h2
              id="reels-title"
              className="text-4xl leading-[1.05] font-light text-ink sm:text-5xl lg:text-6xl"
            >
              <Emphasis text={t('reels.title')} />
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">{t('reels.text')}</p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={site.instagramHref}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-primary uppercase"
            >
              <InstagramIcon className="size-4" />
              <span className="border-b border-primary/30 pb-1 transition-colors group-hover:border-primary">
                @{site.instagramHandle}
              </span>
            </a>
            <span className="ml-3 hidden gap-2 lg:flex">
              {[
                [-1, ArrowLeft, t('reels.left')],
                [1, ArrowRight, t('reels.right')],
              ].map(([direction, Icon, label]) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  onClick={() => scrollBy(direction)}
                  className="flex size-11 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-primary hover:bg-primary hover:text-cream"
                >
                  <Icon className="size-4" />
                </button>
              ))}
            </span>
          </div>
        </Reveal>
      </Container>

      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory scroll-px-4 items-start gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:scroll-px-6 sm:px-6 lg:gap-5 lg:scroll-px-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))] [&::-webkit-scrollbar]:hidden"
      >
        {isPending
          ? Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className={cn('aspect-[9/16] shrink-0', CARD_WIDTH)} />
            ))
          : reels.map((reel, index) => (
              <ReelCard key={reel.id} reel={reel} index={index} onOpen={setOpenIndex} />
            ))}
      </div>

      {reels && (
        <ReelViewer
          reels={reels}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </section>
  );
}
