import { Download, Share, SquarePlus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/brand/Logo';
import { IconButton } from '@/components/ui/IconButton';
import { Modal } from '@/components/ui/Modal';
import { install, useInstall } from '@/lib/installApp';
import { cn } from '@/utils/cn';

/** How to add the shop to an iPhone's home screen. */
function IphoneSteps({ open, onOpenChange }) {
  const { t } = useTranslation();
  const steps = [
    { icon: Share, text: t('install.step1') },
    { icon: SquarePlus, text: t('install.step2') },
    { icon: null, text: t('install.step3') },
  ];
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={t('install.title')}
      description={t('install.text')}
    >
      <ol className="mt-6 space-y-4">
        {steps.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-4 text-sm text-ink">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-cream-dark text-gold-dark">
              {Icon ? <Icon className="size-5" /> : <Logo height={24} />}
            </span>
            {text}
          </li>
        ))}
      </ol>
    </Modal>
  );
}

/**
 * Adds the shop to the phone or laptop. It shows itself only where that is
 * possible and not yet done.
 *   row: a full line for the menu; otherwise a round gold button for the header.
 */
export function InstallButton({ row = false, className }) {
  const { t } = useTranslation();
  const how = useInstall();
  const [steps, setSteps] = useState(false);
  if (!how) return null;

  const onClick = () => {
    if (how === 'steps') setSteps(true);
    else install().catch(() => {}); // closed, or the browser changed its mind
  };

  return (
    <>
      {row ? (
        <button
          type="button"
          onClick={onClick}
          className={cn(
            'flex w-full items-center gap-3 bg-cream-dark px-5 py-4 text-left text-sm font-medium text-ink',
            className,
          )}
        >
          <Download className="size-4.5 text-gold-dark" />
          {t('install.button')}
        </button>
      ) : (
        <IconButton
          label={t('install.button')}
          title={t('install.button')}
          onClick={onClick}
          className={className}
        >
          <span className="flex size-7.5 animate-pop items-center justify-center rounded-full bg-gold-dark text-white">
            <Download className="size-4" />
          </span>
        </IconButton>
      )}
      <IphoneSteps open={steps} onOpenChange={setSteps} />
    </>
  );
}
