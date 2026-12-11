import * as Dialog from '@radix-ui/react-dialog';
import { Expand, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';

/** Full-screen view: every photo stacked, opened at the one that was tapped. */
function Lightbox({ images, name, startIndex, open, onOpenChange }) {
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
          <Dialog.Title className="sr-only">{name}: photos</Dialog.Title>
          <Dialog.Description className="sr-only">Scroll to see every photo.</Dialog.Description>
          <div className="mx-auto flex max-w-3xl flex-col gap-2 py-2">
            {images.map((src, index) => (
              <img
                key={src}
                ref={(el) => {
                  refs.current[index] = el;
                }}
                src={src}
                alt={`${name}, photo ${index + 1} of ${images.length}`}
                decoding="async"
                className="w-full"
              />
            ))}
          </div>
          <Dialog.Close
            aria-label="Close photos"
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
 * Desktop: a sticky thumbnail rail beside the photos stacked full size; the
 * thumbnail of the photo in view is highlighted, and clicking one scrolls to it.
 * Any photo opens the full-screen view.
 */
export function ProductGallery({ images, name, badge }) {
  const [swipeIndex, setSwipeIndex] = useState(0);
  const [inView, setInView] = useState(0);
  const [zoomAt, setZoomAt] = useState(null);
  const trackRef = useRef(null);
  const photoRefs = useRef([]);

  // Desktop: track which stacked photo is mostly in view.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setInView(Number(entry.target.dataset.index));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    photoRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [images]);

  const onSwipe = () => {
    const track = trackRef.current;
    setSwipeIndex(Math.round(track.scrollLeft / track.clientWidth));
  };

  const photo = (src, index, className) => (
    <img
      src={src}
      alt={index === 0 ? name : `${name}, view ${index + 1}`}
      loading={index === 0 ? 'eager' : 'lazy'}
      fetchPriority={index === 0 ? 'high' : undefined}
      decoding="async"
      data-fly-source=""
      className={className}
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
              aria-label={`View photo ${index + 1} full screen`}
              className="aspect-[3/4] w-full shrink-0 snap-center bg-cream-dark"
            >
              {photo(src, index, 'size-full object-cover')}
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
      <div className="hidden gap-4 lg:grid lg:grid-cols-[4.5rem_1fr] xl:grid-cols-[5rem_1fr]">
        <ul aria-label="Photos" className="sticky top-28 flex flex-col gap-3 self-start">
          {images.map((src, index) => (
            <li key={src}>
              <button
                type="button"
                aria-label={`Show photo ${index + 1}`}
                aria-current={index === inView ? 'true' : undefined}
                onClick={() =>
                  photoRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className={cn(
                  'block aspect-[3/4] w-full overflow-hidden bg-cream-dark transition-all duration-300',
                  index === inView
                    ? 'opacity-100 ring-1 ring-primary ring-offset-2 ring-offset-cream'
                    : 'opacity-55 hover:opacity-100',
                )}
              >
                <img src={src} alt="" loading="lazy" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-3">
          {images.map((src, index) => (
            <button
              key={src}
              ref={(el) => {
                photoRefs.current[index] = el;
              }}
              data-index={index}
              type="button"
              onClick={() => setZoomAt(index)}
              aria-label={`View photo ${index + 1} full screen`}
              className="group relative aspect-[3/4] scroll-mt-28 cursor-zoom-in overflow-hidden bg-cream-dark"
            >
              {photo(
                src,
                index,
                'size-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.03]',
              )}
              <span className="absolute right-4 bottom-4 flex size-10 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-soft transition-opacity group-hover:opacity-100">
                <Expand className="size-4" />
              </span>
              {index === 0 && badge && <Badge className="top-5 left-5">{badge}</Badge>}
            </button>
          ))}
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
