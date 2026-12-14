import { Banknote, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { m } from 'motion/react';
import { EASE_OUT } from '@/components/motion/easing';
import { FadeUp } from '@/components/motion/Cinematic';
import { Container } from '@/components/ui/Container';

/** Words in home.json under promises.<id>. */
const PROMISES = [
  { id: 'cod', icon: Banknote },
  { id: 'secure', icon: ShieldCheck },
  { id: 'quality', icon: Sparkles },
  { id: 'help', icon: MessageCircle },
];

export function PromiseStrip() {
  const { t } = useTranslation('home');
  return (
    <section className="border-t border-line bg-cream py-14">
      <Container>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {PROMISES.map(({ id, icon: Icon }, index) => (
            <FadeUp as="li" key={id} y={0} className="flex flex-col items-center text-center">
              {/* The arch draws itself in gold, then the icon pops inside it. */}
              <span className="relative mb-4 flex size-14 items-center justify-center text-primary">
                <svg viewBox="0 0 56 56" aria-hidden="true" className="absolute inset-0 size-full">
                  <m.path
                    d="M0.5 55.5 V28 A27.5 27.5 0 0 1 55.5 28 V55.5 Z"
                    fill="none"
                    stroke="var(--color-gold)"
                    strokeOpacity="0.6"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.4, delay: index * 0.15, ease: EASE_OUT }}
                  />
                </svg>
                <m.span
                  initial={{ opacity: 0, scale: 0.3, rotate: -30 }}
                  whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 14,
                    delay: 0.6 + index * 0.15,
                  }}
                >
                  <Icon className="size-5" strokeWidth={1.5} />
                </m.span>
              </span>
              <FadeUp as="p" delay={0.5 + index * 0.15} className="font-serif text-xl text-ink">
                {t(`promises.${id}.title`)}
              </FadeUp>
              <FadeUp as="p" delay={0.65 + index * 0.15} className="mt-1 text-xs text-muted">
                {t(`promises.${id}.text`)}
              </FadeUp>
            </FadeUp>
          ))}
        </ul>
      </Container>
    </section>
  );
}
