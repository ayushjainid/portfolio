import React from 'react';
import PropTypes from 'prop-types';
import { Helmet } from 'react-helmet';
// Imported directly: the '@components' index would pull in every Classic component.
import Head from '../../components/head';
import displayFont from './fonts/funnel-display-latin-wght-normal.woff2';
import textFont from './fonts/funnel-sans-latin-wght-normal.woff2';
import { THEME_BOOT } from './Theme';
import './gravity.css';

// Page details, fonts, the page background and the saved day or night choice, shared
// by every Gravity well page.
const GravityHead = ({ title }) => (
  <>
    <Head title={title} />
    <Helmet htmlAttributes={{ class: 'gw-html' }} bodyAttributes={{ class: 'gw-body' }}>
      <link rel="preload" as="font" type="font/woff2" href={displayFont} crossOrigin="anonymous" />
      <link rel="preload" as="font" type="font/woff2" href={textFont} crossOrigin="anonymous" />
      <script>{THEME_BOOT}</script>
    </Helmet>
  </>
);

GravityHead.propTypes = { title: PropTypes.string };
GravityHead.defaultProps = { title: null };

export default GravityHead;
