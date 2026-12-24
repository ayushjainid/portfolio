import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

// Glyphs from an unknown script. The line arrives as an incoming signal and is
// translated into English one letter at a time.
const GLYPHS = '⟟⏁⍜⌇⟒⋏⎍⌰⟊⏃⌿⍀⎅⟓⊑⋔⌖';

/**
 * Renders `text`, decoding it from alien glyphs once on first load.
 * The real text is always in the DOM for screen readers and search engines,
 * and nothing moves for visitors who prefer reduced motion.
 */
const SignalText = ({ text, delay, step }) => {
  const [resolved, setResolved] = useState(text.length);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    setResolved(0);
    let raf = 0;
    let start = 0;
    let last = 0;
    const loop = t => {
      if (!start) {
        start = t;
      }
      const n = Math.max(0, Math.floor((t - start - delay) / step));
      if (t - last > 45) {
        last = t;
        setTick(x => x + 1);
      }
      setResolved(Math.min(n, text.length));
      if (n < text.length) {
        raf = requestAnimationFrame(loop);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [text, delay, step]);

  if (resolved >= text.length) {
    return text;
  }
  return (
    <>
      <span className="gw-sr">{text}</span>
      <span aria-hidden="true">
        {text.split('').map((ch, i) =>
          i < resolved || ch === ' ' ? (
            // eslint-disable-next-line react/no-array-index-key
            <span key={i}>{ch}</span>
          ) : (
            <span
              // eslint-disable-next-line react/no-array-index-key
              key={i}
              className="gw-glyph"
              data-g={GLYPHS[(i * 7 + tick) % GLYPHS.length]}>
              {ch}
            </span>
          ),
        )}
      </span>
    </>
  );
};

SignalText.propTypes = {
  text: PropTypes.string.isRequired,
  delay: PropTypes.number,
  step: PropTypes.number,
};

SignalText.defaultProps = {
  delay: 650,
  step: 24,
};

export default SignalText;
