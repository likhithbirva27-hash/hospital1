import { Helmet } from "react-helmet-async";
import { useT } from "../../i18n";
import { SITE, LOGO_URL } from "../../config/site";

const enUrl = (p) => `${SITE.url}${p === "/" ? "/" : p}`;

export const Seo = ({ title, description, path }) => {
  const t = useT();
  const url = enUrl(path);
  return (
    <Helmet htmlAttributes={{ lang: t.lang, dir: t.dir }}>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE.name} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${SITE.url}/og-image.jpg`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content={t.locale} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${SITE.url}/og-image.jpg`} />
    </Helmet>
  );
};

export const OrgSchema = () => {
  const data = {
    "@context": "https://schema.org",
    "@type": ["Organization", "MedicalBusiness"],
    name: SITE.name,
    url: SITE.url,
    logo: LOGO_URL,
    image: `${SITE.url}/og-image.jpg`,
    slogan: "We Serve With Integrity",
    description: "Patient facilitator helping international patients plan medical treatment in India.",
    telephone: SITE.phone || SITE.phoneDisplay,
    email: SITE.email || SITE.emailDisplay,
    address: { "@type": "PostalAddress", streetAddress: SITE.address.en, addressLocality: "[Dubai]", addressCountry: "[AE]" },
    identifier: SITE.licenceNo,
    openingHours: SITE.hours.en,
    areaServed: ["Bangladesh", "Nepal", "Myanmar", "Africa", "Gulf countries", "Canada", "Australia", "United States"],
    availableLanguage: ["English"],
    sameAs: Object.values(SITE.social).filter(Boolean),
  };
  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(data)}</script>
    </Helmet>
  );
};
