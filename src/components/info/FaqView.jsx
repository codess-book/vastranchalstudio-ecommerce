import { Plus } from 'lucide-react';
import { HelpCta } from '@/components/info/InfoHeader';
import { Container } from '@/components/ui/Container';

/** faq: [{ topic, items: [{ q, a }] }] from the admin (Website → Pages → FAQs). */
export function FaqView({ faq }) {
  return (
    <Container className="max-w-4xl py-10 lg:py-16">
      <div className="space-y-12">
        {faq.map((group) => (
          <section key={group.topic}>
            <h2 className="mb-4 text-[11px] font-medium tracking-[0.25em] text-gold-dark uppercase">
              {group.topic}
            </h2>
            <div className="divide-y divide-line border-y border-line bg-white">
              {group.items.map(({ q: question, a: answer }) => (
                <details key={question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-5 py-5 font-serif text-lg text-ink transition-colors hover:text-gold-dark sm:px-6 [&::-webkit-details-marker]:hidden">
                    {question}
                    <Plus className="size-5 shrink-0 text-gold-dark transition-transform duration-300 group-open:rotate-45" />
                  </summary>
                  <p className="px-5 pb-6 text-[15px] leading-relaxed text-muted sm:px-6">
                    {answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
      <HelpCta />
    </Container>
  );
}
