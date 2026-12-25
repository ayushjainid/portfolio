import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'gatsby';
import { ArrowRight, ArrowUpRight } from './icons';

export const isExternal = href => /^https?:/.test(href);
// A page of this site, as opposed to a file such as /resume.pdf or a mail link.
export const isPage = href => /^\/(?!\/)/.test(href) && !/\.\w+$/.test(href);

/**
 * One link for every destination. Pages of this site open without a reload, and other
 * sites open in a new tab, which screen readers are told about.
 */
export const SmartLink = ({ href, children, ...rest }) => {
  if (isPage(href)) {
    return (
      <Link to={href} {...rest}>
        {children}
      </Link>
    );
  }
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
        <span className="gw-sr"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
};

SmartLink.propTypes = {
  href: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

// Diagonal arrow for other sites, right arrow for pages here, none for email.
export const LinkArrow = ({ href }) => {
  if (isExternal(href)) {
    return <ArrowUpRight className="gw-arrow is-out" />;
  }
  return isPage(href) || href.startsWith('#') ? <ArrowRight className="gw-arrow" /> : null;
};

LinkArrow.propTypes = { href: PropTypes.string.isRequired };
