import { graphql } from 'gatsby';
import Archive from '@live-design/pages/Archive';

// Every project, as a table. The live design supplies the look (see src/designs/registry.js).
export default Archive;

export const pageQuery = graphql`
  {
    allMarkdownRemark(
      filter: { fileAbsolutePath: { regex: "/content/projects/" } }
      sort: { frontmatter: { date: DESC } }
    ) {
      edges {
        node {
          frontmatter {
            date
            title
            tech
            github
            external
            ios
            android
            company
          }
          html
        }
      }
    }
  }
`;
