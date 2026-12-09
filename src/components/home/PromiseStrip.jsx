import { Banknote, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';
import { Container } from '@/components/ui/Container';

const PROMISES = [
  { icon: Banknote, title: 'Cash on Delivery', text: 'Pay when your order arrives' },
  { icon: ShieldCheck, title: 'Secure Payments', text: 'UPI, cards & netbanking via Razorpay' },
  { icon: Sparkles, title: 'Handpicked Quality', text: 'Every piece checked before it ships' },
  { icon: MessageCircle, title: 'Styling Help', text: 'Chat with us on WhatsApp' },
];

export function PromiseStrip() {
  return (
    <section className="border-t border-line bg-cream py-14">
      <Container>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {PROMISES.map(({ icon: Icon, title, text }, index) => (
            <Reveal
              as="li"
              key={title}
              delay={index * 0.08}
              className="flex flex-col items-center text-center"
            >
              <span className="mb-4 flex size-14 items-center justify-center rounded-t-full border border-gold/50 text-primary">
                <Icon className="size-5" strokeWidth={1.5} />
              </span>
              <p className="font-serif text-xl text-ink">{title}</p>
              <p className="mt-1 text-xs text-muted">{text}</p>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
