import { useState } from 'react';
import { Link } from 'react-router-dom';
import Frame from './Frame';
import useNcBody from './useNcBody';
import './nc.css';

export var DM_URL = 'https://www.instagram.com/nocapvc/';
export var LINKEDIN_URL = 'https://www.linkedin.com/company/nocapvc';

export function Socials() {
  return (
    <div className="ls soc">
      <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a href={DM_URL} target="_blank" rel="noopener noreferrer">Instagram</a>
    </div>
  );
}

export function NavLinks() {
  return (
    <>
      <Link to="/apply">Apply</Link>
      <Link to="/investors">Investors</Link>
      <Link to="/blog">Primary Source</Link>
      <Link to="/feature">Feature your story</Link>
      <Link to="/jobs">Jobs</Link>
      <Link to="/about">About</Link>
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
        <div>© NoCap VC · Est. 2025</div>
        <div className="ls"><Link to="/">Home</Link><NavLinks /></div>
        <Socials />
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
