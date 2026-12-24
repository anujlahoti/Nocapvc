import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { posts, CATEGORIES } from '../blog/BlogData';
import Shell, { Block } from './Shell';

var GOOGLE_SCRIPT_URL = process.env.REACT_APP_GOOGLE_SCRIPT_URL;
var TITLE = 'Insights | NoCap VC';
export var DEFAULT_TITLE = 'NoCap VC | Built in India, for the world.';

var sorted = posts.slice().sort(function (a, b) { return new Date(b.date) - new Date(a.date); });

export default function Insights() {
  var [cat, setCat] = useState('all');
  var [email, setEmail] = useState('');
  var [done, setDone] = useState(false);

  useEffect(function () {
    document.title = TITLE;
    return function () { document.title = DEFAULT_TITLE; };
  }, []);

  var list = cat === 'all' ? sorted : sorted.filter(function (p) { return p.category === cat; });

  async function subscribe(e) {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _type: 'blog_subscribe', email: email.trim(), subscribed_at: new Date().toISOString(), source: 'blog_home' }),
        mode: 'no-cors',
      });
    } catch (err) { /* same behaviour as before: show thanks either way */ }
    setDone(true);
  }

  return (
    <Shell title={['Insights for', 'early builders.']} lead={['Latest:', 'Founder stories, playbooks and what we learn.']}>
      <Block n="1" title="Read" rows={[
        <div className="ix-filters" key="f" role="group" aria-label="Filter by topic">
          {CATEGORIES.map(function (c) {
            return <button type="button" key={c.id} aria-pressed={cat === c.id} className={'ix-chip' + (cat === c.id ? ' on' : '')} onClick={function () { setCat(c.id); }}>{c.label}</button>;
          })}
        </div>,
      ].concat(list.length ? list.map(function (p) {
        return (
          <div className="rw" key={p.slug}>
            <div className="k">{p.date}</div>
            <div className="v">
              <Link className="ix-t" to={'/blog/' + p.slug}>{p.title}</Link>
              <p className="note">{p.categoryLabel} · {p.readTime}</p>
              <p className="ix-x">{p.excerpt}</p>
            </div>
          </div>
        );
      }) : [<div className="rw" key="n"><div className="k">None:</div><div className="v"><p className="eth">Nothing here yet.</p></div></div>])} />
      <Block n="2" title="Stay in the loop" rows={[
        <div className="rw" key="s"><div className="k">Email:</div><div className="v">
          {done ? <p className="eth">Thank you. You are on the list.</p> : (
            <form className="ix-form" onSubmit={subscribe}>
              <label htmlFor="ixe" className="note">Get new insights by email.</label>
              <div className="ix-row">
                <input id="ixe" className="field" type="email" required placeholder="you@email.com" value={email} onChange={function (e) { setEmail(e.target.value); }} />
                <button className="nbtn" type="submit"><span>Subscribe</span><span aria-hidden="true">→</span></button>
              </div>
            </form>
          )}
        </div></div>,
      ]} />
    </Shell>
  );
}
