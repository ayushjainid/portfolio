import React from 'react';

const IconLoader = () => (
  <svg id="logo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <title>Loader Logo</title>
    <g>
      <g id="B" transform="translate(11.000000, 5.000000)"></g>
      <path
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M 50, 5
                  L 11, 27.5
                  L 11, 72.5
                  L 50, 95
                  L 89, 72.5
                  L 89, 27.5 z"
      />
    </g>
    {/* Same "A" as the logo, centred on the hexagon (50, 50) and scaled up 10% */}
    <path
      fill="currentColor"
      fillRule="evenodd"
      transform="translate(50 50) scale(1.1) translate(-42 -48)"
      d="M39.5 30 H44.5 L58 66 H52.6 L49.2 57 H34.8 L31.4 66 H26 Z M42 37.7 L47.5 52.5 H36.5 Z"
    />
  </svg>
  // <img src="src/images/logo.png" alt="Logo" width="42" height="42"></img>
);

export default IconLoader;
