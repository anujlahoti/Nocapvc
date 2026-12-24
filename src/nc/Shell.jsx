import { useState } from 'react';
import { Link } from 'react-router-dom';
import Frame from './Frame';
import useNcBody from './useNcBody';
import './nc.css';

export var DM_URL = 'https://www.instagram.com/nocapvc';

export function NavLinks() {
  return (
    <>
      <Link to="/apply">Apply</Link>
      <Link to="/investors">Investors</Link>
      <Link to="/blog">Insights</Link>
      <Link to="/jobs">Jobs</Link>
      <Link to="/about">About</Link>
      <Link to="/orb1t">ORB1T</Link>
      <Link to="/founder-space">Founder Space</Link>
    </>
  );
}

/* Shared page frame for the secondary pages: menu, gold title block, footer. */
export default function Shell({ title, lead, children }) {
  useNcBody();
  var [menu, setMenu] = useState(false);
  return (
    <div className="nc" onKeyDown={function (e) { if (e.key === 'Escape') setMenu(false); }}>
      <a className="skip" href="#main">Skip to content</a>
      <Frame tabLabel="Apply as a founder" tabTo="/apply" tabIcon="→" onMenu={function () { setMenu(true); }} />
      <div className={'menu' + (menu ? ' is-open' : '')} aria-hidden={!menu}>
        <button type="button" onClick={function () { setMenu(false); }}>Close</button>
        <Link to="/">Home</Link><NavLinks />
      </div>
      <main id="main">
        {title ? (
          <section className="hero" style={{ height: 'calc(300*var(--u))' }}>
            <div className="sq" aria-hidden="true">V</div>
            <h1 className="big-t">{title.map(function (t) { return <span key={t}>{t}</span>; })}</h1>
            <div className="lab-l">{lead[0]}</div>
            <p className="stmt">{lead[1]}</p>
          </section>
        ) : null}
        {children}
      </main>
      <footer>
        <div>© 2026 NoCap VC · Built in India, for the world. We introduce; we don't invest.</div>
        <div className="ls"><Link to="/">Home</Link><NavLinks /></div>
      </footer>
    </div>
  );
}

export function Block({ n, title, rows }) {
  return (
    <section className="nsec">
      <div className="hd"><div className="no">{n}:</div><h2>{title}</h2><i className="dotr" /></div>
      {rows}
    </section>
  );
}
