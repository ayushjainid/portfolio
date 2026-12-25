import { graphql } from 'gatsby';
import Tag from '@live-design/pages/Tag';

// Posts with one tag. The live design supplies the look (see src/designs/registry.js).
export default Tag;

export const pageQuery = graphql`
  query ($tag: String!) {
    allMarkdownRemark(
      limit: 2000
      sort: { frontmatter: { date: DESC } }
      filter: { frontmatter: { tags: { in: [$tag] } } }
    ) {
      totalCount
      edges {
        node {
          frontmatter {
            title
            description
            date
            slug
            tags
          }
        }
      }
    }
  }
`;
