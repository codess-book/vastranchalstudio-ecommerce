import { useParams } from 'react-router';
import { AboutView } from '@/components/info/AboutView';
import { ContactView } from '@/components/info/ContactView';
import { FaqView } from '@/components/info/FaqView';
import { InfoHeader } from '@/components/info/InfoHeader';
import { PolicyBody } from '@/components/info/PolicyBody';
import { POLICIES } from '@/content/policies';
import NotFoundPage from '@/pages/NotFoundPage';

/** Pages with their own layout; everything else is a policy from content/policies.js. */
const SPECIAL = {
  faq: {
    header: {
      title: 'Frequently asked',
      emphasis: 'questions',
      intro: 'Quick answers about orders, delivery, returns, sizing and payments.',
    },
    View: FaqView,
  },
  contact: {
    header: {
      title: 'Contact',
      emphasis: 'us',
      intro: "We're here to help with orders, sizing, styling, anything at all.",
    },
    View: ContactView,
  },
  about: {
    header: {
      eyebrow: 'Vastranchal Studio',
      title: 'About',
      emphasis: 'us',
      intro: 'Handpicked ethnic and western wear for women, chosen with care.',
    },
    View: AboutView,
  },
};

export default function InfoPage() {
  const { slug } = useParams();
  const special = SPECIAL[slug];
  const policy = POLICIES[slug];

  if (special) {
    const { View, header } = special;
    return (
      <>
        <InfoHeader slug={slug} {...header} />
        <View />
      </>
    );
  }
  if (!policy) return <NotFoundPage />;
  return (
    <>
      <InfoHeader slug={slug} {...policy} />
      <PolicyBody key={slug} policy={policy} />
    </>
  );
}
