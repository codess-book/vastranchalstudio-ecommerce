import * as Dialog from '@radix-ui/react-dialog';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';
import { responsive, sized } from '@/utils/image';

/** Full-screen view: every photo stacked, opened at the one that was tapped. */
function Lightbox({ images, name, startIndex, open, onOpenChange }) {
  const { t } = useTranslation('catalog');
  const refs = useRef([]);

  useEffect(() => {
    if (!open) return undefined;
    const frame = requestAnimationFrame(() =>
      refs.current[startIndex]?.scrollIntoView({ block: 'start' }),
    );
    return () => cancelAnimationFrame(frame);
  }, [open, startIndex]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-cream data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
        <Dialog.Content className="fixed inset-0 z-50 overflow-y-auto data-[state=open]:animate-fade-in">
          <Dialog.Title className="sr-only">{t('gallery.title', { name })}</Dialog.Title>
          <Dialog.Description className="sr-only">{t('gallery.scroll')}</Dialog.Description>
          <div className="mx-auto flex max-w-3xl flex-col gap-2 py-2">
            {images.map((src, index) => (
              <img
                key={src}
                ref={(el) => {
                  refs.current[index] = el;
                }}
                {...responsive(src, { width: 768, sizes: 'min(100vw, 48rem)', quality: 'best' })}
                alt={t('gallery.photoOf', { name, n: index + 1, total: images.length })}
                decoding="async"
                className="w-full"
              />
            ))}
          </div>
          <Dialog.Close
            aria-label={t('gallery.close')}
            className="fixed top-4 right-4 flex size-11 items-center justify-center rounded-full bg-white text-ink shadow-lift"
          >
            <X className="size-5" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Badge({ children, className }) {
  return (
    <span
      className={cn(
        'absolute bg-primary px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-cream uppercase',
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * Phones: swipeable full-width photos with progress dots.
 * Desktop: thumbnails beside one big photo; clicking a thumbnail (or the
 * arrows, or ← →) changes the big photo. Clicking it opens the full-screen view.
 */
export function ProductGallery({ images, name, badge }) {
  const { t } = useTranslation('catalog');
  const [swipeIndex, setSwipeIndex] = useState(0);
  const [picked, setActive] = useState(0);
  const [zoomAt, setZoomAt] = useState(null);
  const trackRef = useRef(null);
  // Only the layout on screen loads its first photo straight away (the other is hidden).
  const desktop = useMediaQuery('(min-width: 1024px)');
  // A product with fewer photos (e.g. after a colour change) never points past the end.
  const active = Math.min(picked, images.length - 1);

  const go = (step) => setActive((active + step + images.length) % images.length);
  const onKeyDown = (event) => {
    if (event.key === 'ArrowLeft') go(-1);
    else if (event.key === 'ArrowRight') go(1);
  };

  const onSwipe = () => {
    const track = trackRef.current;
    setSwipeIndex(Math.round(track.scrollLeft / track.clientWidth));
  };

  const photo = (src, index) => (
    <img
      {...responsive(src, { width: 480, sizes: '100vw', quality: 'best' })}
      alt={index === 0 ? name : t('gallery.view', { name, n: index + 1 })}
      loading={index === 0 && !desktop ? 'eager' : 'lazy'}
      fetchPriority={index === 0 && !desktop ? 'high' : undefined}
      decoding="async"
      data-fly-source=""
      className="size-full object-cover"
    />
  );

  return (
    <>
      {/* Phones */}
      <div className="relative -mx-4 sm:-mx-6 lg:hidden">
        <div
          ref={trackRef}
          onScroll={onSwipe}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((src, index) => (
            <button
              key={src}
              type="button"
              onClick={() => setZoomAt(index)}
              aria-label={t('gallery.fullScreen', { n: index + 1 })}
              className="aspect-[3/4] w-full shrink-0 snap-center bg-cream-dark"
            >
              {photo(src, index)}
            </button>
          ))}
        </div>
        {badge && <Badge className="top-4 left-4">{badge}</Badge>}
        <span className="absolute top-4 right-4 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-medium text-ink">
          {swipeIndex + 1} / {images.length}
        </span>
        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5" aria-hidden="true">
          {images.map((src, index) => (
            <span
              key={src}
              className={cn(
                'h-1 rounded-full bg-white/70 transition-all duration-300',
                index === swipeIndex ? 'w-6 bg-white' : 'w-1.5',
              )}
            />
          ))}
        </div>
      </div>

      {/* Desktop */}
      <div
        onKeyDown={onKeyDown}
        className="hidden gap-4 lg:sticky lg:top-40 lg:grid lg:grid-cols-[4.5rem_1fr] lg:self-start xl:grid-cols-[5rem_1fr]"
      >
        <ul aria-label={t('gallery.photos')} className="flex flex-col gap-3">
          {images.map((src, index) => (
            <li key={src}>
              <button
                type="button"
                aria-label={t('gallery.show', { n: index + 1 })}
                aria-current={index === active ? 'true' : undefined}
                onClick={() => setActive(index)}
                className={cn(
                  'block aspect-[3/4] w-full overflow-hidden bg-cream-dark transition-all duration-300',
                  index === active
                    ? 'opacity-100 ring-1 ring-primary ring-offset-2 ring-offset-cream'
                    : 'opacity-55 hover:opacity-100',
                )}
              >
                <img
                  src={sized(src, 160)}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>

        {/* One big photo, as large as fits on screen. Every photo stays loaded so switching is instant. */}
        <div className="group relative aspect-[3/4] w-full max-w-[calc((100dvh-11.5rem)*0.75)] overflow-hidden bg-cream-dark">
          <button
            type="button"
            onClick={() => setZoomAt(active)}
            aria-label={t('gallery.fullScreen', { n: active + 1 })}
            className="absolute inset-0 cursor-zoom-in"
          >
            {images.map((src, index) => (
              <img
                key={src}
                {...responsive(src, {
                  width: 640,
                  sizes: '(min-width: 1280px) 40vw, 50vw',
                  quality: 'best',
                })}
                alt={
                  index === active
                    ? t('gallery.photoOf', { name, n: index + 1, total: images.length })
                    : ''
                }
                aria-hidden={index === active ? undefined : 'true'}
                loading={index === 0 && desktop ? 'eager' : 'lazy'}
                fetchPriority={index === 0 && desktop ? 'high' : undefined}
                decoding="async"
                // Only the photo on show is where the add-to-bag flight starts.
                data-fly-source={index === active ? '' : undefined}
                className={cn(
                  'absolute inset-0 size-full object-cover transition-[opacity,transform] duration-500 ease-out group-hover:scale-[1.03]',
                  index === active ? 'opacity-100' : 'opacity-0',
                )}
              />
            ))}
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={t('gallery.previous')}
                className="absolute top-1/2 left-4 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-soft transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={t('gallery.next')}
                className="absolute top-1/2 right-4 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-soft transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
              >
                <ChevronRight className="size-5" />
              </button>
              <span className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-medium text-ink">
                {active + 1} / {images.length}
              </span>
            </>
          )}
          <span className="pointer-events-none absolute right-4 bottom-4 flex size-10 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-soft transition-opacity group-hover:opacity-100">
            <Expand className="size-4" />
          </span>
          {badge && <Badge className="pointer-events-none top-5 left-5">{badge}</Badge>}
        </div>
      </div>

      <Lightbox
        images={images}
        name={name}
        startIndex={zoomAt ?? 0}
        open={zoomAt !== null}
        onOpenChange={(open) => !open && setZoomAt(null)}
      />
    </>
  );
}
