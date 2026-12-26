import React from 'react';
import PropTypes from 'prop-types';
import { Link, navigate } from 'gatsby';
import { Helmet } from 'react-helmet';
import Shell from '../Shell';
import { ArrowRight } from '../icons';
import { keepHyphens } from '../words';
import { formatDate, TagLinks, withSlash } from './parts';

// Links between posts are plain HTML from Markdown. Open them without a reload, and
// leave new-tab clicks to the browser.
const onProseClick = e => {
  const a = e.target.closest('a');
  if (!a || e.defaultPrevented || e.button !== 0) {
    return;
  }
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
    return;
  }
  const href = a.getAttribute('href') || '';
  if (/^\/(?!\/)/.test(href) && !/\.\w+$/.test(href)) {
    e.preventDefault();
    navigate(withSlash(href));
  }
};

const Post = ({ data, pageContext }) => {
  const { frontmatter, html } = data.markdownRemark;
  const { title, description, date, tags, slug } = frontmatter;
  const url = `${data.site.siteMetadata.siteUrl}${withSlash(slug)}`;
  const { next } = pageContext;

  return (
    <Shell title={title}>
      <Helmet>
        {description && <meta name="description" content={description} />}
        <meta property="og:title" content={title} />
        {description && <meta property="og:description" content={description} />}
        <meta property="og:type" content="article" />
        <meta property="og:url" content={url} />
        <meta property="article:published_time" content={date} />
        <meta name="twitter:title" content={title} />
        {description && <meta name="twitter:description" content={description} />}
        <link rel="canonical" href={url} />
      </Helmet>
      <article>
        <header className="gw-page-head">
          <h1>{keepHyphens(title)}</h1>
          <p className="gw-muted">
            <time dateTime={date.slice(0, 10)}>{formatDate(date)}</time>
          </p>
          <TagLinks tags={tags} />
        </header>
        {/* The links inside handle the keyboard. This only saves them a reload. */}
        {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */}
        <div
          className="gw-prose"
          onClick={onProseClick}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </article>
      <nav className="gw-onward" aria-label="More">
        {next && (
          <Link className="gw-row" to={withSlash(next.slug)}>
            <span className="gw-row-text">
              <span>Next post</span>
              <b>{keepHyphens(next.title)}</b>
            </span>
            <ArrowRight className="gw-arrow" />
          </Link>
        )}
        <Link className="gw-btn gw-ghost" to="/">
          Back to portfolio
        </Link>
      </nav>
    </Shell>
  );
};

Post.propTypes = {
  data: PropTypes.object.isRequired,
  pageContext: PropTypes.shape({
    next: PropTypes.shape({ slug: PropTypes.string, title: PropTypes.string }),
  }).isRequired,
};

export default Post;
