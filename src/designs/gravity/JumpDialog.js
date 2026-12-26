import React, { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { navigate } from 'gatsby';
import data from './data';
import { isExternal, isPage } from './links';

const EMAIL = data.email;
const RESUME = { label: 'Download resume', hint: 'PDF', href: '/resume.pdf', words: 'cv' };
const MAIL = {
  label: 'Send an email',
  hint: EMAIL,
  href: `mailto:${EMAIL}`,
  words: 'contact hire reach message',
};
// Words people type for a section that its name doesn't contain.
const SECTION_WORDS = {
  work: 'experience jobs career roles employment',
  education: 'university college degree school',
  writing: 'blog posts articles case study',
  contact: 'email linkedin github social hire',
  resume: 'cv pdf',
};

// Everything a visitor can search for. `start` items show before anything is typed;
// the rest appear once a search matches them.
const buildItems = sections => [
  ...sections.map(s => ({
    label: s.label,
    hint: 'Section',
    to: s.id,
    words: SECTION_WORDS[s.id] || '',
    start: true,
  })),
  { ...RESUME, start: true },
  { ...MAIL, start: true },
  ...data.writing.map(w => ({
    label: w.title,
    hint: 'Writing',
    href: w.link,
    words: w.blurb,
    start: true,
  })),
  ...data.work.map(j => ({
    label: `${j.role}, ${j.org}`,
    hint: j.when,
    to: `role-${j.id}`,
    words: [j.lead, ...j.points, j.tech, j.where].join(' '),
  })),
  ...data.projects.map(p => ({
    label: p.name,
    hint: `Project, ${p.year}`,
    to: `project-${p.id}`,
    words: [p.kind, p.line, p.result, p.tech].join(' '),
  })),
  ...data.skills.map(s => ({
    label: s.group,
    hint: 'Skills',
    to: `skill-${s.id}`,
    words: s.items,
  })),
  ...data.education.map(e => ({
    label: e.degree,
    hint: e.school,
    to: `edu-${e.logo}`,
    words: [e.where, e.when, e.note].join(' '),
  })),
  ...data.socials.map(s => ({ label: s.name, hint: s.handle, href: s.url, words: 'contact' })),
];

// Every typed word has to appear somewhere. Matches in the name come first.
export const search = (items, query) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) {
    return items.filter(i => i.start);
  }
  const has = text => words.every(w => text.toLowerCase().includes(w));
  const inName = items.filter(i => has(i.label));
  const elsewhere = items.filter(
    i => !inName.includes(i) && has(`${i.label} ${i.hint} ${i.words}`),
  );
  return [...inName, ...elsewhere];
};

const JumpDialog = ({ open, onClose, onJump, sections }) => {
  const ref = useRef(null);
  const listRef = useRef(null);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const items = useMemo(() => buildItems(sections), []);
  const found = search(items, query);
  const empty = found.length === 0;
  // A search with no match still offers two ways on, but selects neither by itself.
  const shown = empty ? [RESUME, MAIL] : found;

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) {
      return;
    }
    if (open && !dlg.open) {
      setQuery('');
      setIndex(0);
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  // On a phone the keyboard slides over the page without making it shorter, so the last
  // results sat behind it. The dialog fits the part that is still visible.
  useEffect(() => {
    const view = window.visualViewport;
    const dlg = ref.current;
    if (!open || !view || !dlg) {
      return undefined;
    }
    const fit = () => dlg.style.setProperty('--view', `${Math.round(view.height * view.scale)}px`);
    fit();
    view.addEventListener('resize', fit);
    return () => {
      view.removeEventListener('resize', fit);
      dlg.style.removeProperty('--view');
    };
  }, [open]);

  // Keep the selected row in view while the arrow keys move it.
  useEffect(() => {
    const row = open && listRef.current && listRef.current.children[index];
    if (row) {
      row.scrollIntoView({ block: 'nearest' });
    }
  }, [index, open, query]);

  const choose = item => {
    onClose();
    if (item.to) {
      // Let the dialog hand focus back first, so the jump can move it on.
      setTimeout(() => onJump(item.to), 0);
    } else if (isExternal(item.href)) {
      window.open(item.href, '_blank', 'noopener');
    } else if (isPage(item.href)) {
      navigate(item.href);
    } else {
      window.location.href = item.href;
    }
  };

  const onKeyDown = e => {
    if (e.nativeEvent.isComposing) {
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex(i => Math.min(shown.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex(i => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && shown[index]) {
      e.preventDefault();
      choose(shown[index]);
    }
  };

  const trimmed = query.trim();
  const status = empty
    ? `Nothing matches “${trimmed}”. Try the resume, or send an email.`
    : `${shown.length} ${shown.length === 1 ? 'result' : 'results'}`;

  return (
    // Tapping the dimmed area outside the box closes the dialog.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events
    <dialog
      ref={ref}
      className="gw-jump"
      aria-label="Jump to"
      onClose={onClose}
      onCancel={onClose}
      onClick={e => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}>
      <div className="gw-jump-box">
        <div className="gw-jump-top">
          <input
            className="gw-jump-input"
            type="search"
            role="combobox"
            aria-expanded={shown.length > 0}
            aria-controls="gw-jump-list"
            aria-autocomplete="list"
            aria-activedescendant={shown[index] ? `gw-jump-${index}` : undefined}
            aria-label="Search sections, employers, skills, projects and posts"
            placeholder="Try a skill, employer or project"
            value={query}
            onChange={e => {
              const { value } = e.target;
              setQuery(value);
              setIndex(search(items, value).length ? 0 : -1);
            }}
            onKeyDown={onKeyDown}
            autoComplete="off"
            maxLength={80}
          />
          <button type="button" className="gw-jump-close" onClick={onClose}>
            Close
          </button>
        </div>
        <p className={empty ? 'gw-jump-empty' : 'gw-sr'} role="status">
          {open ? status : ''}
        </p>
        <ul
          className="gw-jump-list"
          id="gw-jump-list"
          role="listbox"
          aria-label="Results"
          ref={listRef}>
          {shown.map((item, i) => (
            // The arrow keys and Enter are handled on the search field.
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
            <li
              key={`${item.label}-${item.hint}`}
              id={`gw-jump-${i}`}
              role="option"
              aria-selected={i === index}
              className="gw-jump-item"
              onMouseMove={() => setIndex(i)}
              onClick={() => choose(item)}>
              <span>{item.label}</span>
              <span className="gw-jump-hint">{item.hint}</span>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
};

JumpDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onJump: PropTypes.func.isRequired,
  sections: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.string, label: PropTypes.string }))
    .isRequired,
};

export default JumpDialog;
