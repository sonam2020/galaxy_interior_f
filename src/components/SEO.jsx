
import { Helmet } from "react-helmet-async";

const SEO = ({
  title,
  description,
  keywords,
  url
}) => {
  const siteName = "Galaxy Interiors";
  const siteUrl = "https://thegalaxyinterior.in";

  return (
    <Helmet>
      <title>{title} | {siteName}</title>

      <meta name="description" content={description} />

      <meta name="keywords" content={keywords} />

      <meta name="robots" content="index, follow" />

      <meta name="author" content={siteName} />

      <link
        rel="canonical"
        href={`${siteUrl}${url}`}
      />

      <meta property="og:title" content={`${title} | ${siteName}`} />

      <meta property="og:description" content={description} />

      <meta property="og:type" content="website" />

      <meta property="og:url" content={`${siteUrl}${url}`} />

      <meta property="og:site_name" content={siteName} />
    </Helmet>
  );
};

export default SEO;
