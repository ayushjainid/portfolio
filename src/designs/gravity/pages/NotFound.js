import React from 'react';
import { Link } from 'gatsby';
import Shell from '../Shell';
import { ArrowRight, Download } from '../icons';

// Nothing here waits for an animation or a script, so the message shows at once.
const NotFound = () => (
  <Shell title="Page not found">
    <header className="gw-page-head">
      <svg
        className="gw-lost"
        aria-hidden="true"
        width="132"
        height="96"
        viewBox="0 0 132 96"
        fill="none">
        {/* The far half of the orbit, then a solid planet, then the near half, so no line
            shows through the planet or crosses another. */}
        <path d="M8 54A58 18 0 0 1 124 54" stroke="currentColor" strokeOpacity="0.22" />
        <circle
          cx="66"
          cy="54"
          r="20"
          style={{ fill: 'color-mix(in srgb, currentColor 10%, var(--bg))' }}
          stroke="currentColor"
          strokeOpacity="0.35"
        />
        <path d="M8 54A58 18 0 0 0 124 54" stroke="currentColor" strokeOpacity="0.22" />
        <g className="gw-lost-ship">
          <ellipse cx="0" cy="0" rx="9" ry="3.4" fill="var(--acc)" />
          <path d="M-4 -2.4a4 4 0 0 1 8 0" fill="var(--acc)" />
        </g>
      </svg>
      <h1>This page isn’t here</h1>
      <p className="gw-intro">
        The signal for this address is lost: it may be old or mistyped. These should get you where
        you were going.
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
