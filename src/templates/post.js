import { graphql } from 'gatsby';
import Post from '@live-design/pages/Post';

// One post. The live design supplies the look (see src/designs/registry.js).
export default Post;

export const pageQuery = graphql`
  query ($slug: String!) {
    site {
      siteMetadata {
        siteUrl
      }
    }
    markdownRemark(frontmatter: { slug: { eq: $slug } }) {
      html
      frontmatter {
        title
        description
        date
        slug
        tags
      }
    }
  }
`;
