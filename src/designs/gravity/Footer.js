import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'gatsby';

// A quiet live line: how long this visit has lasted, counted from the first page of
// the visit, so it carries on across pages. It updates every 15 seconds and is not
// announced to screen readers, since it is decoration.
const useOrbitTime = () => {
  const [mins, setMins] = useState(null);
  useEffect(() => {
    let start = Date.now();
    try {
      const saved = Number(sessionStorage.getItem('gw-orbit'));
      if (saved) {
        start = saved;
      } else {
        sessionStorage.setItem('gw-orbit', String(start));
      }
    } catch (err) {
      // Private modes can refuse storage; count from this page instead.
    }
    const tick = () => setMins(Math.floor((Date.now() - start) / 60000));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  if (mins === null) {
    return '';
  }
  return mins < 1 ? 'Just arrived in orbit' : `In orbit for ${mins} min`;
};

// `now` is null until the page has loaded in the browser, so the year can't go stale
// in the built HTML.
const Footer = ({ now }) => {
  const orbit = useOrbitTime();
  return (
    <footer className="gw-footer">
      <span className="gw-sign">Simulated by Ayush</span>
      <Link className="gw-link" to="/designs/">
        Past designs
      </Link>
      <span className="gw-foot-meta">
        {now ? `© ${now.getFullYear()} · ` : ''}Built with Gatsby
        {orbit && (
          <span className="gw-orbit" aria-hidden="true">
            {' · '}
            <span className="gw-keep">{orbit}</span>
          </span>
        )}
      </span>
    </footer>
  );
};

Footer.propTypes = { now: PropTypes.instanceOf(Date) };
Footer.defaultProps = { now: null };

export default Footer;
