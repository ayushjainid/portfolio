/**
 * Every portfolio design this site can show.
 *
 * - The home page (created in gatsby-node.js) renders the design named by the
 *   GATSBY_SITE_DESIGN environment variable at build time, or DEFAULT_DESIGN when it isn't set.
 * - Every design also gets its own preview page at /designs/<id>/, listed at /designs/.
 *
 * - The live design also supplies the other pages (posts, tags, archive, 404) from its
 *   pages/ folder, so switching designs switches the whole site.
 *
 * To add a design: build its Home.js and pages/ under src/designs/<id>/, register its
 * home component in src/designs/index.js, and add an entry here.
 */
const designs = [
  {
    id: 'gravity',
    name: 'Gravity well',
    year: 2026,
    description: 'Vertical space-time portfolio with a planet rail and a cursor-reactive grid.',
    preview: '/previews/gravity-portrait.webp',
  },
  {
    id: 'classic',
    name: 'Classic',
    year: 2023,
    description: 'The original navy and green site, kept as an archive.',
    preview: '/previews/classic.webp',
    // The source's README asks for this credit.
    credit: { text: 'Based on v4 by Brittany Chiang', link: 'https://brittanychiang.com' },
  },
];

const DEFAULT_DESIGN = 'gravity';

const isDesign = id => designs.some(d => d.id === id);

// GATSBY_-prefixed variables are inlined into the browser bundle at build time.
const activeDesignId = () => {
  const fromEnv = process.env.GATSBY_SITE_DESIGN;
  return fromEnv && isDesign(fromEnv) ? fromEnv : DEFAULT_DESIGN;
};

module.exports = { designs, DEFAULT_DESIGN, isDesign, activeDesignId };
