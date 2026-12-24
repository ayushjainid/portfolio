import React from 'react';
import PropTypes from 'prop-types';
import { Helmet } from 'react-helmet';
import { DESIGN_COMPONENTS } from '../designs';

// A preview page for one design, at /designs/<id>/. Kept out of search results so
// it doesn't compete with the home page.
const DesignPreview = ({ location, pageContext }) => {
  const Design = DESIGN_COMPONENTS[pageContext.design];
  return (
    <>
      <Helmet>
        <meta name="robots" content="noindex" />
      </Helmet>
      <Design location={location} />
    </>
  );
};

DesignPreview.propTypes = {
  location: PropTypes.object.isRequired,
  pageContext: PropTypes.shape({ design: PropTypes.string.isRequired }).isRequired,
};

export default DesignPreview;
