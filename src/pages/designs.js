import React from 'react';
import { Link } from 'gatsby';
import { Helmet } from 'react-helmet';
import { designs, activeDesignId } from '../designs/registry';
import '../designs/gravity/gravity.css';

// A plain index of every design the site has had. The live one is the home page.
const DesignsPage = () => {
  const live = activeDesignId();
  return (
    <main
      style={{
        minHeight: '100vh',
        margin: 0,
        padding: '72px 24px',
        background: '#0B1020',
        color: '#E8EBF4',
        fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
      }}>
      <Helmet title="Designs" bodyAttributes={{ class: 'gw-body' }}>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <h1 style={{ margin: 0, fontSize: 40, lineHeight: 1.1 }}>Portfolio designs</h1>
        <p style={{ margin: '12px 0 0', fontSize: 18, lineHeight: 1.6, color: '#A6AEC6' }}>
          Every design this site has used. The live one is on the{' '}
          <Link to="/" style={{ color: '#F2A65A' }}>
            home page
          </Link>
          .
        </p>
        <ul style={{ listStyle: 'none', margin: '36px 0 0', padding: 0 }}>
          {designs.map(d => (
            <li key={d.id} style={{ borderTop: '1px solid rgba(232,235,244,0.16)' }}>
              <Link
                to={`/designs/${d.id}/`}
                style={{
                  display: 'block',
                  padding: '20px 0',
                  color: '#E8EBF4',
                  textDecoration: 'none',
                }}>
                <span style={{ fontSize: 22, fontWeight: 600 }}>{d.name}</span>{' '}
                <span style={{ color: '#A6AEC6' }}>
                  {d.year}
                  {d.id === live ? ' · live' : ''}
                </span>
                <span style={{ display: 'block', marginTop: 6, fontSize: 16, color: '#A6AEC6' }}>
                  {d.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
};

export default DesignsPage;
