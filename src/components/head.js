import React from 'react';
import PropTypes from 'prop-types';
import { Helmet } from 'react-helmet';
import { useLocation } from '@reach/router';
import { useStaticQuery, graphql } from 'gatsby';
import { socialMedia } from '@config';

// https://www.gatsbyjs.com/docs/add-seo-component/

const Head = ({ title, description, image }) => {
  const { pathname } = useLocation();

  const { site } = useStaticQuery(
    graphql`
      query {
        site {
          siteMetadata {
            defaultTitle: title
            homeTitle
            defaultDescription: description
            siteUrl
            defaultImage: image
            twitterUsername
          }
        }
      }
    `,
  );

  const { defaultTitle, homeTitle, defaultDescription, siteUrl, defaultImage, twitterUsername } =
    site.siteMetadata;

  const seo = {
    title: title || homeTitle || defaultTitle,
    description: description || defaultDescription,
    image: `${siteUrl}${image || defaultImage}`,
    url: `${siteUrl}${pathname}`,
  };

  const imageAlt = `${defaultTitle}, Senior Software Engineer`;

  // Structured data so search engines can show a profile for the site's owner.
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: defaultTitle,
    url: siteUrl,
    image: `${siteUrl}${defaultImage}`,
    jobTitle: 'Senior Software Engineer',
    worksFor: { '@type': 'Organization', name: 'Walmart Global Tech' },
    alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'New York University' }],
    sameAs: socialMedia
      .filter(({ name }) => ['Linkedin', 'GitHub'].includes(name))
      .map(({ url }) => url),
  };

  return (
    <Helmet title={title} defaultTitle={seo.title} titleTemplate={`%s | ${defaultTitle}`}>
      <html lang="en" />

      {/* The Hull panels logo. New artwork needs new file names, so browsers and apps
          that saved the old picture fetch the new one. */}
      <link rel="icon" href="/favicon.ico" sizes="32x32" />
      <link rel="icon" href="/icons/hull-tab.svg" type="image/svg+xml" sizes="any" />
      <link rel="apple-touch-icon" href="/icons/hull-touch-180.png" />

      <meta name="description" content={seo.description} />
      <meta name="image" content={seo.image} />

      <meta property="og:title" content={seo.title} />
      <meta property="og:description" content={seo.description} />
      <meta property="og:image" content={seo.image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={imageAlt} />
      <meta property="og:url" content={seo.url} />
      <meta property="og:type" content="website" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:creator" content={twitterUsername} />
      <meta name="twitter:title" content={seo.title} />
      <meta name="twitter:description" content={seo.description} />
      <meta name="twitter:image" content={seo.image} />
      <meta name="twitter:image:alt" content={imageAlt} />

      <script type="application/ld+json">{JSON.stringify(personSchema)}</script>

      <meta name="google-site-verification" content="cQzNb0-42M-sOakHxRprQ0ZtnXIQknnPxPo-tjAsILY" />
    </Helmet>
  );
};

export default Head;

Head.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  image: PropTypes.string,
};

Head.defaultProps = {
  title: null,
  description: null,
  image: null,
};
