import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'gatsby';
import GravityHead from './GravityHead';
import Footer from './Footer';
import { ThemeToggle, useTheme } from './Theme';
import useBeam from './useSpotlight';
import useSelecting from './useSelecting';

// The frame for every page besides the home page: posts, tags, past designs and 404.
// Reading comes first here, so the grid stays still, sits behind the header only, and
// the normal pointer is used.
const Shell = ({ title, children }) => {
  const [now, setNow] = useState(null);
  const [theme, toggleTheme] = useTheme();
  const rootRef = useRef(null);
  useBeam(rootRef);
  useSelecting(rootRef);
  useEffect(() => setNow(new Date()), []);

  return (
    <div className="gw gw-inner" ref={rootRef}>
      <GravityHead title={title} />
      <a className="gw-skip" href="#main">
        Skip to content
      </a>
      <header className="gw-top">
        <Link className="gw-top-name" to="/">
          Ayush Jain
        </Link>
        <nav className="gw-top-nav" aria-label="Site">
          <Link to="/#work">Work</Link>
          <Link to="/#projects">Projects</Link>
          <Link to="/pensieve/">Writing</Link>
          <Link to="/#resume">Resume</Link>
          <Link to="/#contact">Contact</Link>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </nav>
      </header>
      <main id="main" className="gw-page">
        {children}
      </main>
      <Footer now={now} />
    </div>
  );
};

Shell.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

export default Shell;
