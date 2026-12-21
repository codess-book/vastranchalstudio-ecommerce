import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { Headline } from '@/components/motion/Headline';

/** Big title + "View all" link, used by the home sections. Mark gold words with *stars*. */
export function SectionHeading({ title, action }) {
  return (
    <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:mb-12">
      <Headline text={title} />
      <Link
        to={action.to}
        className="group inline-flex shrink-0 items-center gap-3 self-start text-[13px] font-medium text-primary sm:mb-1 sm:self-auto"
      >
        <span className="border-b border-primary/30 pb-1 transition-colors group-hover:border-primary">
          {action.label}
        </span>
        <span className="flex size-9 items-center justify-center rounded-full border border-primary/25 transition-colors duration-300 group-hover:bg-primary group-hover:text-cream">
          <ArrowRight className="size-4" />
        </span>
      </Link>
    </div>
  );
}
