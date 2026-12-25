import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'gatsby';
import Shell from '../Shell';
import { PostRow } from './parts';

const Tag = ({ data, pageContext }) => (
  <Shell title={`Posts tagged ${pageContext.tag}`}>
    <header className="gw-page-head">
      <h1>{pageContext.tag}</h1>
      <p className="gw-intro">Posts with this tag.</p>
    </header>
    <ul className="gw-posts">
      {data.allMarkdownRemark.edges.map(({ node }) => (
        <PostRow key={node.frontmatter.slug} post={node.frontmatter} />
      ))}
    </ul>
    <p>
      <Link className="gw-link" to="/pensieve/tags/">
        All tags
      </Link>
    </p>
  </Shell>
);

Tag.propTypes = {
  data: PropTypes.object.isRequired,
  pageContext: PropTypes.shape({ tag: PropTypes.string.isRequired }).isRequired,
};

export default Tag;
