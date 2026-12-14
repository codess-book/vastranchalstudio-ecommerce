import { MessageCircleMore, Phone, X } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { InstagramIcon, WhatsAppIcon } from '@/components/brand/SocialIcons';
import { site } from '@/config/site';
import { cn } from '@/utils/cn';

/** Read when shown, so they follow the language and the store's settings. */
const options = (t) => [
  {
    label: t('contact.whatsapp'),
    href: site.whatsappHref,
    external: true,
    icon: WhatsAppIcon,
    className: 'bg-[#25D366] text-white',
  },
  {
    label: t('contact.instagram'),
    href: site.instagramHref,
    external: true,
    icon: InstagramIcon,
    className:
      'bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fd5949_45%,#d6249f_60%,#285aeb_90%)] text-white',
  },
  {
    label: t('contact.call'),
    href: site.phoneHref,
    icon: Phone,
    className: 'bg-cream text-ink ring-1 ring-line',
  },
];

const list = {
  open: { transition: { staggerChildren: 0.06, staggerDirection: -1 } },
  closed: { transition: { staggerChildren: 0.04 } },
};
const item = {
  open: { opacity: 1, y: 0, scale: 1 },
  closed: { opacity: 0, y: 16, scale: 0.8 },
};

/**
 * One floating "contact us" button that opens WhatsApp, Instagram and Call.
 * Closes on Esc or a tap outside. Sits above the mobile tab bar.
 */
export function ContactFab({ raised = false }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && setOpen(false);
    const onPointer = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={cn(
        'fixed right-3 z-30 flex flex-col items-end gap-2.5 lg:right-6 lg:bottom-6 lg:gap-3',
        raised
          ? 'bottom-[calc(5.5rem+env(safe-area-inset-bottom))]'
          : 'bottom-[calc(4.5rem+env(safe-area-inset-bottom))]',
      )}
    >
      <AnimatePresence>
        {open && (
          <m.ul
            id="contact-options"
            variants={list}
            initial="closed"
            animate="open"
            exit="closed"
            className="flex flex-col items-end gap-2.5 lg:gap-3"
          >
            {options(t).map(({ label, href, external, icon: Icon, className }) => (
              <m.li
                key={label}
                variants={item}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              >
                <a
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noreferrer' : undefined}
                  onClick={() => setOpen(false)}
                  className="group flex items-center gap-3"
                >
                  <span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-medium lg:px-4 lg:py-2 lg:text-xs tracking-wide text-ink shadow-soft">
                    {label}
                  </span>
                  <span
                    className={cn(
                      'flex size-10 items-center justify-center rounded-full shadow-lift lg:size-12 transition-transform group-hover:scale-110',
                      className,
                    )}
                  >
                    <Icon className="size-4.5 lg:size-5.5" />
                  </span>
                </a>
              </m.li>
            ))}
          </m.ul>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="contact-options"
        aria-label={open ? t('contact.close') : t('contact.open')}
        className="relative flex size-11 items-center justify-center rounded-full bg-primary lg:size-14 text-champagne shadow-lift ring-1 ring-champagne/40 transition-transform hover:scale-105"
      >
        {!open && (
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-ping rounded-full bg-champagne/25 [animation-duration:2.6s]"
          />
        )}
        <AnimatePresence mode="wait" initial={false}>
          <m.span
            key={open ? 'close' : 'open'}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="flex"
          >
            {open ? (
              <X className="size-5 lg:size-6" />
            ) : (
              <MessageCircleMore className="size-5 lg:size-6" />
            )}
          </m.span>
        </AnimatePresence>
      </button>
    </div>
  );
}
