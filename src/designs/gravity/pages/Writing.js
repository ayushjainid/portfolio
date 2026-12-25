import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'gatsby';
import Shell from '../Shell';
import { PostRow } from './parts';

const Writing = ({ data }) => (
  <Shell title="Writing">
    <header className="gw-page-head">
      <h1>Writing</h1>
      <p className="gw-intro">Notes on building GenAI and data systems.</p>
    </header>
    <ul className="gw-posts">
      {data.allMarkdownRemark.edges.map(({ node }) => (
        <PostRow key={node.frontmatter.slug} post={node.frontmatter} />
      ))}
    </ul>
    <p>
      <Link className="gw-link" to="/pensieve/tags/">
        Browse by tag
      </Link>
    </p>
  </Shell>
);

Writing.propTypes = { data: PropTypes.object.isRequired };

export default Writing;
