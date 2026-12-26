import { useState, useEffect } from 'react';
import Shell, { Block, DM_URL } from './Shell';

/*
  Feature your story (the media side).
  Submissions post to REACT_APP_FEATURE_SCRIPT_URL, a Google Apps Script web app writing to its own
  "Features" sheet (script in docs/feature-form-apps-script.gs). It must NOT be the founder-application
  script. Until that variable is set the form tells the visitor to DM instead of silently losing the message.
  VERIFY before launch: partner stories must be labelled as such on Primary Source (see editorial policy).
*/
var FEATURE_URL = process.env.REACT_APP_FEATURE_SCRIPT_URL || '';

function Row({ k, children }) {
  return <div className="rw"><div className="k">{k}</div><div className="v">{children}</div></div>;
}

var KINDS = ['Startup or founder', 'Consumer brand', 'Fund or investor', 'Something else'];
var CADENCE = ['One story', 'Quarterly', 'Monthly', 'Not sure yet'];
var BUDGET = ['Under ₹1 lakh', '₹1 to 3 lakh', '₹3 to 10 lakh', '₹10 lakh and above', 'Not sure yet'];
var EMPTY = { name: '', role: '', company: '', website: '', email: '', phone: '', kind: KINDS[0], story: '', why_now: '', cadence: CADENCE[0], budget: BUDGET[4], hp: '' };

function FeatureForm() {
  var [v, setV] = useState(EMPTY);
  var [state, setState] = useState('idle');
  var [err, setErr] = useState('');
  function set(k, val) { setV(function (o) { var n = Object.assign({}, o); n[k] = val; return n; }); }
  function field(k, label, props) {
    return (
      <div>
        <label htmlFor={'f_' + k}>{label}</label>
        <input id={'f_' + k} className="field" value={v[k]} onChange={function (e) { set(k, e.target.value); }} autoComplete="off" {...props} />
      </div>
    );
  }
  function select(k, label, list) {
    return (
      <div>
        <label htmlFor={'f_' + k}>{label}</label>
        <select id={'f_' + k} className="field" value={v[k]} onChange={function (e) { set(k, e.target.value); }}>
          {list.map(function (o) { return <option key={o}>{o}</option>; })}
        </select>
      </div>
    );
  }
  async function submit(e) {
    e.preventDefault();
    if (state === 'sending') return;
    if (v.hp) { setState('done'); return; }
    if (!v.name.trim() || !v.company.trim() || !/^\S+@\S+\.\S+$/.test(v.email) || v.story.trim().length < 40) {
      setErr('Please add your name, company, a valid email and a few lines about the story.');
      return;
    }
    if (!FEATURE_URL) { setErr('This form is not connected yet. Please message us on Instagram instead.'); return; }
    setErr(''); setState('sending');
    try {
      var payload = Object.assign({}, v, { submitted_at: new Date().toISOString() });
      delete payload.hp;
      await fetch(FEATURE_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), mode: 'no-cors' });
      setState('done');
    } catch (x) {
      setState('idle');
      setErr('Something went wrong. Please try again, or message us on Instagram.');
    }
  }
  if (state === 'done') {
    return <div className="fform"><p className="fok">Received. We read every note. If it fits, a person will write to you.</p></div>;
  }
  return (
    <form className="fform" onSubmit={submit} noValidate>
      <div className="hp" aria-hidden="true"><label htmlFor="f_hp">Leave empty</label><input id="f_hp" tabIndex={-1} value={v.hp} onChange={function (e) { set('hp', e.target.value); }} autoComplete="off" /></div>
      {field('name', 'Your name', { placeholder: 'Full name' })}
      {field('role', 'Your role', { placeholder: 'Founder, head of brand…' })}
      {field('company', 'Company or brand', { placeholder: 'Name' })}
      {field('website', 'Website', { type: 'url', placeholder: 'https://' })}
      {field('email', 'Email', { type: 'email', placeholder: 'you@company.com' })}
      {field('phone', 'Phone (optional)', { type: 'tel', placeholder: '+91' })}
      {select('kind', 'What are you?', KINDS)}
      <div>
        <label htmlFor="f_story">The story, in your words</label>
        <textarea id="f_story" className="field" rows={4} maxLength={900} value={v.story} onChange={function (e) { set('story', e.target.value); }} placeholder="What happened, what you built, what almost broke it." />
      </div>
      <div>
        <label htmlFor="f_why_now">Why now?</label>
        <textarea id="f_why_now" className="field" rows={2} maxLength={400} value={v.why_now} onChange={function (e) { set('why_now', e.target.value); }} placeholder="A launch, a raise, a turning point." />
      </div>
      {select('cadence', 'How often would you want to work with us?', CADENCE)}
      {select('budget', 'Budget range', BUDGET)}
      {err ? <div className="ferr" role="alert">{err}</div> : null}
      <button className="nbtn" type="submit" disabled={state === 'sending'}><span>{state === 'sending' ? 'Sending…' : 'Send to the desk'}</span><span aria-hidden="true">→</span></button>
    </form>
  );
}

export default function Feature() {
  useEffect(function () { document.title = 'Feature your story | NoCap VC'; }, []);
  return (
    <Shell title={['Featured', 'selectively.']} lead={['Primary Source:', 'Stories told straight.']}>
      <Block n="1" title="What this is" rows={[
        <Row k="The work:" key="a"><p className="eth">Founders, brands and makers whose story deserves a closer look. Reported, not rewritten. Told the way people really talk about it, including the parts that make it worth reading.</p></Row>,
        <Row k="The reach:" key="b"><p className="eth">Long-form on Primary Source, read by founders and investors, carried to our Instagram and LinkedIn audiences.</p></Row>,
      ]} />
      <Block n="2" title="How we choose" rows={[
        <Row k="The bar:" key="a"><p className="eth">We take on a small number of partners each month. We say no more often than we say yes.</p></Row>,
        <Row k="We look for:" key="b"><p className="eth">A real product, a point of view, and a story that survives hard questions.</p></Row>,
        <Row k="Our line:" key="c"><p className="eth">No advertorial dressed up as news. Partner stories are labelled as partner stories.</p></Row>,
      ]} />
      <Block n="3" title="How it works" rows={[
        ['Tell us.', 'The story, the timing, what you want from it.'],
        ['We read.', 'Every note, by a person.'],
        ['We talk.', 'Only if it fits.'],
        ['We report.', 'And publish, on our terms.'],
      ].map(function (s, i) {
        return <div className="rw num" key={s[0]}>{i === 0 ? <div className="k">Steps:</div> : null}<div className="w">{s[0]}</div><div className="d">{s[1]}</div><i className="dotr" /></div>;
      })} />
      <Block n="4" title="Tell us your story" rows={[
        <Row k="Write:" key="a"><FeatureForm /><p className="note">Prefer to talk first? <a href={DM_URL} target="_blank" rel="noopener noreferrer" style={{ borderBottom: '1px solid' }}>Message us on Instagram.</a></p></Row>,
      ]} />
    </Shell>
  );
}
