import React, { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';

const KEY = 'gw-theme';

// Runs in the page head before anything paints, so a visitor who chose day mode never
// sees a flash of the night theme on the next page or visit.
export const THEME_BOOT = `try{var t=localStorage.getItem('${KEY}');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t}}catch(e){}`;

/** The current theme ('dark' or 'light') and a function that switches it. */
export const useTheme = () => {
  const [theme, setTheme] = useState('dark');
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  }, []);
  const toggle = useCallback(() => {
    setTheme(prev => {
      const next = prev === 'light' ? 'dark' : 'light';
      const html = document.documentElement;
      // Ease the colors across, unless the visitor asked for less motion.
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        html.classList.add('gw-theming');
        setTimeout(() => html.classList.remove('gw-theming'), 320);
      }
      html.dataset.theme = next;
      try {
        localStorage.setItem(KEY, next);
      } catch (err) {
        // Private browsing can refuse storage; the switch still works for this visit.
      }
      return next;
    });
  }, []);
  return [theme, toggle];
};

/** Switches between night and day. Its label says what pressing it will do. */
export const ThemeToggle = ({ theme, onToggle }) => {
  const toDay = theme !== 'light';
  return (
    <button
      type="button"
      className="gw-theme"
      onClick={onToggle}
      aria-label={toDay ? 'Switch to day mode' : 'Switch to night mode'}
      title={toDay ? 'Day mode' : 'Night mode'}>
      {toDay ? (
        <svg
          key="sun"
          className="gw-theme-icon"
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
        </svg>
      ) : (
        <svg
          key="moon"
          className="gw-theme-icon"
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round">
          <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2z" />
        </svg>
      )}
    </button>
  );
};

ThemeToggle.propTypes = {
  theme: PropTypes.oneOf(['dark', 'light']).isRequired,
  onToggle: PropTypes.func.isRequired,
};
