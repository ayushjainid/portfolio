import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { ThemeToggle } from './Theme';
import { Disc } from './icons';

/**
 * The planet rail: one planet per section, on the left. Wide screens name every
 * section. Narrow windows with a mouse name the current section for a moment when it
 * changes, and any planet that is hovered or focused. Phones and touch tablets show
 * only the planets, because a name there would cover the text (see gravity.css).
 */
export const Rail = ({ sections, active, onJump }) => {
  const [peek, setPeek] = useState(-1);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    setPeek(active);
    const t = setTimeout(() => setPeek(-1), 1400);
    return () => clearTimeout(t);
  }, [active]);

  // Jumping to a section sends a small ship along the tab, from where you are to
  // where you're going, before the page scrolls there.
  const [flight, setFlight] = useState(null);

  return (
    <nav className="gw-rail" aria-label="Sections">
      <span
        className="gw-ring"
        aria-hidden="true"
        style={{ transform: `translateY(${active * 44}px)` }}
      />
      {flight && (
        <span
          key={flight.n}
          className="gw-rail-ship"
          aria-hidden="true"
          style={{
            '--from': `${flight.from * 44}px`,
            '--to': `${flight.to * 44}px`,
            animationDuration: `${520 + Math.abs(flight.to - flight.from) * 70}ms`,
          }}
          onAnimationEnd={() => setFlight(null)}>
          <Disc />
        </span>
      )}
      {sections.map((s, k) => (
        <a
          key={s.id}
          className={`gw-pl${k === active ? ' is-on' : ''}${k === peek ? ' is-peek' : ''}`}
          href={`#${s.id}`}
          aria-label={s.label}
          aria-current={k === active ? 'true' : undefined}
          onClick={e => {
            e.preventDefault();
            if (k !== active && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
              setFlight({ from: active, to: k, n: Date.now() });
            }
            onJump(s.id);
          }}>
          <i aria-hidden="true" />
          <b>{s.label}</b>
        </a>
      ))}
    </nav>
  );
};

Rail.propTypes = {
  sections: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.string, label: PropTypes.string }))
    .isRequired,
  active: PropTypes.number.isRequired,
  onJump: PropTypes.func.isRequired,
};

/**
 * The day or night switch and the button that opens the jump dialog. Where they would
 * sit over the text (see gravity.css), they slide away while the visitor scrolls down and returns on the way up or on focus.
 */
export const JumpButton = ({ onOpen, shortcut, theme, onTheme }) => {
  const [away, setAway] = useState(false);
  useEffect(() => {
    // It only changes after 32px of scrolling one way, so small back-and-forth
    // movements from a trackpad don't make it bob in and out.
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 80) {
        setAway(false);
        last = y;
      } else if (Math.abs(y - last) > 32) {
        setAway(y > last);
        last = y;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className={`gw-tools${away ? ' is-away' : ''}`}>
      <ThemeToggle theme={theme} onToggle={onTheme} />
      <button
        type="button"
        className="gw-jump-open"
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={onOpen}>
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <span>Jump to</span>
        <kbd aria-hidden="true">{shortcut}</kbd>
      </button>
    </div>
  );
};

JumpButton.propTypes = {
  onOpen: PropTypes.func.isRequired,
  shortcut: PropTypes.string.isRequired,
  theme: PropTypes.oneOf(['dark', 'light']).isRequired,
  onTheme: PropTypes.func.isRequired,
};

/** Copies the email address, for visitors with no mail app set up. */
export const CopyAddress = ({ address }) => {
  const [note, setNote] = useState('');
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(address);
      setNote('Copied');
      timer.current = setTimeout(() => setNote(''), 2500);
    } catch (err) {
      // The browser refused, so leave the address on screen to select by hand.
      setNote(`Couldn’t copy. The address is ${address}`);
    }
  };
  return (
    <>
      <button type="button" className="gw-btn gw-ghost" onClick={copy}>
        Copy address
      </button>
      <span className="gw-copied" role="status">
        {note === 'Copied' ? (
          <span className="gw-copied-ok" key={Date.now()}>
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            Copied. Talk soon.
          </span>
        ) : (
          note
        )}
      </span>
    </>
  );
};

CopyAddress.propTypes = { address: PropTypes.string.isRequired };
