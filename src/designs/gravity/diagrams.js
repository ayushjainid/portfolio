import React from 'react';
import PropTypes from 'prop-types';

// Small drawings for the featured projects. Each shows only what the site's own text
// says about the project.

const Arrow = ({ x1, x2, y }) => (
  <path className="gw-dg-line" d={`M${x1} ${y}H${x2}m-5 -4l5 4l-5 4`} />
);

Arrow.propTypes = {
  x1: PropTypes.number.isRequired,
  x2: PropTypes.number.isRequired,
  y: PropTypes.number.isRequired,
};

/** ICG: code computes facts with IDs, the model cites them, every number traces back. */
const Icg = () => (
  <svg
    className="gw-dg"
    viewBox="0 0 320 168"
    role="img"
    aria-label="Diagram: data becomes facts that each have an ID, the deck cites those IDs, and every number traces back to its fact.">
    <text x="38" y="20" textAnchor="middle">
      Data
    </text>
    <path
      className="gw-dg-line"
      d="M14 48v52c0 5 10.7 9 24 9s24-4 24-9V48M14 66c0 5 10.7 9 24 9s24-4 24-9M14 84c0 5 10.7 9 24 9s24-4 24-9"
    />
    <ellipse className="gw-dg-line" cx="38" cy="48" rx="24" ry="9" />
    <Arrow x1="72" x2="94" y="47" />

    <text x="146" y="20" textAnchor="middle">
      Facts with IDs
    </text>
    {[0, 1, 2].map(i => (
      <g key={i} className={i === 1 ? 'is-hot' : undefined}>
        <rect className="gw-dg-box" x="102" y={36 + i * 27} width="88" height="22" rx="6" />
        <text className="gw-dg-id" x="110" y={51 + i * 27}>
          ID {i + 1}
        </text>
        <path className="gw-dg-bar" d={`M140 ${47 + i * 27}h${[38, 30, 34][i]}`} />
      </g>
    ))}
    <Arrow x1="198" x2="218" y="75" />

    <text x="267" y="20" textAnchor="middle">
      Deck cites them
    </text>
    <rect className="gw-dg-box" x="228" y="36" width="78" height="76" rx="8" />
    <path className="gw-dg-col" d="M242 78V64M254 78V54M266 78V60M278 78V48M290 78V56" />
    <path className="gw-dg-bar" d="M240 90h22M240 101h40" />
    <g className="is-hot">
      <rect className="gw-dg-box" x="268" y="84" width="28" height="12" rx="4" />
      <text className="gw-dg-id is-small" x="282" y="93.5" textAnchor="middle">
        ID 2
      </text>
    </g>

    <path className="gw-dg-trace" d="M282 112v16q0 8 -8 8H92q-8 0 -8 -8V82q0 -8 8 -8h3" />
    <path className="gw-dg-trace is-head" d="M90 70l5 4l-5 4" />
    <text className="gw-dg-note" x="183" y="156" textAnchor="middle">
      Every number traces back
    </text>
  </svg>
);

/** Lares: a local LLM with 7 tool servers around it, and a passkey before any action. */
const Lares = () => {
  const servers = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
    return [96 + Math.cos(a) * 74, 72 + Math.sin(a) * 50].map(n => n.toFixed(1));
  });
  return (
    <svg
      className="gw-dg"
      viewBox="0 0 320 168"
      role="img"
      aria-label="Diagram: a local LLM with 7 MCP tool servers around it. Its actions pass a passkey check first.">
      <ellipse className="gw-dg-orbit" cx="96" cy="72" rx="74" ry="50" />
      {servers.map(([x, y]) => (
        <circle key={x + y} className="gw-dg-dot" cx={x} cy={y} r="5.5" />
      ))}
      <circle className="gw-dg-box" cx="96" cy="72" r="30" />
      <text x="96" y="69" textAnchor="middle">
        Local
      </text>
      <text x="96" y="84" textAnchor="middle">
        LLM
      </text>
      <text className="gw-dg-note" x="96" y="156" textAnchor="middle">
        7 MCP tool servers
      </text>
      <Arrow x1="180" x2="200" y="72" />
      <g className="is-hot">
        <circle className="gw-dg-box" cx="224" cy="72" r="18" />
        <path className="gw-dg-key" d="M224 72h11m-3 0v4m-4 -4v3" />
        <circle className="gw-dg-key" cx="219.5" cy="72" r="4.5" />
      </g>
      <text className="gw-dg-note" x="224" y="108" textAnchor="middle">
        Passkey
      </text>
      <Arrow x1="248" x2="262" y="72" />
      <rect className="gw-dg-box" x="268" y="57" width="50" height="30" rx="8" />
      <text x="293" y="76" textAnchor="middle">
        Action
      </text>
    </svg>
  );
};

export const DIAGRAMS = { icg: Icg, lares: Lares };
