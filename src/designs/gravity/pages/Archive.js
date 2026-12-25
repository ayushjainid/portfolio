import React from 'react';
import PropTypes from 'prop-types';
import Shell from '../Shell';
import { LinkArrow, SmartLink } from '../links';

const LINKS = { github: 'GitHub', external: 'Link', ios: 'App Store', android: 'Google Play' };

const Archive = ({ data }) => (
  <Shell title="Archive">
    <header className="gw-page-head">
      <h1>Archive</h1>
      <p className="gw-intro">A big list of things I’ve worked on.</p>
    </header>
    <div className="gw-list">
      {data.allMarkdownRemark.edges.map(({ node }) => {
        const { title, date, company, tech, ...rest } = node.frontmatter;
        return (
          <div key={title} className="gw-list-row">
            <div className="gw-list-head">
              <h2>{title}</h2>
              <p className="gw-kind">
                {[company, new Date(date).getUTCFullYear()].filter(Boolean).join(' · ')}
              </p>
            </div>
            <div className="gw-list-body">
              {tech && tech.length > 0 && <p className="gw-tech">{tech.join(' · ')}</p>}
              {Object.keys(LINKS)
                .filter(k => rest[k])
                .map(k => (
                  <SmartLink key={k} className="gw-link" href={rest[k]}>
                    <span className="gw-sr">{title}: </span>
                    {LINKS[k]} <LinkArrow href={rest[k]} />
                  </SmartLink>
                ))}
            </div>
          </div>
        );
      })}
    </div>
  </Shell>
);

Archive.propTypes = { data: PropTypes.object.isRequired };

export default Archive;
