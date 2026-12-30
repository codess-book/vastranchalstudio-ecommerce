import { ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Emphasis } from '@/components/ui/Emphasis';
import { responsive } from '@/utils/image';
import { mountSilhouette } from './silhouetteStage';
import './SilhouetteStory.css';

/** The dupatta's colour for each arch in turn, as #rrggbb. */
const COLOURS = ['#b5566a', '#a81f33', '#8f1560', '#7a4636', '#7d1130', '#8a5a1f'];
/** Each look is one screen of scrolling, so the section stays a sensible length. */
const MAX_LOOKS = 6;
export const MIN_LOOKS = 3;

/**
 * The home page's brand line as a story: the section stays in place while
 * the page scrolls, the lookbook's arches turn one by one, and a length of
 * cloth (silhouetteStage.js) runs through them in each outfit's colour.
 *   eyebrow, text: the brand line from the admin (*gold* words allowed).
 *   looks: the lookbook's looks [{ id, title, category, to, image, alt }].
 */
export function SilhouetteStory({ eyebrow, text, looks }) {
  const { t } = useTranslation('home');
  const root = useRef(null);
  const items = useMemo(
    () =>
      looks
        .filter((look) => look.image)
        .slice(0, MAX_LOOKS)
        .map((look, i) => ({
          ...look,
          name: look.category || look.title,
          colour: COLOURS[i % COLOURS.length],
        })),
    [looks],
  );

  useEffect(() => mountSilhouette(root.current, items), [items]);

  // The heading's length comes from the admin, so its height is measured:
  // on phones the arches fit in the room under it (--ss-top in the CSS).
  useEffect(() => {
    const section = root.current;
    const head = section.querySelector('.ss-head');
    const measure = () =>
      section.style.setProperty('--ss-top', `${head.offsetTop + head.offsetHeight}px`);
    const watch = new ResizeObserver(measure);
    watch.observe(head);
    return () => watch.disconnect();
  }, []);

  return (
    <section ref={root} className="ss" aria-label={eyebrow || t('silhouette.label')}>
      <div className="ss-pin">
        <div className="ss-wash" aria-hidden="true" />
        <h2 className="ss-head">
          <Emphasis text={text} className="" />
        </h2>
        <canvas className="ss-back" aria-hidden="true" />
        <div className="ss-stage">
          {items.map((item, i) => (
            <button
              type="button"
              className="ss-card"
              key={item.id}
              aria-label={t('silhouette.show', { name: item.name })}
            >
              <span className="ss-line" />
              <span className="ss-arch">
                <img
                  {...responsive(item.image, {
                    width: 480,
                    sizes: '(min-width: 800px) 36vh, 60vw',
                  })}
                  alt={item.alt}
                  loading={i < 2 ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable="false"
                />
              </span>
            </button>
          ))}
        </div>
        <canvas className="ss-front" aria-hidden="true" />
        <div className="ss-info">
          {items.map((item) => (
            <div key={item.id}>
              {item.category && <span className="ss-kicker">{item.category}</span>}
              <p>{item.title}</p>
              <Link to={item.to}>
                {t('silhouette.shop')}
                <ArrowRight aria-hidden="true" strokeWidth={1.5} />
              </Link>
            </div>
          ))}
        </div>
        <div className="ss-dots">
          {items.map((item) => (
            <button
              type="button"
              key={item.id}
              aria-label={t('silhouette.goTo', { name: item.name })}
            >
              <i />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
