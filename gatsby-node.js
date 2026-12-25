/**
 * Implement Gatsby's Node APIs in this file.
 *
 * See: https://www.gatsbyjs.org/docs/node-apis/
 */

const path = require('path');
const _ = require('lodash');
const { designs, activeDesignId } = require('./src/designs/registry');

exports.createPages = async ({ actions, graphql, reporter }) => {
  const { createPage } = actions;
  const postTemplate = path.resolve(`src/templates/post.js`);
  const tagTemplate = path.resolve('src/templates/tag.js');

  const result = await graphql(`
    {
      postsRemark: allMarkdownRemark(
        filter: {
          fileAbsolutePath: { regex: "/content/posts/" }
          frontmatter: { draft: { ne: true } }
        }
        sort: { frontmatter: { date: DESC } }
        limit: 1000
      ) {
        edges {
          node {
            frontmatter {
              slug
              title
            }
          }
        }
      }
      tagsGroup: allMarkdownRemark(limit: 2000, filter: { frontmatter: { draft: { ne: true } } }) {
        group(field: { frontmatter: { tags: SELECT } }) {
          fieldValue
        }
      }
    }
  `);

  // Handle errors
  if (result.errors) {
    reporter.panicOnBuild(`Error while running GraphQL query.`);
    return;
  }

  // Create post detail pages
  const posts = result.data.postsRemark.edges;

  posts.forEach(({ node }, i) => {
    createPage({
      path: node.frontmatter.slug,
      component: postTemplate,
      // Posts are sorted newest first; the newest one follows the oldest.
      context: {
        slug: node.frontmatter.slug,
        next: posts.length > 1 ? posts[(i + 1) % posts.length].node.frontmatter : null,
      },
    });
  });

  // The home page renders only the live design (GATSBY_SITE_DESIGN, or the default),
  // so its bundle doesn't carry the archived ones.
  createPage({
    path: '/',
    component: path.resolve(`src/designs/${activeDesignId()}/Home.js`),
  });

  // A preview page for every portfolio design, so any past design stays one link away.
  const designTemplate = path.resolve('src/templates/design.js');
  designs.forEach(({ id }) => {
    createPage({
      path: `/designs/${id}/`,
      component: designTemplate,
      context: { design: id },
    });
  });

  // Extract tag data from query
  const tags = result.data.tagsGroup.group;
  // Make tag pages
  tags.forEach(tag => {
    createPage({
      path: `/pensieve/tags/${_.kebabCase(tag.fieldValue)}/`,
      component: tagTemplate,
      context: {
        tag: tag.fieldValue,
      },
    });
  });
};

// https://www.gatsbyjs.org/docs/node-apis/#onCreateWebpackConfig
exports.onCreateWebpackConfig = ({ stage, loaders, actions }) => {
  // Webpack's persistent cache was serving stale CSS after style-only edits to a
  // design, so builds skip it. The site is small enough that this costs little.
  actions.setWebpackConfig({ cache: false });

  // https://www.gatsbyjs.org/docs/debugging-html-builds/#fixing-third-party-modules
  if (stage === 'build-html' || stage === 'develop-html') {
    actions.setWebpackConfig({
      module: {
        rules: [
          {
            test: /scrollreveal/,
            use: loaders.null(),
          },
          {
            test: /animejs/,
            use: loaders.null(),
          },
          {
            test: /miniraf/,
            use: loaders.null(),
          },
        ],
      },
    });
  }

  actions.setWebpackConfig({
    resolve: {
      alias: {
        '@components': path.resolve(__dirname, 'src/components'),
        '@config': path.resolve(__dirname, 'src/config'),
        '@fonts': path.resolve(__dirname, 'src/fonts'),
        '@hooks': path.resolve(__dirname, 'src/hooks'),
        // The design named by GATSBY_SITE_DESIGN: its posts, tags, archive and 404 pages.
        '@live-design': path.resolve(__dirname, 'src/designs', activeDesignId()),
        '@images': path.resolve(__dirname, 'src/images'),
        '@pages': path.resolve(__dirname, 'src/pages'),
        '@styles': path.resolve(__dirname, 'src/styles'),
        '@utils': path.resolve(__dirname, 'src/utils'),
      },
    },
  });
};

// Temporary: clears a test page that the build cache kept. Removed in the next commit.
exports.onPostBuild = () => require('fs').rmSync('public/qa', { recursive: true, force: true });
