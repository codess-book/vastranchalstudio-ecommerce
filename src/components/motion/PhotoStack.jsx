import { m } from 'motion/react';
import { useState } from 'react';
import { cn } from '@/utils/cn';
import { responsive } from '@/utils/image';
import { EASE_OUT } from './easing';

/**
 * One frame, many photos: the `active` one slides up over the last like a
 * curtain. All of them load when the frame comes near the screen, so a change
 * is instant. Decoration: the names beside it carry the meaning.
 *   priority: load the active photo first (top of the page); onReady: it has loaded.
 */
export function PhotoStack({
  photos,
  active,
  width,
  sizes,
  quality,
  priority = false,
  onReady,
  duration = 0.75,
  className,
  imageClassName,
}) {
  const [layers, setLayers] = useState([{ id: 0, index: active }]);
  const top = layers.at(-1);
  // A new choice goes on top; at most three are kept while names are swept over.
  if (top.index !== active) {
    setLayers([...layers.slice(-2), { id: top.id + 1, index: active }]);
  }
  const settle = (id) => setLayers((all) => all.filter((layer) => layer.id >= id));

  const photo = (index) => ({
    ...responsive(photos[index], { width, sizes, quality }),
    alt: '',
    decoding: 'async',
    draggable: false,
  });

  return (
    <div aria-hidden="true" className={cn('relative overflow-hidden bg-cream-dark', className)}>
      {photos.map((url, index) => (
        <img
          key={url + index}
          {...photo(index)}
          loading={priority && index === 0 ? 'eager' : 'lazy'}
          fetchPriority={priority && index > 0 ? 'low' : undefined}
          className="absolute inset-0 size-full object-cover opacity-0"
        />
      ))}
      {layers.map(({ id, index }) => (
        <m.div
          key={id}
          initial={id === 0 ? false : { y: '100%' }}
          animate={{ y: '0%' }}
          transition={{ duration, ease: EASE_OUT }}
          onAnimationComplete={() => settle(id)}
          className="absolute inset-0 overflow-hidden"
        >
          <m.img
            {...photo(index)}
            fetchPriority={priority && id === 0 ? 'high' : undefined}
            onLoad={id === 0 ? onReady : undefined}
            onError={id === 0 ? onReady : undefined}
            initial={id === 0 ? false : { y: '-70%', scale: 1.15 }}
            animate={{ y: '0%', scale: 1 }}
            transition={{ duration, ease: EASE_OUT }}
            className={cn('size-full object-cover', imageClassName)}
          />
        </m.div>
      ))}
    </div>
  );
}
