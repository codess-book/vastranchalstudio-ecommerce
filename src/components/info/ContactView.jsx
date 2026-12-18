import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { m } from 'motion/react';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { InstagramIcon } from '@/components/brand/SocialIcons';
import { FormAlert } from '@/components/auth/FormAlert';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Input } from '@/components/ui/Input';
import { site } from '@/config/site';
import { cleanPhone } from '@/features/auth/schemas';
import { useAuth } from '@/features/auth/session';
import { CONTACT_TOPICS, contactSchema, sendContactMessage } from '@/features/support/contactApi';
import { apiErrorText, errorText } from '@/i18n';
import { cn } from '@/utils/cn';

function Channel({ icon: Icon, title, detail, href, external, cta }) {
  const content = (
    <>
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-cream text-gold-dark transition-colors group-hover:bg-primary group-hover:text-gold">
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-ink">{title}</span>
        <span className="mt-0.5 block text-sm text-muted">{detail}</span>
      </span>
      {cta && (
        <span className="text-[11px] font-medium tracking-[0.18em] text-gold-dark uppercase">
          {cta}
        </span>
      )}
    </>
  );
  const className = cn(
    'group flex items-center gap-4 border border-line bg-white p-5 transition-colors',
    href && 'hover:border-gold/60',
  );
  return href ? (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className={className}
    >
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}

function ContactForm() {
  // Field messages are account text keys (features/auth/schemas.js).
  const { t } = useTranslation(['common', 'account']);
  const { user } = useAuth();
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: user?.name ?? '',
      phone: user?.phone ?? '',
      email: user?.email ?? '',
      orderNumber: '',
      topic: '',
      message: '',
      website: '',
    },
    mode: 'onTouched',
  });
  const send = useMutation({ mutationFn: sendContactMessage });
  const phone = register('phone');

  if (send.isSuccess) {
    const whatsapp = site.whatsappLink(
      t('contact.whatsappAbout', { ticket: send.data.ticket, message: getValues('message') }),
    );
    return (
      <m.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center py-10 text-center"
      >
        <CheckCircle2 className="size-12 text-gold-dark" />
        <h3 className="mt-5 font-serif text-3xl text-ink">{t('contact.sent')}</h3>
        <p className="mt-2 max-w-sm text-sm text-muted">
          <Trans
            t={t}
            i18nKey="contact.sentText"
            values={{ ticket: send.data.ticket }}
            components={[<span key="ref" className="font-medium text-ink" />]}
          />
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button as="a" href={whatsapp} target="_blank" rel="noreferrer" variant="outline">
            <MessageCircle className="size-4" /> {t('contact.alsoWhatsapp')}
          </Button>
          <Button variant="ghost" onClick={() => send.reset()}>
            {t('contact.another')}
          </Button>
        </div>
      </m.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit((values) => send.mutate(values))}
      noValidate
      className="grid gap-5 sm:grid-cols-2"
    >
      <Input
        id="contact-name"
        label={t('contact.name')}
        autoComplete="name"
        error={errorText(errors.name)}
        {...register('name')}
      />
      <Input
        id="contact-phone"
        label={t('contact.phone')}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        leftIcon={<span className="text-[15px] text-ink">+91</span>}
        inputClassName="pl-13"
        error={errorText(errors.phone)}
        {...phone}
        onChange={(event) => {
          event.target.value = cleanPhone(event.target.value);
          phone.onChange(event);
        }}
      />
      <Input
        id="contact-email"
        label={t('contact.email')}
        type="email"
        autoComplete="email"
        error={errorText(errors.email)}
        {...register('email')}
      />
      <Input
        id="contact-order"
        label={t('contact.order')}
        placeholder={t('contact.orderPlaceholder')}
        error={errorText(errors.orderNumber)}
        {...register('orderNumber')}
      />
      {/* Hidden from people (and screen readers): only bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('website')}
        />
      </div>
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <label htmlFor="contact-topic" className="text-xs font-medium tracking-wide text-ink">
          {t('contact.topic')}
        </label>
        <select
          id="contact-topic"
          aria-invalid={errors.topic ? true : undefined}
          className={cn(
            'h-12 w-full border bg-white px-4 text-[15px] text-ink outline-none focus:border-primary',
            errors.topic ? 'border-danger' : 'border-line',
          )}
          {...register('topic')}
        >
          <option value="" disabled>
            {t('contact.chooseTopic')}
          </option>
          {CONTACT_TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {t(`contact.topics.${topic}`)}
            </option>
          ))}
        </select>
        {errors.topic && (
          <p role="alert" className="text-xs text-danger">
            {errorText(errors.topic)}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <label htmlFor="contact-message" className="text-xs font-medium tracking-wide text-ink">
          {t('contact.message')}
        </label>
        <textarea
          id="contact-message"
          rows={5}
          maxLength={1000}
          aria-invalid={errors.message ? true : undefined}
          className={cn(
            'w-full resize-y border bg-white px-4 py-3 text-[15px] text-ink outline-none focus:border-primary',
            errors.message ? 'border-danger' : 'border-line',
          )}
          {...register('message')}
        />
        {errors.message && (
          <p role="alert" className="text-xs text-danger">
            {errorText(errors.message)}
          </p>
        )}
      </div>
      <FormAlert className="sm:col-span-2">{send.error && apiErrorText(send.error)}</FormAlert>
      <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
        <p className="flex items-center gap-2 text-xs text-muted">
          <ShieldCheck className="size-4 text-gold-dark" />
          {t('contact.privacy')}
        </p>
        <Button type="submit" loading={send.isPending}>
          {t('contact.send')}
        </Button>
      </div>
    </form>
  );
}

export function ContactView() {
  const { t } = useTranslation('common');
  const { legal } = site;
  return (
    <Container className="py-10 lg:py-16">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-14">
        <div className="space-y-3">
          <h2 className="mb-5 font-serif text-3xl font-light text-ink">{t('contact.talk')}</h2>
          <Channel
            icon={MessageCircle}
            title="WhatsApp"
            detail={t('contact.whatsappDetail')}
            href={site.whatsappHref}
            external
            cta={t('contact.chat')}
          />
          <Channel
            icon={Phone}
            title={t('contact.call')}
            detail={site.phoneDisplay}
            href={site.phoneHref}
            cta={t('contact.callCta')}
          />
          {legal.email && (
            <Channel
              icon={Mail}
              title={t('contact.emailTitle')}
              detail={legal.email}
              href={`mailto:${legal.email}`}
              cta={t('contact.write')}
            />
          )}
          <Channel
            icon={InstagramIcon}
            title="Instagram"
            detail={t('contact.instagramDetail')}
            href={site.instagramHref}
            external
            cta={t('contact.follow')}
          />
          <Channel icon={Clock} title={t('contact.hours')} detail={site.supportHours} />
          {legal.address && (
            <Channel icon={MapPin} title={t('contact.studio')} detail={legal.address} />
          )}

          {legal.grievanceOfficer && (
            <div className="mt-6 border-t border-line pt-6 text-xs leading-relaxed text-muted">
              <p className="font-medium tracking-[0.15em] text-ink uppercase">
                {t('contact.grievance')}
              </p>
              <p className="mt-2">
                {legal.grievanceOfficer.name} ·{' '}
                <a href={`mailto:${legal.grievanceOfficer.email}`} className="underline">
                  {legal.grievanceOfficer.email}
                </a>
              </p>
              <p className="mt-1">{t('contact.grievanceText')}</p>
            </div>
          )}
          {legal.gstin && <p className="pt-2 text-xs text-muted">GSTIN {legal.gstin}</p>}
        </div>

        <div className="border border-line bg-white p-6 sm:p-8">
          <h2 className="font-serif text-3xl font-light text-ink">{t('contact.formTitle')}</h2>
          <p className="mt-1 mb-7 text-sm text-muted">
            <Trans
              t={t}
              i18nKey="contact.faq"
              components={[
                <Link
                  key="faq"
                  to="/pages/faq"
                  className="font-medium text-gold-dark underline-offset-4 hover:underline"
                />,
              ]}
            />
          </p>
          <ContactForm />
        </div>
      </div>
    </Container>
  );
}
