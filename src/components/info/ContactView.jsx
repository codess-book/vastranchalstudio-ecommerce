import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { m } from 'motion/react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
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
import { errorText } from '@/i18n';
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
  useTranslation('account');
  const { user } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: user?.name ?? '',
      phone: user?.phone ?? '',
      email: user?.email ?? '',
      orderId: '',
      topic: '',
      message: '',
    },
    mode: 'onTouched',
  });
  const send = useMutation({ mutationFn: sendContactMessage });
  const phone = register('phone');

  if (send.isSuccess) {
    return (
      <m.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center py-10 text-center"
      >
        <CheckCircle2 className="size-12 text-gold-dark" />
        <h3 className="mt-5 font-serif text-3xl text-ink">Message sent</h3>
        <p className="mt-2 max-w-sm text-sm text-muted">
          Thank you! Your reference is{' '}
          <span className="font-medium text-ink">#{send.data.data.ticket}</span>. We&apos;ll reply
          on WhatsApp or email within one working day.
        </p>
        <Button variant="outline" className="mt-6" onClick={() => send.reset()}>
          Send another message
        </Button>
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
        label="Full name"
        autoComplete="name"
        error={errorText(errors.name)}
        {...register('name')}
      />
      <Input
        label="Mobile number"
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
        label="Email (optional)"
        type="email"
        autoComplete="email"
        error={errorText(errors.email)}
        {...register('email')}
      />
      <Input
        label="Order number (if any)"
        placeholder="e.g. VS2612091234"
        error={errors.orderId?.message}
        {...register('orderId')}
      />
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <label htmlFor="contact-topic" className="text-xs font-medium tracking-wide text-ink">
          Topic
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
            Choose a topic
          </option>
          {CONTACT_TOPICS.map((topic) => (
            <option key={topic}>{topic}</option>
          ))}
        </select>
        {errors.topic && (
          <p role="alert" className="text-xs text-danger">
            {errors.topic.message}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <label htmlFor="contact-message" className="text-xs font-medium tracking-wide text-ink">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={5}
          aria-invalid={errors.message ? true : undefined}
          className={cn(
            'w-full resize-y border bg-white px-4 py-3 text-[15px] text-ink outline-none focus:border-primary',
            errors.message ? 'border-danger' : 'border-line',
          )}
          {...register('message')}
        />
        {errors.message && (
          <p role="alert" className="text-xs text-danger">
            {errors.message.message}
          </p>
        )}
      </div>
      <FormAlert className="sm:col-span-2">{send.error?.message}</FormAlert>
      <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
        <p className="flex items-center gap-2 text-xs text-muted">
          <ShieldCheck className="size-4 text-gold-dark" />
          We only use these details to reply to you.
        </p>
        <Button type="submit" loading={send.isPending}>
          Send message
        </Button>
      </div>
    </form>
  );
}

export function ContactView() {
  const { legal } = site;
  return (
    <Container className="py-10 lg:py-16">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-14">
        <div className="space-y-3">
          <h2 className="mb-5 font-serif text-3xl font-light text-ink">Talk to us</h2>
          <Channel
            icon={MessageCircle}
            title="WhatsApp"
            detail="Fastest: chat, photos, size help"
            href={site.whatsappHref}
            external
            cta="Chat"
          />
          <Channel
            icon={Phone}
            title="Call us"
            detail={site.phoneDisplay}
            href={site.phoneHref}
            cta="Call"
          />
          {legal.email && (
            <Channel
              icon={Mail}
              title="Email"
              detail={legal.email}
              href={`mailto:${legal.email}`}
              cta="Write"
            />
          )}
          <Channel
            icon={InstagramIcon}
            title="Instagram"
            detail="New drops and styling ideas"
            href={site.instagramHref}
            external
            cta="Follow"
          />
          <Channel icon={Clock} title="Support hours" detail={site.supportHours} />
          {legal.address && <Channel icon={MapPin} title="Studio" detail={legal.address} />}

          {legal.grievanceOfficer && (
            <div className="mt-6 border-t border-line pt-6 text-xs leading-relaxed text-muted">
              <p className="font-medium tracking-[0.15em] text-ink uppercase">Grievance officer</p>
              <p className="mt-2">
                {legal.grievanceOfficer.name} ·{' '}
                <a href={`mailto:${legal.grievanceOfficer.email}`} className="underline">
                  {legal.grievanceOfficer.email}
                </a>
              </p>
              <p className="mt-1">
                We acknowledge complaints within 48 hours and resolve them within a month.
              </p>
            </div>
          )}
          {legal.gstin && <p className="pt-2 text-xs text-muted">GSTIN {legal.gstin}</p>}
        </div>

        <div className="border border-line bg-white p-6 sm:p-8">
          <h2 className="font-serif text-3xl font-light text-ink">Send us a message</h2>
          <p className="mt-1 mb-7 text-sm text-muted">
            Have a question about an order? Check the{' '}
            <Link
              to="/pages/faq"
              className="font-medium text-gold-dark underline-offset-4 hover:underline"
            >
              FAQs
            </Link>{' '}
            first; most answers are there.
          </p>
          <ContactForm />
        </div>
      </div>
    </Container>
  );
}
