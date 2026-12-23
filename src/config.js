module.exports = {
  email: 'ayushjainid@gmail.com',

  socialMedia: [
    {
      name: 'Linkedin',
      url: 'https://www.linkedin.com/in/ayushjainid',
    },
    {
      name: 'GitHub',
      url: 'https://github.com/ayushjainid',
    },
    {
      name: 'Twitter',
      url: 'https://twitter.com/ayushjainid',
    },
    {
      name: 'Instagram',
      url: 'https://www.instagram.com/wittyayush',
    },
  ],

  navLinks: [
    {
      name: 'About',
      url: '/#about',
    },
    {
      name: 'Experience',
      url: '/#jobs',
    },
    {
      name: 'Projects',
      url: '/#projects',
    },
    {
      name: 'Contact',
      url: '/#contact',
    },
    {
      name: 'Writing',
      url: '/pensieve',
    },
  ],

  navHeight: 100,

  colors: {
    green: '#64ffda',
    navy: '#0a192f',
    darkNavy: '#020c1b',
  },

  srConfig: (delay = 200) => ({
    origin: 'bottom',
    distance: '20px',
    duration: 500,
    delay,
    rotate: { x: 0, y: 0, z: 0 },
    opacity: 0,
    scale: 1,
    easing: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
    // Phones show every section as it is, so jumping from the menu never lands on empty space.
    mobile: false,
    reset: false,
    useDelay: 'always',
    // Start the fade once a tenth of a section is on screen, so tall sections don't sit empty.
    viewFactor: 0.1,
    viewOffset: { top: 0, right: 0, bottom: 0, left: 0 },
  }),
};
