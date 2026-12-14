import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { Container } from '@/components/ui/Container';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/format';

const HELP_PAGES = [
  { slug: 'faq', label: 'FAQs' },
  { slug: 'shipping', label: 'Shipping' },
  { slug: 'returns', label: 'Returns & Exchange' },
  { slug: 'cancellation', label: 'Cancellation & Refunds' },
  { slug: 'contact', label: 'Contact us' },
  { slug: 'about', label: 'About us' },
  { slug: 'privacy', label: 'Privacy' },
  { slug: 'terms', label: 'Terms' },
];

/** Breadcrumb, title, intro and a switcher between the help pages. */
export function InfoHeader({ slug, eyebrow = 'Help centre', title, emphasis, intro, updated }) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-cream">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 -right-24 hidden h-[30rem] w-80 rounded-t-full border border-gold/25 md:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 -right-10 hidden h-[30rem] w-80 rounded-t-full border border-gold/15 md:block"
      />
      <Container className="relative pt-6 pb-8 lg:pt-8 lg:pb-10">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-[11px] tracking-[0.18em] text-muted uppercase">
            <li>
              <Link to="/" className="hover:text-ink">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3" />
            </li>
            <li aria-current="page" className="text-ink">
              {[title, emphasis].filter(Boolean).join(' ')}
            </li>
          </ol>
        </nav>

        <div className="mt-8 flex flex-col gap-3 lg:mt-12">
          <p className="flex items-center gap-3 text-[11px] font-medium tracking-[0.3em] text-gold-dark uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            {eyebrow}
          </p>
          <h1 className="font-serif text-5xl leading-[1] font-light text-ink sm:text-6xl">
            {title} {emphasis && <em className="text-gold-dark">{emphasis}</em>}
          </h1>
          {intro && <p className="max-w-xl text-sm leading-relaxed text-muted">{intro}</p>}
          {updated && <p className="text-xs text-muted">Last updated {formatDate(updated)}</p>}
        </div>

        <ul className="-mx-4 mt-7 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
          {HELP_PAGES.map((page) => {
            const active = page.slug === slug;
            return (
              <li key={page.slug} className="shrink-0">
                <Link
                  to={`/pages/${page.slug}`}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex h-9 items-center rounded-full border px-4 text-xs tracking-wide transition-colors',
                    active
                      ? 'border-primary bg-primary text-cream'
                      : 'border-line bg-white text-ink hover:border-primary',
                  )}
                >
                  {page.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

/** "Still need help?" band at the end of every help page. */
export function HelpCta() {
  return (
    <div className="mt-16 flex flex-col items-start gap-5 border border-line bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
      <div>
        <p className="font-serif text-2xl text-ink">Still have a question?</p>
        <p className="mt-1 text-sm text-muted">Our team usually replies within a few hours.</p>
      </div>
      <Link
        to="/pages/contact"
        className="inline-flex h-11 items-center bg-primary px-6 text-xs font-medium tracking-[0.18em] text-cream uppercase transition-colors hover:bg-primary-dark"
      >
        Contact us
      </Link>
    </div>
  );
}
