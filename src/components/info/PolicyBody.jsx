import { Info } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { HelpCta } from '@/components/info/InfoHeader';
import { Container } from '@/components/ui/Container';
import { cn } from '@/utils/cn';

function Block({ block }) {
  if (typeof block === 'string') return <p>{block}</p>;
  if (block.list) {
    return (
      <ul className="space-y-2">
        {block.list.map((item) => (
          <li key={item} className="relative pl-5">
            <span
              aria-hidden="true"
              className="absolute top-[0.6em] left-0 size-1.5 rounded-full bg-gold"
            />
            {item}
          </li>
        ))}
      </ul>
    );
  }
  if (block.table) {
    return (
      <div className="overflow-x-auto border border-line">
        <table className="w-full min-w-[28rem] text-left text-sm">
          <thead className="bg-cream text-[11px] tracking-[0.15em] text-ink uppercase">
            <tr>
              {block.table.head.map((cell) => (
                <th key={cell} scope="col" className="px-4 py-3 font-medium">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-white">
            {block.table.rows.map((row) => (
              <tr key={row.join()}>
                {row.map((cell, i) => (
                  <td key={i} className={cn('px-4 py-3', i === 0 ? 'text-ink' : 'text-muted')}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (block.note) {
    return (
      <p className="flex gap-3 border-l-2 border-gold bg-gold-light/30 px-4 py-3 text-ink">
        <Info className="mt-0.5 size-4 shrink-0 text-gold-dark" />
        {block.note}
      </p>
    );
  }
  return null;
}

/** Highlights the section being read in the side index. */
function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

export function PolicyBody({ policy }) {
  const ids = useMemo(() => policy.sections.map((section) => section.id), [policy]);
  const active = useActiveSection(ids);

  return (
    <Container className="py-10 lg:py-16">
      <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-28">
            <p className="mb-4 text-[11px] font-medium tracking-[0.2em] text-muted uppercase">
              On this page
            </p>
            <ul className="space-y-1 border-l border-line">
              {policy.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className={cn(
                      '-ml-px block border-l-2 py-1.5 pl-4 text-sm transition-colors',
                      active === section.id
                        ? 'border-gold font-medium text-ink'
                        : 'border-transparent text-muted hover:text-ink',
                    )}
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="max-w-3xl">
          {policy.sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-28 border-b border-line py-8 first:pt-0 last:border-0"
            >
              <h2 className="flex items-baseline gap-4 font-serif text-2xl text-ink sm:text-3xl">
                <span className="font-sans text-xs font-medium text-gold-dark lining-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {section.title}
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-muted">
                {section.body.map((block, i) => (
                  <Block key={i} block={block} />
                ))}
              </div>
            </section>
          ))}
          <HelpCta />
        </div>
      </div>
    </Container>
  );
}
