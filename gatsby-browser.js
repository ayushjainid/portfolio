/**
 * Implement Gatsby's Browser APIs in this file.
 *
 * See: https://www.gatsbyjs.org/docs/browser-apis/
 */

// Code blocks scroll sideways on small screens; make them keyboard-focusable
// so they can be scrolled without a mouse.
export const onRouteUpdate = () => {
  document.querySelectorAll('.gatsby-highlight pre').forEach(pre => {
    pre.setAttribute('tabindex', '0');
  });
};
