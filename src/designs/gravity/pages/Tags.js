import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'gatsby';
import kebabCase from 'lodash/kebabCase';
import Shell from '../Shell';
import { ArrowRight } from '../icons';

const Tags = ({ data }) => (
  <Shell title="Tags">
    <header className="gw-page-head">
      <h1>Tags</h1>
    </header>
    <ul className="gw-posts">
      {data.allMarkdownRemark.group.map(tag => (
        <li key={tag.fieldValue} className="gw-post">
          <Link className="gw-row" to={`/pensieve/tags/${kebabCase(tag.fieldValue)}/`}>
            <span className="gw-row-text">
              <b>{tag.fieldValue}</b>
              <span>
                {tag.totalCount} {tag.totalCount === 1 ? 'post' : 'posts'}
              </span>
            </span>
            <ArrowRight className="gw-arrow" />
          </Link>
        </li>
      ))}
    </ul>
    <p>
      <Link className="gw-link" to="/pensieve/">
        All writing
      </Link>
    </p>
  </Shell>
);

Tags.propTypes = { data: PropTypes.object.isRequired };

export default Tags;
