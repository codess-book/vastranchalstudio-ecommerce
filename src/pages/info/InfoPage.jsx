import { useParams } from 'react-router';
import { AboutView } from '@/components/info/AboutView';
import { ContactView } from '@/components/info/ContactView';
import { FaqView } from '@/components/info/FaqView';
import { InfoHeader } from '@/components/info/InfoHeader';
import { PolicyBody } from '@/components/info/PolicyBody';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';
import { useInfoPage } from '@/features/content/contentApi';
import NotFoundPage from '@/pages/NotFoundPage';
import { Seo } from '@/components/seo/Seo';
import { PAGE_SEO } from '@/config/seo';

/** Headings of the pages with their own layout; policies bring their own. */
const HEADERS = {
  faq: {
    title: 'Frequently asked',
    emphasis: 'questions',
    intro: 'Quick answers about orders, delivery, returns, sizing and payments.',
  },
  contact: {
    title: 'Contact',
    emphasis: 'us',
    intro: "We're here to help with orders, sizing, styling, anything at all.",
  },
  about: {
    eyebrow: 'Vastranchal Studio',
    title: 'About',
    emphasis: 'us',
    intro: 'Handpicked ethnic and western wear for women, chosen with care.',
  },
};

function Loading() {
  return (
    <Container className="max-w-4xl space-y-4 py-16" aria-busy="true">
      <Skeleton className="h-6 w-1/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-2/3" />
    </Container>
  );
}

/** /pages/:slug — the words come from the admin (Website → Pages); Contact is built in. */
export default function InfoPage() {
  const { slug } = useParams();
  const page = useInfoPage(slug, { enabled: slug !== 'contact' });

  const seo = PAGE_SEO[slug];
  const meta = seo && (
    <Seo title={seo.title} description={seo.description} path={`/pages/${slug}`} />
  );

  if (slug === 'contact') {
    return (
      <>
        {meta}
        <InfoHeader slug={slug} {...HEADERS.contact} />
        <ContactView />
      </>
    );
  }
  if (page.error?.status === 404) return <NotFoundPage />;

  const data = page.data;
  const header = data?.kind === 'policy' ? data.policy : HEADERS[slug];
  return (
    <>
      {meta ??
        (data?.kind === 'policy' && (
          <Seo title={data.policy.title} description={data.policy.intro} path={`/pages/${slug}`} />
        ))}
      {header ? <InfoHeader slug={slug} {...header} /> : <Loading />}
      {!data &&
        (page.isError ? (
          <Container className="py-16 text-center">
            <p className="text-sm text-muted">We couldn&apos;t load this page.</p>
            <Button variant="outline" className="mt-4" onClick={() => page.refetch()}>
              Try again
            </Button>
          </Container>
        ) : (
          header && <Loading />
        ))}
      {data?.kind === 'faq' && <FaqView faq={data.faq} />}
      {data?.kind === 'about' && <AboutView about={data.about} />}
      {data?.kind === 'policy' && <PolicyBody key={slug} policy={data.policy} />}
    </>
  );
}
