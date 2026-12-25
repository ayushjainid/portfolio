import { useEffect } from 'react';

// Marks the page while any text is selected. Hover tints step aside then, because a link
// under the pointer stacked its own tint on the selection's and drew a darker patch.
const useSelecting = rootRef => {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return undefined;
    }
    const mark = () => {
      const sel = window.getSelection();
      const on = Boolean(sel && !sel.isCollapsed);
      if (on !== root.hasAttribute('data-selecting')) {
        root.toggleAttribute('data-selecting', on);
      }
    };
    document.addEventListener('selectionchange', mark);
    return () => document.removeEventListener('selectionchange', mark);
  }, [rootRef]);
};

export default useSelecting;
