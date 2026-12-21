import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { PhotoStack } from '@/components/motion/PhotoStack';
import { useMainNav } from '@/config/navigation';
import { cn } from '@/utils/cn';

/** The word rolls up on hover and its twin takes its place. */
function RollingWord({ children }) {
  return (
    <span className="relative block overflow-hidden py-0.5">
      <span className="block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/nav:-translate-y-[115%]">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0.5 translate-y-[115%] text-gold-dark transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/nav:translate-y-0"
      >
        {children}
      </span>
    </span>
  );
}

/** Big category names, and the photo of the one pointed at. */
function MegaPanel({ item, open, onPick }) {
  const { t } = useTranslation();
  const links = item.groups.flatMap((group) => group.links);
  const pictured = links.filter((link) => link.image);
  const [active, setActive] = useState(0);
  const show = (link) => {
    const index = pictured.indexOf(link);
    if (index >= 0) setActive(index);
  };
  // The admin may have just removed a category or its photo.
  const shown = Math.min(active, pictured.length - 1);

  return (
    <div
      className={cn(
        'absolute top-full left-1/2 z-40 w-[42rem] -translate-x-1/2 pt-3 transition-[opacity,transform,visibility] duration-300',
        open ? 'visible opacity-100' : 'invisible translate-y-2 opacity-0',
      )}
    >
      <div className="flex items-stretch gap-8 rounded-3xl bg-cream p-3 pl-9 shadow-lift">
        <div className="flex flex-1 flex-col justify-between py-6">
          <ul
            className={cn('group/list grid gap-x-8 gap-y-2.5', links.length > 4 && 'grid-cols-2')}
          >
            {links.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  onClick={onPick}
                  onMouseEnter={() => show(link)}
                  onFocus={() => show(link)}
                  className="inline-block font-serif text-lg leading-snug text-ink transition-[color,opacity,translate] duration-300 group-hover/list:opacity-35 hover:translate-x-1.5 hover:text-gold-dark hover:!opacity-100 focus-visible:!opacity-100"
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <Link
            to={item.to}
            onClick={onPick}
            className="group mt-6 inline-flex items-center gap-3 self-start text-[13px] font-medium text-primary"
          >
            <span className="border-b border-primary/30 pb-1 transition-colors group-hover:border-primary">
              {t('nav.viewAll', { name: item.label })}
            </span>
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        {pictured.length > 0 && (
          <PhotoStack
            photos={pictured.map((link) => link.image)}
            active={shown}
            width={176}
            sizes="176px"
            className="h-56 w-44 shrink-0 rounded-2xl"
          />
        )}
      </div>
    </div>
  );
}

function NavItem({ item }) {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false); // its photos load on the first opening
  const reveal = () => {
    setUsed(true);
    setOpen(true);
  };
  const close = () => setOpen(false);
  const panel = Boolean(item.groups);

  return (
    <li
      className="h-full"
      onMouseEnter={reveal}
      onMouseLeave={close}
      onFocus={reveal}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        event.currentTarget.querySelector('a').focus(); // not lost inside the closed panel
        close();
      }}
    >
      <NavLink
        to={item.to}
        onClick={close}
        aria-expanded={panel ? open : undefined}
        className={({ isActive }) =>
          cn(
            'group/nav relative flex h-full items-center text-[13px] font-medium tracking-[0.12em] uppercase',
            // A short row of stitches marks the page you are on.
            'after:absolute after:inset-x-0 after:bottom-[1.4rem] after:origin-left after:scale-x-0 after:border-b-2 after:border-dashed after:border-gold after:transition-transform after:duration-500',
            (isActive || (panel && open)) && 'after:scale-x-100',
            item.highlight && 'text-gold-dark',
          )
        }
      >
        <RollingWord>{item.label}</RollingWord>
      </NavLink>
      {panel && used && <MegaPanel item={item} open={open} onPick={close} />}
    </li>
  );
}

/**
 * Desktop menu. Ethnic and Western open a wide panel on hover and on
 * keyboard focus (Escape closes it), so it works without a mouse too.
 */
export function DesktopNav() {
  const { t } = useTranslation();
  const mainNav = useMainNav();
  return (
    <nav aria-label={t('nav.main')} className="hidden h-full lg:block">
      <ul className="flex h-full items-center gap-8 xl:gap-10">
        {mainNav.map((item) => (
          <NavItem key={item.to} item={item} />
        ))}
      </ul>
    </nav>
  );
}
