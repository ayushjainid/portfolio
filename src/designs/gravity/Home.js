import React, { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Helmet } from 'react-helmet';
import { StaticImage } from 'gatsby-plugin-image';
import { Head } from '@components';
import data from './data';
import useGravityField from './useGravityField';
import { SocialIcon, ArrowUpRight, ArrowRight, Download, Disc } from './icons';
import './gravity.css';

const COLORS = { line: 'rgba(232,235,244,0.085)' };
const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'writing', label: 'Writing' },
  { id: 'resume', label: 'Resume' },
  { id: 'contact', label: 'Contact' },
];
// Wide logos get a wider tile so the wordmark stays readable.
const LOGOS = {
  walmart: { src: '/logos/walmart.png', wide: true, bleed: true },
  amadeus: { src: '/logos/amadeus.svg', wide: true },
  nyu: { src: '/logos/nyu.svg', wide: true },
  rvce: { src: '/logos/rvce.svg', wide: false },
};
const MONTHS = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

// "Oct 2025 – now" -> { years: '2025–now', dur: '1 yr 3 mos', current: true }.
// `now` is null until the page has loaded in the browser, so the server-rendered
// HTML and the first browser render match; the running duration appears after.
const describeSpan = (when, now) => {
  const ms = (when.match(/Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec/g) || []).map(
    m => MONTHS[m],
  );
  const ys = (when.match(/(19|20)\d\d/g) || []).map(Number);
  const current = /now|present/i.test(when);
  const sy = ys[0];
  if (current) {
    if (!now) {
      return { years: `${sy}–now`, dur: '', current };
    }
  }
  const sm = ms[0] || 0;
  const ey = current ? now.getFullYear() : ys[ys.length - 1];
  const em = current ? now.getMonth() : ms[ms.length - 1];
  const n = (ey - sy) * 12 + (em - sm) + 1;
  const yr = Math.floor(n / 12);
  const mo = n % 12;
  const dur = [
    yr ? `${yr} ${yr > 1 ? 'yrs' : 'yr'}` : '',
    mo ? `${mo} ${mo > 1 ? 'mos' : 'mo'}` : '',
  ]
    .filter(Boolean)
    .join(' ');
  let years = sy === ey ? String(sy) : `${sy}–${ey}`;
  if (current) {
    years = `${sy}–now`;
  }
  return { years, dur, current };
};

const isExternal = href => /^https?:/.test(href);
const ext = href => (isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {});

const Logo = ({ id }) => {
  const logo = LOGOS[id];
  return (
    <span className={`gw-logo${logo.wide ? ' is-wide' : ''}${logo.bleed ? ' is-bleed' : ''}`}>
      <img src={logo.src} alt="" width={logo.wide ? 72 : 36} height="36" loading="lazy" />
    </span>
  );
};

Logo.propTypes = {
  id: PropTypes.oneOf(Object.keys(LOGOS)).isRequired,
};

const scrollToId = id => {
  const el = document.getElementById(id);
  if (!el) {
    return;
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  const heading = el.querySelector('h1, h2');
  if (heading) {
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
  if (window.history && window.history.replaceState) {
    window.history.replaceState(null, '', `#${id}`);
  }
};

const JumpDialog = ({ open, onClose }) => {
  const ref = useRef(null);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const items = useMemo(
    () => [
      ...SECTIONS.map(s => ({ label: s.label, hint: 'Section', action: () => scrollToId(s.id) })),
      ...data.projects
        .filter(p => p.link)
        .map(p => ({ label: p.name, hint: p.linkText, href: p.link })),
      ...data.writing.map(w => ({ label: w.title, hint: 'Writing', href: w.link })),
      { label: 'Download resume', hint: 'PDF', href: '/resume.pdf' },
      { label: 'Send an email', hint: 'Email', href: 'mailto:ayushjainid@gmail.com' },
    ],
    [],
  );
  const q = query.trim().toLowerCase();
  const shown = q ? items.filter(i => `${i.label} ${i.hint}`.toLowerCase().includes(q)) : items;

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

  const choose = item => {
    onClose();
    if (item.action) {
      setTimeout(item.action, 0);
    } else if (isExternal(item.href)) {
      window.open(item.href, '_blank', 'noopener');
    } else {
      window.location.href = item.href;
    }
  };

  const onKeyDown = e => {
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
            aria-expanded="true"
            aria-controls="gw-jump-list"
            aria-activedescendant={shown[index] ? `gw-jump-${index}` : undefined}
            aria-label="Jump to a section, project or post"
            placeholder="Jump to a section, project or post"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={onKeyDown}
            autoComplete="off"
          />
          <button type="button" className="gw-jump-close" onClick={onClose}>
            Close
          </button>
        </div>
        <ul className="gw-jump-list" id="gw-jump-list" role="listbox" aria-label="Results">
          {shown.map((item, i) => (
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
            <li
              key={`${item.label}-${item.hint}`}
              id={`gw-jump-${i}`}
              role="option"
              aria-selected={i === index}
              className="gw-jump-item"
              onMouseEnter={() => setIndex(i)}
              onClick={() => choose(item)}>
              <span>{item.label}</span>
              <span className="gw-jump-hint">{item.hint}</span>
            </li>
          ))}
          {shown.length === 0 && <li className="gw-jump-empty">Nothing matches “{query}”.</li>}
        </ul>
      </div>
    </dialog>
  );
};

JumpDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

// Groups consecutive roles at the same company, so a promotion reads as one story.
const groupByCompany = jobs =>
  jobs.reduce((groups, job) => {
    const last = groups[groups.length - 1];
    if (last && last.org === job.org) {
      last.roles.push(job);
    } else {
      groups.push({ org: job.org, logo: job.logo, where: job.where, roles: [job] });
    }
    return groups;
  }, []);

const TAGLINE = 'I build LLM apps that hold up in production.';

const GravityHome = () => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const astroRef = useRef(null);
  const [active, setActive] = useState(0);
  const [jumpOpen, setJumpOpen] = useState(false);
  const [now, setNow] = useState(null);
  const [shortcut, setShortcut] = useState('⌘K');

  useGravityField({ rootRef, canvasRef, astroRef, colors: COLORS });

  // The landing section's scan loop runs only while the section is on screen.
  useEffect(() => {
    const hero = document.getElementById('about');
    if (!hero || !('IntersectionObserver' in window)) {
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => {
      hero.classList.toggle('is-live', entry.isIntersecting);
    });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    setNow(new Date());
    const platform =
      (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    if (!/mac|iphone|ipad/i.test(platform)) {
      setShortcut('Ctrl K');
    }
  }, []);

  // Light up the planet for the section in the middle of the screen.
  useEffect(() => {
    if (!window.IntersectionObserver) {
      return undefined;
    }
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActive(SECTIONS.findIndex(s => s.id === entry.target.id));
          }
        });
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    SECTIONS.forEach(s => {
      const el = document.getElementById(s.id);
      if (el) {
        io.observe(el);
      }
    });
    return () => io.disconnect();
  }, []);

  // Cmd+K or Ctrl+K opens the jump dialog.
  useEffect(() => {
    const onKey = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setJumpOpen(o => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const companies = groupByCompany(
    data.work.map(job => ({ ...job, ...describeSpan(job.when, now) })),
  );
  const featured = data.projects.slice(0, 2);
  const rest = data.projects.slice(2);

  return (
    <div className="gw" ref={rootRef}>
      <Head />
      <Helmet bodyAttributes={{ class: 'gw-body' }}>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400;500;600;700&family=Funnel+Sans:wght@400;500;600&display=swap"
        />
        <meta name="theme-color" content="#0B1020" />
      </Helmet>

      <a className="gw-skip" href="#main">
        Skip to content
      </a>
      <canvas ref={canvasRef} className="gw-canvas" aria-hidden="true" />

      <nav className="gw-rail" aria-label="Sections">
        <span
          className="gw-ring"
          aria-hidden="true"
          style={{ transform: `translateY(${active * 44}px)` }}
        />
        {SECTIONS.map((s, k) => (
          <a
            key={s.id}
            className={`gw-pl${k === active ? ' is-on' : ''}`}
            href={`#${s.id}`}
            aria-label={s.label}
            aria-current={k === active ? 'true' : undefined}
            onClick={e => {
              e.preventDefault();
              scrollToId(s.id);
            }}>
            <i aria-hidden="true" />
            <b>{s.label}</b>
          </a>
        ))}
      </nav>

      <button
        type="button"
        className="gw-jump-open"
        aria-label="Jump to"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={() => setJumpOpen(true)}>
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
        <span aria-hidden="true">Jump to</span>
        <kbd aria-hidden="true">{shortcut}</kbd>
      </button>
      <JumpDialog open={jumpOpen} onClose={() => setJumpOpen(false)} />

      <main id="main" className="gw-main">
        <section id="about" className="gw-sec gw-hero" aria-label="About">
          <div className="gw-hero-row">
            <div className="gw-hero-text">
              <h1 className="gw-name" aria-label="Ayush Jain">
                {['Ayush', 'Jain'].map((word, w) => (
                  <span key={word} className="gw-name-word" aria-hidden="true">
                    {word.split('').map((ch, i) => (
                      // eslint-disable-next-line react/no-array-index-key
                      <span
                        key={i}
                        className="gw-ch"
                        style={{ animationDelay: `${60 + (w * 6 + i) * 32}ms` }}>
                        {ch}
                      </span>
                    ))}
                  </span>
                ))}
              </h1>
              <div className="gw-fade">
                <p className="gw-tagline">
                  <span className="gw-sr">{TAGLINE}</span>
                  {TAGLINE.split(' ').map((word, i) => (
                    <React.Fragment key={word}>
                      <span className="gw-w" aria-hidden="true" style={{ '--i': i }}>
                        {word}
                      </span>{' '}
                    </React.Fragment>
                  ))}
                </p>
                <p className="gw-bio">
                  Senior Software Engineer at Walmart Global Tech in San Jose. I lead engineering on
                  ICG, a GenAI insights product that grew from 0 to 500+ users in under a year.
                  Before that, C++ airline systems at Amadeus Labs.
                </p>
                <p className="gw-open">
                  Open to Applied AI, Forward Deployed and Backend engineering roles.
                </p>
                <div className="gw-ctas">
                  <a className="gw-btn gw-solid" href="/resume.pdf">
                    Download resume <Download />
                  </a>
                  <a className="gw-btn gw-ghost" href="mailto:ayushjainid@gmail.com">
                    Email me <ArrowRight />
                  </a>
                </div>
              </div>
            </div>
            <div className="gw-photo gw-fade">
              <div className="gw-photo-img">
                <StaticImage
                  src="../../images/me.jpg"
                  alt="Ayush Jain smiling by a river"
                  width={300}
                  aspectRatio={4 / 5}
                  transformOptions={{ cropFocus: 'north' }}
                  placeholder="blurred"
                  loading="eager"
                />
                <span className="gw-scan" aria-hidden="true" />
              </div>
              <span className="gw-hud" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            </div>
          </div>
        </section>

        <section id="work" className="gw-sec" aria-labelledby="gw-h-work">
          <h2 id="gw-h-work" className="gw-h2 gw-rv">
            Work
          </h2>
          <p className="gw-intro">
            Five roles over 6+ years, from airline systems in C++ to GenAI products at Walmart.
          </p>
          <ol className="gw-tl">
            {companies.map(c => (
              <li key={c.org + c.roles[0].when} className="gw-co">
                <div className="gw-co-head gw-rv">
                  <Logo id={c.logo} />
                  <div>
                    <h3 className="gw-co-name">{c.org}</h3>
                    <p className="gw-muted">{c.where}</p>
                  </div>
                </div>
                <ol className="gw-roles">
                  {c.roles.map(job => (
                    <li key={job.when} className="gw-ti gw-rv">
                      <span className={`gw-yr${job.current ? ' is-current' : ''}`}>
                        {job.years}
                      </span>
                      <span aria-hidden="true">
                        <i className={`gw-dot${job.current ? ' is-current' : ''}`} />
                      </span>
                      <div className="gw-job">
                        <h4 className="gw-role">{job.role}</h4>
                        <p className="gw-when">
                          {job.when}
                          {job.dur ? ` · ${job.dur}` : ''}
                        </p>
                        <ul className="gw-points">
                          {job.points.map(p => (
                            <li key={p}>{p}</li>
                          ))}
                        </ul>
                        <p className="gw-tech">{job.tech}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </section>

        <section id="projects" className="gw-sec" aria-labelledby="gw-h-proj">
          <h2 id="gw-h-proj" className="gw-h2b gw-rv">
            Projects
          </h2>
          <div className="gw-feat">
            {featured.map(p => {
              const body = (
                <>
                  <h3>{p.name}</h3>
                  <p className="gw-muted gw-card-kind">
                    {p.kind} · {p.year}
                  </p>
                  <p className="gw-card-line">{p.line}</p>
                  <p className="gw-tech">{p.tech}</p>
                  {p.link && (
                    <span className="gw-card-cta">
                      {p.linkText} <ArrowUpRight className="gw-arrow" />
                    </span>
                  )}
                </>
              );
              return p.link ? (
                <a
                  key={p.name}
                  className="gw-card gw-card-link gw-rv"
                  href={p.link}
                  {...ext(p.link)}>
                  {body}
                </a>
              ) : (
                <article key={p.name} className="gw-card gw-rv">
                  {body}
                </article>
              );
            })}
          </div>
          <div className="gw-list">
            {rest.map(p => (
              <div key={p.name} className="gw-list-row gw-rv">
                <h3>
                  {p.name} <span>{p.year}</span>
                </h3>
                <div>
                  <p>{p.line}</p>
                  {p.link && (
                    <a className="gw-link" href={p.link} {...ext(p.link)}>
                      {p.linkText}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="skills" className="gw-sec" aria-labelledby="gw-h-skills">
          <h2 id="gw-h-skills" className="gw-h2 gw-rv">
            Skills
          </h2>
          <dl className="gw-skills">
            {data.skills.map(s => (
              <React.Fragment key={s.group}>
                <dt>{s.group}</dt>
                <dd>{s.items}</dd>
              </React.Fragment>
            ))}
          </dl>
        </section>

        <section id="education" className="gw-sec" aria-labelledby="gw-h-edu">
          <h2 id="gw-h-edu" className="gw-h2 gw-rv">
            Education
          </h2>
          <div className="gw-edu">
            {data.education.map(e => (
              <div key={e.school} className="gw-rv">
                <Logo id={e.logo} />
                <h3>{e.degree}</h3>
                <p className="gw-edu-school">{e.school}</p>
                <p className="gw-muted gw-edu-when">
                  {e.when} · {e.where}
                </p>
                <p className="gw-muted gw-edu-note">{e.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="writing" className="gw-sec" aria-labelledby="gw-h-writing">
          <h2 id="gw-h-writing" className="gw-h2b gw-rv">
            Writing
          </h2>
          <div className="gw-writing">
            {data.writing.map(w => (
              <a key={w.title} className="gw-row" href={w.link} {...ext(w.link)}>
                <span className="gw-row-text">
                  <b>{w.title}</b>
                  <span>
                    {w.when} · {w.blurb}
                  </span>
                </span>
                <ArrowUpRight className="gw-arrow" />
              </a>
            ))}
          </div>
        </section>

        <section id="resume" className="gw-sec" aria-labelledby="gw-h-resume">
          <h2 id="gw-h-resume" className="gw-h2 gw-rv">
            Resume
          </h2>
          <p className="gw-intro">The one-page version, for sharing with a hiring team.</p>
          <a className="gw-btn gw-solid" href="/resume.pdf">
            Download resume (PDF) <Download />
          </a>
        </section>

        <section id="contact" className="gw-sec gw-contact" aria-labelledby="gw-h-contact">
          <h2 id="gw-h-contact" className="gw-h2b gw-rv">
            Get in touch
          </h2>
          <p className="gw-intro">Email is the fastest way to reach me.</p>
          <div className="gw-socials">
            {data.socials.map(s => (
              <a key={s.name} className="gw-row gw-social" href={s.url} {...ext(s.url)}>
                <span className="gw-social-icon">
                  <SocialIcon name={s.icon} />
                </span>
                <b>{s.name}</b>
                <span className="gw-social-handle">{s.handle}</span>
                <ArrowUpRight className="gw-arrow" />
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="gw-footer">
        <span>{now ? `© ${now.getFullYear()} · ` : ''}Built with Gatsby</span>
        <a className="gw-link" href="/designs/">
          Past designs
        </a>
      </footer>

      <div className="gw-astro" ref={astroRef} aria-hidden="true">
        <span className="gw-disc">
          <Disc />
        </span>
      </div>
    </div>
  );
};

export default GravityHome;
