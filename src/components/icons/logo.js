import React from 'react';

// The "A" is drawn as a shape rather than text so it sits in the exact centre
// of the hexagon whatever fonts the visitor's device has.
const IconLogo = () => (
  <svg id="logo" xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 84 96">
    <title>Logo</title>
    <g transform="translate(3.000000, 3.000000)">
      <polygon
        id="Shape"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="39 0 0 22.5 0 67.5 39 90 78 67.5 78 22.5"
      />
    </g>
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M39.5 30 H44.5 L58 66 H52.6 L49.2 57 H34.8 L31.4 66 H26 Z M42 37.7 L47.5 52.5 H36.5 Z"
    />
  </svg>
);

export default IconLogo;
