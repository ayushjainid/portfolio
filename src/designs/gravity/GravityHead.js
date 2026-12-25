import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { Helmet } from 'react-helmet';
// Imported directly: the '@components' index would pull in every Classic component.
import Head from '../../components/head';
import displayFont from './fonts/funnel-display-latin-wght-normal.woff2';
import textFont from './fonts/funnel-sans-latin-wght-normal.woff2';
import { THEME_BOOT } from './Theme';
import './gravity.css';

// Phones color the browser's own bars from the theme-color tag, which the manifest sets
// to night blue. This keeps the bars matched to the page when day mode is on.
const useBrowserBars = () => {
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      return undefined;
    }
    const html = document.documentElement;
    const original = meta.content;
    const match = () => {
      const bg = getComputedStyle(html).getPropertyValue('--bg').trim();
      meta.content = html.dataset.theme === 'light' && bg ? bg : original;
    };
    match();
    const watch = new MutationObserver(match);
    watch.observe(html, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      watch.disconnect();
      meta.content = original;
    };
  }, []);
};

// Page details, fonts, the page background and the saved day or night choice, shared
// by every Gravity well page.
const GravityHead = ({ title }) => {
  useBrowserBars();
  return (
    <>
      <Head title={title} />
      <Helmet htmlAttributes={{ class: 'gw-html' }} bodyAttributes={{ class: 'gw-body' }}>
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href={displayFont}
          crossOrigin="anonymous"
        />
        <link rel="preload" as="font" type="font/woff2" href={textFont} crossOrigin="anonymous" />
        <script>{THEME_BOOT}</script>
      </Helmet>
    </>
  );
};

GravityHead.propTypes = { title: PropTypes.string };
GravityHead.defaultProps = { title: null };

export default GravityHead;
