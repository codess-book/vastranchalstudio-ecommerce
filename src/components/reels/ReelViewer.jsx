import * as Dialog from '@radix-ui/react-dialog';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { InstagramIcon } from '@/components/brand/SocialIcons';
import { site } from '@/config/site';
import { cn } from '@/utils/cn';
import { discountPercent, formatPrice } from '@/utils/format';
import { sized } from '@/utils/image';

/** Used when the browser can't read a clip's length (some recorded MP4s). */
const FALLBACK_SECONDS = 9;

function ProgressBars({ count, current, progress }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30">
          <span
            className="block h-full bg-white transition-[width] duration-200 ease-linear"
            style={{ width: i < current ? '100%' : i === current ? `${progress * 100}%` : '0%' }}
          />
        </span>
      ))}
    </div>
  );
}

function ProductRow({ product, onNavigate, dark }) {
  const { t } = useTranslation('catalog');
  const off = discountPercent(product.price, product.mrp);
  return (
    <Link
      to={`/products/${product.slug}`}
      onClick={onNavigate}
      className={cn(
        'group flex items-center gap-3 p-2 transition-colors',
        dark
          ? 'bg-white/95 text-ink backdrop-blur'
          : 'border border-line bg-white hover:border-gold',
      )}
    >
      <img
        src={sized(product.image, 160)}
        alt=""
        className="aspect-[3/4] w-12 shrink-0 bg-cream-dark object-cover"
      />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-sm leading-snug text-ink">{product.name}</span>
        <span className="mt-1 flex flex-wrap items-baseline gap-x-2 text-xs">
          <span className="font-medium text-ink">{formatPrice(product.price)}</span>
          {off > 0 && (
            <>
              <span className="text-muted line-through">{formatPrice(product.mrp)}</span>
              <span className="whitespace-nowrap text-gold-dark">{t('reel.off', { off })}</span>
            </>
          )}
        </span>
      </span>
      <span className="shrink-0 bg-primary px-3 py-2 text-[10px] font-medium tracking-[0.18em] text-cream uppercase transition-colors group-hover:bg-gold-dark">
        {t('reel.shop')}
      </span>
    </Link>
  );
}

/**
 * Story-style player for the Instagram reels: progress bars, sound toggle,
 * tap / arrow keys to move between reels, auto-advance at the end of each,
 * and the tagged products one tap away.
 */
export function ReelViewer({ reels, index, onIndexChange, onClose }) {
  const { t } = useTranslation('catalog');
  const open = index !== null;
  const reel = open ? reels[index] : null;
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  const go = (next) => {
    if (next < 0 || next >= reels.length) return;
    setProgress(0);
    setPaused(false);
    onIndexChange(next);
  };

  // Start each reel once it can play (the dialog's portal mounts after the
  // first render, so an effect would run before the <video> exists).
  // Browsers may refuse sound without a recent tap: fall back to muted
  // instead of not playing at all.
  const onCanPlay = (event) => {
    const video = event.currentTarget;
    if (video.dataset.started) return;
    video.dataset.started = 'true';
    video.play().catch(() => {
      video.muted = true;
      setMuted(true);
      video.play().catch(() => setPaused(true));
    });
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setPaused(false);
    } else {
      video.pause();
      setPaused(true);
    }
  };

  const onTimeUpdate = (event) => {
    const video = event.currentTarget;
    const length = Number.isFinite(video.duration) ? video.duration : FALLBACK_SECONDS;
    setProgress(Math.min(1, video.currentTime / length));
  };

  const onEnded = () => {
    if (index < reels.length - 1) go(index + 1);
    else {
      setPaused(true);
      setProgress(1);
    }
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') go(index + 1);
    else if (event.key === 'ArrowLeft') go(index - 1);
    else if (event.key === ' ') {
      event.preventDefault();
      togglePlay();
    }
  };

  const iconButton =
    'flex size-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition-colors hover:bg-black/50';

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-espresso/95 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
        <Dialog.Content
          onKeyDown={onKeyDown}
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex items-center justify-center outline-none data-[state=open]:animate-fade-in lg:gap-8"
        >
          {reel && (
            <>
              <Dialog.Title className="sr-only">
                {t('reel.title', { n: index + 1, total: reels.length, caption: reel.caption })}
              </Dialog.Title>

              <button
                type="button"
                aria-label={t('reel.previous')}
                onClick={() => go(index - 1)}
                disabled={index === 0}
                className="hidden size-12 items-center justify-center rounded-full border border-champagne/30 text-champagne transition-colors hover:bg-champagne hover:text-espresso disabled:opacity-0 lg:flex"
              >
                <ChevronLeft className="size-5" />
              </button>

              {/* The player: full screen on phones, a 9:16 frame on desktop. */}
              <div className="relative h-dvh w-full overflow-hidden bg-black lg:aspect-[9/16] lg:h-[88vh] lg:w-auto">
                <video
                  key={reel.id}
                  ref={videoRef}
                  src={reel.video}
                  poster={sized(reel.poster, 720)}
                  muted={muted}
                  playsInline
                  preload="auto"
                  onCanPlay={onCanPlay}
                  onTimeUpdate={onTimeUpdate}
                  onEnded={onEnded}
                  className="size-full object-cover"
                />

                {/* Tap zones like Instagram stories: left = back, right = next. */}
                <button
                  type="button"
                  aria-label={t('reel.previous')}
                  tabIndex={-1}
                  onClick={() => go(index - 1)}
                  className="absolute inset-y-0 left-0 w-1/3 lg:hidden"
                />
                <button
                  type="button"
                  aria-label={t('reel.next')}
                  tabIndex={-1}
                  onClick={() => go(index + 1)}
                  className="absolute inset-y-0 right-0 w-1/3 lg:hidden"
                />

                <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/50 to-transparent px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-10">
                  <ProgressBars count={reels.length} current={index} progress={progress} />
                  <div className="mt-3 flex items-center gap-2">
                    <span className="flex min-w-0 flex-1 items-center gap-2 text-xs font-medium text-white">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-tr from-gold to-champagne text-espresso">
                        <InstagramIcon className="size-4" />
                      </span>
                      <span className="truncate">{site.instagramHandle}</span>
                    </span>
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={paused ? t('reel.play') : t('reel.pause')}
                      className={iconButton}
                    >
                      {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      aria-label={muted ? t('reel.soundOn') : t('reel.mute')}
                      aria-pressed={!muted}
                      className={iconButton}
                    >
                      {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
                    </button>
                    <Dialog.Close aria-label={t('reel.close')} className={iconButton}>
                      <X className="size-5" />
                    </Dialog.Close>
                  </div>
                </div>

                {/* Phones: caption and products over the video. */}
                <div className="absolute inset-x-0 bottom-0 space-y-3 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-4 pt-16 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:hidden">
                  <p className="font-serif text-xl leading-snug text-white">{reel.caption}</p>
                  {reel.products.map((product) => (
                    <ProductRow key={product.slug} product={product} onNavigate={onClose} dark />
                  ))}
                </div>
              </div>

              {/* Desktop: shop panel beside the video. */}
              <aside className="hidden w-96 self-center bg-cream p-6 lg:block">
                <p className="text-[10px] font-medium tracking-[0.3em] text-gold-dark uppercase">
                  {t('reel.shopLook')}
                </p>
                <p className="mt-3 font-serif text-2xl leading-snug text-ink">{reel.caption}</p>
                <div className="mt-5 space-y-2.5">
                  {reel.products.map((product) => (
                    <ProductRow key={product.slug} product={product} onNavigate={onClose} />
                  ))}
                </div>
                {reel.instagramUrl && (
                  <a
                    href={reel.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-6 inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-primary uppercase hover:text-gold-dark"
                  >
                    <InstagramIcon className="size-4" />
                    {t('reel.instagram')}
                  </a>
                )}
                <p className="mt-6 border-t border-line pt-4 text-xs text-muted">
                  {t('reel.browse', { n: index + 1, total: reels.length })}
                </p>
              </aside>

              <button
                type="button"
                aria-label={t('reel.next')}
                onClick={() => go(index + 1)}
                disabled={index === reels.length - 1}
                className="hidden size-12 items-center justify-center rounded-full border border-champagne/30 text-champagne transition-colors hover:bg-champagne hover:text-espresso disabled:opacity-0 lg:flex"
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
