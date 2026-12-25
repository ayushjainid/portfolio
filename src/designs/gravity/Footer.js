import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'gatsby';

// `now` is null until the page has loaded in the browser, so the year can't go stale
// in the built HTML.
const Footer = ({ now }) => (
  <footer className="gw-footer">
    <span>{now ? `© ${now.getFullYear()} · ` : ''}Built with Gatsby</span>
    <Link className="gw-link" to="/designs/">
      Past designs
    </Link>
  </footer>
);

Footer.propTypes = { now: PropTypes.instanceOf(Date) };
Footer.defaultProps = { now: null };

export default Footer;
