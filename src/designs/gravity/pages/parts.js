import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'gatsby';
import kebabCase from 'lodash/kebabCase';
import { ArrowRight } from '../icons';
import { keepHyphens } from '../words';

// Dates in front matter are plain days, so read them as UTC. In a US time zone they
// would otherwise show the day before.
export const formatDate = date =>
  new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });

// Slugs and links in the content have no final slash. Adding it saves a redirect.
export const withSlash = path => path.replace(/\/?(#.*)?$/, '/$1');

export const TagLinks = ({ tags }) =>
  tags && tags.length > 0 ? (
    <ul className="gw-tags" aria-label="Tags">
      {tags.map(tag => (
        <li key={tag}>
          <Link to={`/pensieve/tags/${kebabCase(tag)}/`}>{tag}</Link>
        </li>
      ))}
    </ul>
  ) : null;

TagLinks.propTypes = { tags: PropTypes.arrayOf(PropTypes.string) };
TagLinks.defaultProps = { tags: null };

export const PostRow = ({ post }) => (
  <li className="gw-post">
    <Link className="gw-row" to={withSlash(post.slug)}>
      <div className="gw-row-text">
        <h2>{keepHyphens(post.title)}</h2>
        <span>
          {formatDate(post.date)}
          {post.description ? ` · ${post.description}` : ''}
        </span>
      </div>
      <ArrowRight className="gw-arrow" />
    </Link>
    <TagLinks tags={post.tags} />
  </li>
);

PostRow.propTypes = {
  post: PropTypes.shape({
    title: PropTypes.string.isRequired,
    slug: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    description: PropTypes.string,
    tags: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
};
