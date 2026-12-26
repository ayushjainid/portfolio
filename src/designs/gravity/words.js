import React from 'react';

/* Small fixes for where a line may break on a narrow screen. */

// "Python · MCP": the dot stays with the word before it, so no line starts with a dot.
export const keepDots = text => text.replace(/ · /g, '\u00a0· ');

// "self-serve" in a title moves to the next line whole instead of splitting at its hyphen.
export const keepHyphens = text =>
  text.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 ? (
      <span className="gw-keep" key={part}>
        {part}
      </span>
    ) : (
      part
    ),
  );
