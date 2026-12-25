import React from 'react';
import { Link } from 'gatsby';
import Shell from '../Shell';
import { ArrowRight, Download } from '../icons';

// Nothing here waits for an animation or a script, so the message shows at once.
const NotFound = () => (
  <Shell title="Page not found">
    <header className="gw-page-head">
      <h1>This page isn’t here</h1>
      <p className="gw-intro">
        The address may be old or mistyped. These should get you where you were going.
      </p>
    </header>
    <div className="gw-ctas">
      <Link className="gw-btn gw-solid" to="/">
        Go to the home page <ArrowRight />
      </Link>
      <Link className="gw-btn gw-ghost" to="/pensieve/icg-case-study/">
        Read the ICG case study <ArrowRight />
      </Link>
      <a className="gw-btn gw-ghost" href="/resume.pdf">
        Download resume <Download />
      </a>
    </div>
  </Shell>
);

export default NotFound;
