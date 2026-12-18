import { Helmet } from "react-helmet-async";
import { SITE_URL } from "../data/site";

const SITE_NAME = "Akbarali Tursunboyev";
const DEFAULT_DESC =
  "Tursunboyev Akbarali - Fullstack dasturchi portfoliosi. Bu yerda mening loyihalarim, qiziqarli texnologik maqolalarim va bog'lanish ma'lumotlari joylashgan.";
const DEFAULT_IMAGE = `${SITE_URL}/favicon.png`;

function SEO({ title, description, keywords, image, path, type = "website", noindex }) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  const metaDesc = description || DEFAULT_DESC;
  const pagePath =
    path ?? (typeof window !== "undefined" ? window.location.pathname : "/");
  const canonical = `${SITE_URL}${pagePath}`;
  const ogImage = image || DEFAULT_IMAGE;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDesc} />
      {keywords && <meta name="keywords" content={keywords} />}
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      <link rel="canonical" href={canonical} />

      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDesc} />
      <meta property="og:url" content={canonical} />
      <meta property="og:type" content={type} />
      <meta property="og:image" content={ogImage} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDesc} />
      <meta name="twitter:image" content={ogImage} />
    </Helmet>
  );
}

export default SEO;
