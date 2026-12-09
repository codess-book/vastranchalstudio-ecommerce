import { site } from '@/config/site';

export function AnnouncementBar() {
  return (
    <div className="bg-primary text-cream">
      <p className="flex h-9 items-center justify-center gap-3 px-4 text-[10px] font-medium tracking-[0.18em] uppercase sm:text-[11px]">
        {site.announcements.map((text, index) => (
          <span key={text} className="flex items-center gap-3">
            {index > 0 && (
              <span aria-hidden="true" className="hidden size-1 rounded-full bg-gold sm:block" />
            )}
            <span className={index > 0 ? 'hidden sm:inline' : undefined}>{text}</span>
          </span>
        ))}
      </p>
    </div>
  );
}
