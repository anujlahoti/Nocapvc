import { useState } from 'react';
import { Link } from 'react-router-dom';
import { posts } from '../blog/BlogData';
import Frame from './Frame';
import useNcBody from './useNcBody';
import './nc.css';

/*
  Homepage, built from design/prototype-nlc. Copy comes from design/COPY_DECK.md.
  VERIFY before launch: "A person reads every application", "Founder to investor, directly",
  the overlap between the headline and another firm's tagline, and any number we show.
*/

var latest = posts.slice().sort(function (a, b) { return new Date(b.date) - new Date(a.date); }).slice(0, 3);

var STEPS = [
  ['Apply.', 'Tell us what you have built.'],
  ['We read.', 'What you are building, who needs it, why it wins.'],
  ['We introduce.', 'To investors whose mandates fit.'],
  ['You take it from there.', 'Founder to investor, directly.'],
];

var AREAS = [
  ['Deeptech', 'Physical AI and robotics, semiconductors, space and defence, advanced materials, climate and energy hardware, biotech.'],
  ['AI', 'AI-native companies solving hard, specific problems. Vertical AI, agents, infrastructure and applied research.'],
  ['Consumer', 'D2C brands, fintech, health and wellness, education, commerce, consumer AI.'],
];

/* Update these as the numbers change. */
var NUMS = [['250', 'applications read', 'applications read so far'], ['31', 'investor meetings set up', 'investor meetings set up'], ['3', 'startups taken to investors', 'startups taken to investors']];
var STATS = NUMS.map(function (n) { return n[0] + ' ' + n[2]; }).join(' · ');

var u = function (n) { return { left: 'calc(' + n + '*var(--u))' }; };

export default function Home() {
  useNcBody();
  var [menu, setMenu] = useState(false);
  var [idx, setIdx] = useState(0);
  var p = latest[idx];

  return (
    <div className="nc" onKeyDown={function (e) { if (e.key === 'Escape') setMenu(false); }}>
      <a className="skip" href="#main">Skip to content</a>
      <Frame tabLabel="Apply as a founder" tabTo="/apply" tabIcon="→" onMenu={function () { setMenu(true); }} />

      <div className={'menu' + (menu ? ' is-open' : '')} aria-hidden={!menu}>
        <button type="button" onClick={function () { setMenu(false); }}>Close</button>
        <Link to="/apply">Apply</Link>
        <Link to="/investors">Investors</Link>
        <Link to="/blog">NoCap</Link>
        <Link to="/jobs">Jobs</Link>
        <Link to="/about">About</Link>
      </div>

      <main id="main">
        <section className="hero" id="top">
          <div className="sq" aria-hidden="true">V</div>
          <h1 className="big-t"><span>Built in <br className="mb" />India,</span><span>for the world.</span></h1>
          <div className="cp">NoCap VC © 2026</div><i className="cp-d" />
          <img className="ridge" src="/nc/ridge.svg" alt="" />
          <div className="lab-l">Who we are:</div>
          <p className="stmt">Founders who made their own way. We make the introduction.</p>
          <Link className="lnk" to="/apply"><span aria-hidden="true">→</span> Apply as a founder</Link>
          <Link className="nbtn mhero" to="/apply"><span>Apply as a founder</span><span aria-hidden="true">→</span></Link>
        </section>

        <div className="proof" aria-label="So far">
          {NUMS.map(function (n) { return <div key={n[0]}><b>{n[0]}</b><span>{n[1]}</span></div>; })}
        </div>

        <section className="nsec" id="who">
          <div className="hd"><div className="no">1:</div><h2>Who we look for</h2><i className="dotr" />
            <div className="lab"><span style={u(10)}>Section</span><span style={u(196)}>Description</span></div></div>
          <div className="rw"><div className="k">Ethos:</div><div className="v">
            <p className="eth">Some founders start with a path. Others <mark className="m3">cut one</mark>. We read for the <mark className="m1">second kind</mark>: the ones who shipped without permission, stayed when it got hard, and <mark className="m2">found a way anyway</mark>. We look for the one who cared enough to solve the detail everyone else skipped.</p>
            <div className="btns"><Link className="nbtn" to="/apply"><span>Apply as a founder</span><span aria-hidden="true">→</span></Link></div>
          </div></div>
        </section>

        <section className="nsec" id="how">
          <div className="hd tall"><div className="no">2:</div><h2>How we work</h2><i className="dotr" />
            <div className="rule" style={{ left: 'calc(364*var(--u))', right: 'calc(21*var(--u))', top: 'calc(135*var(--u))', gridTemplateColumns: 'calc(167*var(--u)) 1fr' }}>
              <b>What we do:</b>
              <p><strong>Someone is solving a problem the rest of us learned to live with.</strong> Tell us about it. We'll read it, test it, and take the ones that hold up to the investors who'd want to see them.</p>
            </div>
            <div className="lab"><span style={u(10)}>Section</span><span style={u(196)}>Steps</span><span style={u(364)}>Description</span></div></div>
          {STEPS.map(function (s, n) {
            return (
              <div className="rw num" key={s[0]}>
                {n === 0 ? <div className="k">Steps:</div> : null}
                <div className="w">{s[0]}</div><div className="d">{s[1]}</div><i className="dotr" />
              </div>
            );
          })}
          <div className="rw"><div className="k">So far:</div><div className="v"><p className="eth">{STATS}</p></div></div>
        </section>

        <section className="panel" id="look">
          <h2 className="big-t"><span>What we</span><span>look at</span></h2>
          <img className="leaf" src="/nc/leaf.svg" alt="" />
          <p className="stmt">Seed and Series A. Pre-seed, when the insight is rare and the proof is early.</p>
          <div className="card">
            {AREAS.map(function (a) {
              return <div className="r" key={a[0]}><b>{a[0]}</b><span>{a[1]}</span></div>;
            })}
            <div className="go"><Link to="/apply"><span aria-hidden="true">→</span> Apply</Link></div>
          </div>
        </section>

        <Link className="strip" to="/blog"><b>NoCap.</b><span>Founder stories and funding news from India's early-stage builders.</span><em>Read it →</em></Link>

        <section className="nsec" id="ins">
          <div className="hd"><div className="no">4:</div><h2>Insights</h2><i className="dotr" />
            <div className="arr">
              <button type="button" aria-label="Previous" onClick={function () { setIdx((idx + latest.length - 1) % latest.length); }}>←</button>
              <button type="button" aria-label="Next" onClick={function () { setIdx((idx + 1) % latest.length); }}>→</button>
            </div>
            <div className="lab"><span style={u(10)}>Photo</span><span style={u(196)}>Latest</span></div></div>
          <div className="rw" style={{ display: 'block', padding: 0, borderTop: 0 }}>
            <div className="tw">
              <div className="ph" aria-hidden="true">
                <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice"><rect width="300" height="400" fill="#CDB8DC" /><circle cx="150" cy="170" r="100" fill="#FFD11A" /><g stroke="#0B0B0B" strokeWidth="1" fill="none" opacity=".45"><circle cx="150" cy="170" r="100" /><circle cx="150" cy="170" r="64" /><path d="M50 170h200M150 70v200" /></g><path d="M0,350 L80,300 L150,335 L230,270 L300,320 L300,400 L0,400Z" fill="#F2B705" /></svg>
              </div>
              <div className="tc">
                <div><q>{p.title}</q><p className="m">{p.categoryLabel} · {p.date}{p.readTime ? ' · ' + p.readTime : ''}</p></div>
                <Link className="rd" to={'/blog/' + p.slug}><span aria-hidden="true">→</span> Read More</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="nsec" id="apply-sec">
          <div className="hd"><div className="no">5:</div><h2>Apply</h2><i className="dotr" />
            <div className="lab"><span style={u(10)}>Section</span><span style={u(196)}>Description</span></div></div>
          <div className="rw ap-row"><div className="k" /><div className="v" style={{ gridColumn: '2/4', paddingRight: 0 }}>
            <p className="h">Building in deeptech, AI or consumer? Start here.</p>
            <div className="btns">
              <Link className="nbtn" to="/apply"><span>Apply as a founder</span><span aria-hidden="true">→</span></Link>
              <a className="nbtn o" href="#how"><span>How it works</span><span aria-hidden="true">→</span></a>
            </div>
          </div>
          <div className="rule" style={{ position: 'relative', gridColumn: 4, marginTop: 'calc(11*var(--u))', display: 'block', alignSelf: 'start' }}>
            <p>Tell us about it. We'll read it, test it, and take the ones that hold up to the investors who'd want to see them.</p><p>&nbsp;</p>
            <p>We don't invest ourselves. We help founders reach the right capital, fast.</p>
          </div></div>
        </section>

        <section className="band" id="contact">
          <img src="/nc/band.svg" alt="" />
          <div className="l">Connect with us:</div>
          <p className="m">If we don't try, who else will? Tell us what you're building.</p>
          <Link className="r" to="/apply"><span aria-hidden="true">→</span> Apply now</Link>
        </section>
      </main>

      <footer>
        <div>© 2026 NoCap VC · Built in India, for the world. We introduce; we don't invest.</div>
        <div className="ls"><Link to="/apply">Apply</Link><Link to="/investors">Investors</Link><Link to="/blog">NoCap</Link><Link to="/jobs">Jobs</Link><Link to="/about">About</Link></div>
      </footer>
    </div>
  );
}
