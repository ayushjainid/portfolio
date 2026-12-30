import React, { useCallback, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { StaticImage } from 'gatsby-plugin-image';
import data from './data';
import useBeam from './useSpotlight';
import useSelecting from './useSelecting';
import usePortal from './usePortal';
import useGravityField from './useGravityField';
import useActiveSection from './useActiveSection';
import GravityHead from './GravityHead';
import JumpDialog from './JumpDialog';
import Footer from './Footer';
import { CopyAddress, JumpButton, Rail } from './Chrome';
import { useTheme } from './Theme';
import { DIAGRAMS } from './diagrams';
import { LinkArrow, SmartLink } from './links';
import { Disc, Download, SocialIcon } from './icons';
import { keepDots, keepHyphens } from './words';

// The grid's ink, as red, green, blue and strength.
// The grid's line color for each theme.
const GRIDS = {
  dark: { rgb: '232,235,244', alpha: 0.085, acc: '242,166,90', core: '3,5,13', coreA: 1 },
  light: { rgb: '20,26,46', alpha: 0.1, acc: '168,82,12', core: '20,26,46', coreA: 0.94 },
};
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
const SECTION_IDS = SECTIONS.map(s => s.id);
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

// The link under a project in the list, for projects that have something to open.
const ProjectLink = ({ project }) =>
  project.link ? (
    <SmartLink className="gw-link" href={project.link}>
      <span className="gw-sr">{project.name}: </span>
      {project.linkText} <LinkArrow href={project.link} />
    </SmartLink>
  ) : null;

ProjectLink.propTypes = {
  project: PropTypes.shape({
    name: PropTypes.string.isRequired,
    link: PropTypes.string,
    linkText: PropTypes.string,
  }).isRequired,
};

// Puts keyboard focus on the heading of a section, role or project without scrolling.
const focusHeading = el => {
  const isSection = el.tagName === 'SECTION';
  const heading = isSection ? el.querySelector('h1, h2') : el.querySelector('h3, h4') || el;
  heading.setAttribute('tabindex', '-1');
  heading.focus({ preventScroll: true });
};

// Scrolls to a section, or to one role or project inside it, and moves focus there.
const goTo = el => {
  const isSection = el.tagName === 'SECTION';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  focusHeading(el);
  if (!isSection) {
    // A short highlight shows which item the search landed on.
    el.classList.add('is-found');
    setTimeout(() => el.classList.remove('is-found'), 1800);
  }
  // Keep Gatsby's own state on the entry, so Back still knows the scroll position.
  window.history.replaceState(window.history.state, '', `#${el.id}`);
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
  const [active, hold] = useActiveSection(SECTION_IDS);
  const [jumpOpen, setJumpOpen] = useState(false);
  const [now, setNow] = useState(null);
  const [shortcut, setShortcut] = useState('⌘K');

  const [theme, toggleTheme] = useTheme();

  // The scan sweeps the photo when the page loads, again each time the photo
  // scrolls back into view, and whenever someone hovers or taps on it.
  const photoRef = useRef(null);
  useEffect(() => {
    const el = photoRef.current;
    if (!el) {
      return undefined;
    }
    let seen = false;
    let running = false;
    const scan = () => {
      if (running) {
        return;
      }
      running = true;
      if (seen) {
        el.classList.remove('is-scanning');
        // Reading the width lets the CSS animation start again on the next class change.
        // eslint-disable-next-line no-unused-expressions
        el.offsetWidth;
        el.classList.add('is-again');
      }
      el.classList.add('is-scanning');
      seen = true;
    };
    const done = e => {
      if (e.animationName === 'gwScan') {
        running = false;
      }
    };
    el.addEventListener('animationend', done);
    el.addEventListener('pointerenter', scan);
    let io;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            scan();
          }
        },
        { threshold: 0.6 },
      );
      io.observe(el);
    } else {
      scan();
    }
    return () => {
      el.removeEventListener('animationend', done);
      el.removeEventListener('pointerenter', scan);
      if (io) {
        io.disconnect();
      }
    };
  }, []);
  const pulseRef = useRef(null);
  const riftRef = useRef(null);
  useGravityField({ rootRef, canvasRef, astroRef, grid: GRIDS[theme], pulseRef, riftRef });
  usePortal({ rootRef, pulseRef, riftRef });

  // Reaching Get in touch sends one slow ripple through the grid, once per visit,
  // like a signal arriving.
  useEffect(() => {
    const el = document.getElementById('gw-h-contact');
    if (!el || !('IntersectionObserver' in window)) {
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && pulseRef.current) {
          const r = el.getBoundingClientRect();
          pulseRef.current(r.left + r.width / 2, r.top + r.height / 2);
          io.disconnect();
        }
      },
      { threshold: 1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useBeam(rootRef);
  useSelecting(rootRef);

  // For the engineers who open the console: how the grid works, and a way to say hi.
  useEffect(() => {
    try {
      if (sessionStorage.getItem('gw-hello')) {
        return;
      }
      sessionStorage.setItem('gw-hello', '1');
    } catch (err) {
      return;
    }
    // eslint-disable-next-line no-console
    console.log(
      '%cHi there.%c The grid is a 2D canvas, bent by a soft gravity well that follows your cursor. If you build things like this, I’d like to hear from you: %s',
      'font: 600 14px system-ui; color: #f2a65a',
      'font: 13px system-ui',
      data.email,
    );
  }, []);

  useEffect(() => {
    setNow(new Date());
    const platform =
      (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    if (!/mac|iphone|ipad/i.test(platform)) {
      setShortcut('Ctrl K');
    }
  }, []);

  const jump = useCallback(id => {
    const el = document.getElementById(id);
    if (el) {
      hold(el.closest('section').id);
      goTo(el);
    }
  }, []);

  // Arriving from another page at /#resume: Tab should continue from that section. The
  // router moves focus to the page itself first, so this waits until it has.
  useEffect(() => {
    const el = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (!el || !el.closest('section')) {
      return undefined;
    }
    const t = setTimeout(() => focusHeading(el), 100);
    return () => clearTimeout(t);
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
  const standouts = data.projects.filter(p => p.standout);
  const more = data.projects.slice(2).filter(p => !p.standout);

  return (
    <div className="gw" ref={rootRef}>
      <GravityHead />

      <a className="gw-skip" href="#main">
        Skip to content
      </a>
      <canvas ref={canvasRef} className="gw-canvas" aria-hidden="true" />

      <Rail sections={SECTIONS} active={active} onJump={jump} />
      <JumpButton
        shortcut={shortcut}
        onOpen={() => setJumpOpen(true)}
        theme={theme}
        onTheme={toggleTheme}
      />
      <JumpDialog
        open={jumpOpen}
        sections={SECTIONS}
        onJump={jump}
        onClose={() => setJumpOpen(false)}
      />

      <main id="main" className="gw-main">
        <section id="about" className="gw-sec gw-hero" aria-label="About">
          <div className="gw-hero-row">
            <div className="gw-hero-text">
              <h1 className="gw-name" aria-label="Ayush Jain">
                {['Ayush', 'Jain'].map((word, w) => (
                  <React.Fragment key={word}>
                    <span className="gw-name-word" aria-hidden="true">
                      {word.split('').map((ch, i) => (
                        <span
                          // eslint-disable-next-line react/no-array-index-key
                          key={i}
                          className="gw-ch"
                          style={{ animationDelay: `${60 + (w * 6 + i) * 32}ms` }}>
                          {ch}
                        </span>
                      ))}
                    </span>
                    {w === 0 && ' '}
                  </React.Fragment>
                ))}
              </h1>
              <div className="gw-fade">
                <p className="gw-tagline">
                  {TAGLINE.split(' ').map((word, i) => (
                    <React.Fragment key={word}>
                      {i > 0 && ' '}
                      <span className="gw-w" style={{ '--i': i }}>
                        {word}
                      </span>
                    </React.Fragment>
                  ))}
                </p>
                <p className="gw-bio">
                  Senior Software Engineer at Walmart Global Tech in San Jose. I lead engineering on
                  ICG, a GenAI insights product that grew from{' '}
                  <strong>0 to 500+ users in under a year</strong>. Before that, C++ airline systems
                  at Amadeus Labs.
                </p>
                <p className="gw-open">
                  Open to Applied AI, Forward Deployed and Backend engineering roles.
                </p>
                <div className="gw-ctas">
                  <a className="gw-btn gw-solid" href="/resume.pdf">
                    Download resume <Download />
                  </a>
                  <a className="gw-btn gw-ghost" href={`mailto:${data.email}`}>
                    Email me
                  </a>
                </div>
              </div>
            </div>
            <div className="gw-photo gw-fade" ref={photoRef}>
              <div className="gw-photo-img">
                <StaticImage
                  src="../../images/portrait.jpg"
                  alt="Ayush Jain smiling, in a navy blazer and a light blue shirt"
                  width={260}
                  quality={80}
                  aspectRatio={4 / 5}
                  outputPixelDensities={[0.5, 1, 2, 3]}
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
          {/* The Classic design called this section "jobs", so old links still land here. */}
          <span id="jobs" className="gw-old-anchor" />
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
                    <li key={job.id} id={`role-${job.id}`} className="gw-ti gw-rv">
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
                        <p className="gw-lead">{job.lead}</p>
                        <ul className="gw-points">
                          {job.points.map(p => (
                            <li key={p}>{p}</li>
                          ))}
                        </ul>
                        <p className="gw-tech">{keepDots(job.tech)}</p>
                        {job.caseStudy && (
                          <SmartLink className="gw-link gw-after" href={job.caseStudy.link}>
                            {job.caseStudy.text} <LinkArrow href={job.caseStudy.link} />
                          </SmartLink>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </section>

        <section id="projects" className="gw-sec" aria-labelledby="gw-h-proj">
          <h2 id="gw-h-proj" className="gw-h2 gw-rv">
            Projects
          </h2>
          <div className="gw-feat">
            {featured.map(p => {
              const Diagram = DIAGRAMS[p.id];
              return (
                <article key={p.id} id={`project-${p.id}`} className="gw-card gw-rv">
                  {Diagram && <Diagram />}
                  <h3>{p.name}</h3>
                  <p className="gw-muted gw-card-kind">
                    {p.kind} · {p.year}
                  </p>
                  <p className="gw-card-line">{p.line}</p>
                  {p.result && <p className="gw-card-result">{p.result}</p>}
                  <p className="gw-tech">{keepDots(p.tech)}</p>
                  <SmartLink className="gw-card-cta" href={p.link}>
                    <span className="gw-sr">{p.name}: </span>
                    {p.linkText} <LinkArrow href={p.link} />
                  </SmartLink>
                </article>
              );
            })}
          </div>
          <div className="gw-list">
            {standouts.map(p => (
              <div key={p.id} id={`project-${p.id}`} className="gw-list-row gw-rv">
                <div className="gw-list-head">
                  <h3>{p.name}</h3>
                  <p className="gw-kind is-standout">
                    {p.kind} · {p.year}
                  </p>
                </div>
                <div className="gw-list-body">
                  <p>{p.line}</p>
                  <p className="gw-tech">{keepDots(p.tech)}</p>
                  <ProjectLink project={p} />
                </div>
              </div>
            ))}
          </div>
          <h3 className="gw-more-title gw-rv">More projects</h3>
          <div className="gw-list is-more">
            {more.map(p => (
              <div key={p.id} id={`project-${p.id}`} className="gw-list-row gw-rv">
                <div className="gw-list-head">
                  <h4>{p.name}</h4>
                  <p className="gw-kind">
                    {p.kind} · {p.year}
                  </p>
                </div>
                <div className="gw-list-body">
                  <p>{p.line}</p>
                  <ProjectLink project={p} />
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
              <div key={s.id} id={`skill-${s.id}`} className="gw-skill">
                <dt>{s.group}</dt>
                <dd>{s.items}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="education" className="gw-sec" aria-labelledby="gw-h-edu">
          <h2 id="gw-h-edu" className="gw-h2 gw-rv">
            Education
          </h2>
          <div className="gw-edu">
            {data.education.map(e => (
              <div key={e.school} id={`edu-${e.logo}`} className="gw-rv">
                <Logo id={e.logo} />
                <h3>{e.degree}</h3>
                <p className="gw-edu-school">{e.school}</p>
                <p className="gw-muted gw-edu-when">
                  {e.when} · {e.where}
                </p>
                <p className="gw-muted gw-edu-note">{e.note}</p>
                {e.more && (
                  <a
                    className="gw-link"
                    href={e.more.link}
                    onClick={ev => {
                      ev.preventDefault();
                      jump(e.more.link.slice(1));
                    }}>
                    {e.more.text}
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        <section id="writing" className="gw-sec" aria-labelledby="gw-h-writing">
          <h2 id="gw-h-writing" className="gw-h2 gw-rv">
            Writing
          </h2>
          <div className="gw-writing">
            {data.writing.map(w => (
              <SmartLink key={w.title} className="gw-row" href={w.link}>
                <span className="gw-row-text">
                  <b>{keepHyphens(w.title)}</b>
                  <span>
                    {w.when} · {w.blurb}
                  </span>
                </span>
                <LinkArrow href={w.link} />
              </SmartLink>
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
          <h2 id="gw-h-contact" className="gw-h2 gw-rv">
            Get in touch
          </h2>
          <p className="gw-intro">
            I’m based in San Jose, CA. Email is the fastest way to reach me.
          </p>
          <div className="gw-ctas">
            <a className="gw-btn gw-solid gw-mail" href={`mailto:${data.email}`}>
              <SocialIcon name="email" /> {data.email}
            </a>
            <CopyAddress address={data.email} />
          </div>
          <div className="gw-socials">
            {data.socials.map(s => (
              <SmartLink key={s.name} className="gw-row gw-social" href={s.url}>
                <span className="gw-social-icon">
                  <SocialIcon name={s.icon} />
                </span>
                <b>{s.name}</b>
                <span className="gw-social-handle">{s.handle}</span>
                <LinkArrow href={s.url} />
              </SmartLink>
            ))}
          </div>
        </section>
      </main>

      <Footer now={now} />

      <div className="gw-astro" ref={astroRef} aria-hidden="true">
        <span className="gw-disc">
          <Disc />
        </span>
      </div>
    </div>
  );
};

export default GravityHome;
