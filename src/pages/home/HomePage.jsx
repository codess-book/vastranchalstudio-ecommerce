import { Logo } from '@/components/brand/Logo';

export default function HomePage() {
  return (
    <section className="flex min-h-screen flex-col items-center justify-center gap-10 bg-cream">
      <Logo variant="full" height={180} />
      <div className="flex items-center gap-6 bg-primary px-10 py-6">
        <Logo tone="light" height={48} />
        <Logo variant="full" tone="light" height={64} />
      </div>
    </section>
  );
}
