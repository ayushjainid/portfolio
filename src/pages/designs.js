import React from 'react';
import { Link } from 'gatsby';
import { Helmet } from 'react-helmet';
import { designs, activeDesignId } from '../designs/registry';
import Shell from '../designs/gravity/Shell';
import { LinkArrow, SmartLink } from '../designs/gravity/links';

// An index of every design the site has had. The live one is the home page.
const DesignsPage = () => {
  const live = activeDesignId();
  return (
    <Shell title="Past designs">
      <Helmet>
        <meta name="robots" content="noindex" />
      </Helmet>
      <header className="gw-page-head">
        <h1>Past designs</h1>
        <p className="gw-intro">Every design this site has used, newest first.</p>
      </header>
      <ul className="gw-designs">
        {designs.map(d => (
          <li key={d.id}>
            <img src={d.preview} alt="" width="800" height="500" loading="lazy" />
            <h2>
              <Link to={`/designs/${d.id}/`}>{d.name}</Link>
            </h2>
            <p className="gw-muted">
              {d.year}
              {d.id === live ? ' · Live now' : ''}
            </p>
            <p>{d.description}</p>
            {d.credit && (
              <SmartLink className="gw-link" href={d.credit.link}>
                {d.credit.text} <LinkArrow href={d.credit.link} />
              </SmartLink>
            )}
          </li>
        ))}
      </ul>
    </Shell>
  );
};

export default DesignsPage;
