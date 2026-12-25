import { graphql } from 'gatsby';
import Tags from '@live-design/pages/Tags';

// All tags. The live design supplies the look (see src/designs/registry.js).
export default Tags;

export const pageQuery = graphql`
  query {
    allMarkdownRemark(limit: 2000, filter: { frontmatter: { draft: { ne: true } } }) {
      group(field: { frontmatter: { tags: SELECT } }) {
        fieldValue
        totalCount
      }
    }
  }
`;
