import { ArrowRight, Check } from 'lucide-react';
import { useInView } from 'motion/react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/brand/Logo';
import { WhatsAppIcon } from '@/components/brand/SocialIcons';
import { Emphasis } from '@/components/ui/Emphasis';
import { cn } from '@/utils/cn';
import { responsive } from '@/utils/image';

const PERKS = ['perkNew', 'perkOffers', 'perkTips'];
const ENTER =
  'transition-[translate,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';

/** One channel post on the phone: slides up into place when its turn comes. */
function Post({ shown, delay, className, children }) {
  return (
    <div
      style={{ transitionDelay: shown ? `${delay}s` : '0s' }}
      className={cn(
        'max-w-[88%] rounded-2xl rounded-tl-md bg-white p-2.5 text-[12px] leading-snug text-ink shadow-[0_1px_1px_rgb(0_0_0/0.08)]',
        ENTER,
        !shown && 'translate-y-4 opacity-0',
        className,
      )}
    >
      {children}
    </div>
  );
}

/** A phone showing the channel, its posts arriving one by one (wide screens only). Decoration only. */
function ChannelPhone({ shown, photo }) {
  const { t } = useTranslation('home');
  return (
    <div aria-hidden="true" className="relative mx-auto hidden w-[15rem] lg:block">
      <div className="motion-safe:animate-float">
        <div className="overflow-hidden rounded-[2.4rem] border-[8px] border-[#14100d] bg-[#efe6d8] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)]">
          {/* Channel header */}
          <div className="relative z-10 flex items-center gap-2.5 bg-[#f7f1e8] px-3.5 pt-5 pb-3 shadow-[0_1px_0_rgb(0_0_0/0.06)]">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cream ring-1 ring-gold/40">
              <Logo variant="mark" height={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-semibold text-ink">
                {t('community.phone.name')}
              </span>
              <span className="block text-[10px] text-muted">{t('community.phone.kind')}</span>
            </span>
            <span className="rounded-full bg-[#1f8f55] px-2.5 py-1 text-[10px] font-semibold text-white">
              {t('community.phone.follow')}
            </span>
          </div>

          {/* Posts: the newest at the bottom; older ones slip under the header. */}
          <div className="flex h-[16rem] flex-col justify-end gap-2 overflow-hidden px-3 pt-3 pb-4">
            <Post shown={shown} delay={0.3}>
              {t('community.phone.post1')}
              <span className="mt-1 block text-right text-[10px] text-muted">10:30</span>
            </Post>
            {photo && (
              <Post shown={shown} delay={0.9} className="p-1.5">
                <img
                  {...responsive(photo, { width: 360, sizes: '220px' })}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full rounded-xl object-cover object-top"
                />
                <span className="block px-1 pt-1.5">{t('community.phone.post2')}</span>
                <span className="block px-1 text-right text-[10px] text-muted">10:32</span>
              </Post>
            )}
            <Post shown={shown} delay={1.5}>
              {t('community.phone.post3')}
              <span className="mt-1 block text-right text-[10px] text-muted">10:35</span>
            </Post>
            {/* Someone is writing the next one. */}
            <div
              style={{ transitionDelay: shown ? '2.1s' : '0s' }}
              className={cn(
                'flex w-14 shrink-0 items-center justify-center gap-1 rounded-2xl rounded-tl-md bg-white py-3',
                ENTER,
                !shown && 'translate-y-4 opacity-0',
              )}
            >
              {[0, 1, 2].map((k) => (
                <span
                  key={k}
                  style={{ animationDelay: `${k * 0.18}s` }}
                  className="size-1.5 rounded-full bg-muted/70 motion-safe:animate-bounce"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * The home page's last word: an invitation to the shop's WhatsApp channel,
 * on a dark card beside a phone where the channel's posts arrive. Shown only
 * while Settings has a channel link.
 *   link: the channel or community link. photo: a photo for the picture post.
 */
export function CommunityInvite({ link, photo }) {
  const { t } = useTranslation('home');
  const ref = useRef(null);
  const shown = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section className="bg-cream py-12 lg:py-16">
      <div className="mx-auto max-w-[min(100%,90rem)] px-4 sm:px-6 lg:px-10">
        <div
          ref={ref}
          className={cn(
            'relative isolate overflow-hidden rounded-[2rem] bg-espresso px-6 py-10 text-cream sm:px-10 lg:px-16 lg:py-8',
            ENTER,
            !shown && 'translate-y-6 opacity-0',
          )}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_78%_50%,rgb(37_211_102/0.18),transparent_55%)] max-lg:bg-[radial-gradient(circle_at_50%_80%,rgb(37_211_102/0.16),transparent_60%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 -z-10 rounded-[1.6rem] border border-gold/25"
          />

          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
            <div>
              <p className="text-[11px] font-medium tracking-[0.32em] text-gold-light uppercase">
                {t('community.eyebrow')}
              </p>
              <h2 className="mt-3 font-serif text-4xl leading-tight font-normal text-cream sm:text-5xl">
                <Emphasis
                  text={`${t('community.titleFirst')} ${t('community.titleSecond')}`}
                  className="text-gold-light italic"
                />
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream/75 lg:text-base">
                {t('community.story')}
              </p>

              <ul className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-7">
                {PERKS.map((perk) => (
                  <li key={perk} className="flex items-center gap-3 text-sm text-cream/90">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#25D366]/15 text-[#25D366]">
                      <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                    </span>
                    {t(`community.${perk}`)}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-7 py-3.5 text-[13px] font-semibold tracking-wide text-[#062a18] transition-colors hover:bg-[#3ee07a]"
                >
                  <WhatsAppIcon className="size-4.5" />
                  {t('community.cta')}
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                </a>
                <p className="text-xs text-cream/60">{t('community.note')}</p>
              </div>
            </div>

            <ChannelPhone shown={shown} photo={photo} />
          </div>
        </div>
      </div>
    </section>
  );
}
