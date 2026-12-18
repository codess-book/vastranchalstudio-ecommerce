import { site } from '@/config/site';
import { absolute, TAGLINE } from '@/lib/seo';

/**
 * The page's title, description, canonical address and link-preview tags.
 * React 19 moves <title>, <meta> and <link> written anywhere into <head>,
 * so each page renders one <Seo> and the tags follow it on navigation.
 *
 *   <Seo title="Silk sarees" description="…" path="/collections/sarees" />
 *   <Seo title="Checkout" noindex />          // never in search results
 *   <Seo … jsonLd={{ '@type': 'Product', … }} />
 *
 * Addresses use VITE_SITE_URL (the shop's public address, e.g.
 * https://vastranchalstudio.com) so previews and canonicals never point at
 * a preview deploy; in development it falls back to this browser's origin.
 */
const DEFAULT_IMAGE = '/og-image.png';

/** A Cloudinary copy for previews: 1200 px wide JPEG (every app shows it). */
const previewImage = (url) =>
  url?.includes('res.cloudinary.com') && url.includes('/upload/')
    ? url.replace('/upload/', '/upload/c_limit,w_1200,f_jpg,q_auto/')
    : url;

export function Seo({
  title,
  description,
  path,
  image,
  type = 'website',
  noindex = false,
  jsonLd,
}) {
  const name = site.name;
  const full = title ? `${title} | ${name}` : `${name} | ${TAGLINE}`;
  const url = path ? absolute(path) : null;
  const picture = absolute(previewImage(image) || DEFAULT_IMAGE);
  const blocks = [jsonLd].flat().filter(Boolean);
  return (
    <>
      <title>{full}</title>
      {description && <meta name="description" content={description} />}
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large" />
      )}
      {url && !noindex && <link rel="canonical" href={url} />}
      <meta property="og:site_name" content={name} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={full} />
      {description && <meta property="og:description" content={description} />}
      {url && <meta property="og:url" content={url} />}
      <meta property="og:image" content={picture} />
      <meta property="og:locale" content="en_IN" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={full} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={picture} />
      {blocks.map((block, i) => (
        <script
          // Structured data for Google (products, breadcrumbs, the store).
          key={i}
          type="application/ld+json"
          // JSON.stringify escapes quotes; "<" is escaped so text can't close the tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({ '@context': 'https://schema.org', ...block }).replace(
              /</g,
              '\\u003c',
            ),
          }}
        />
      ))}
    </>
  );
}
