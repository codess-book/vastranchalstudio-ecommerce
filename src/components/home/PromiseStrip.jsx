import { Banknote, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '@/components/motion/Reveal';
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
            <Reveal
              as="li"
              key={id}
              delay={index * 0.08}
              className="flex flex-col items-center text-center"
            >
              <span className="mb-4 flex size-14 items-center justify-center rounded-t-full border border-gold/50 text-primary">
                <Icon className="size-5" strokeWidth={1.5} />
              </span>
              <p className="font-serif text-xl text-ink">{t(`promises.${id}.title`)}</p>
              <p className="mt-1 text-xs text-muted">{t(`promises.${id}.text`)}</p>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
