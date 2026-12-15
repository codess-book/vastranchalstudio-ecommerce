import { m } from 'motion/react';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router';

export function AuthHeading({ eyebrow, title, children }) {
  return (
    <m.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="mb-8"
    >
      {eyebrow && (
        <p className="text-[11px] font-medium tracking-[0.3em] text-gold-dark uppercase">
          {eyebrow}
        </p>
      )}
      <h1 className="mt-3 font-serif text-4xl leading-tight font-light text-ink">{title}</h1>
      {children && <p className="mt-3 text-sm leading-relaxed text-muted">{children}</p>}
    </m.div>
  );
}

const legalLink = 'text-ink underline underline-offset-2 hover:text-gold-dark';

export function LegalNote() {
  const { t } = useTranslation('account');
  return (
    <p className="text-center text-xs leading-relaxed text-muted">
      <Trans
        t={t}
        i18nKey="legal"
        components={[
          <Link key="terms" to="/pages/terms" className={legalLink} />,
          <Link key="privacy" to="/pages/privacy" className={legalLink} />,
        ]}
      />
    </p>
  );
}
