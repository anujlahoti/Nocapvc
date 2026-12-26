import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Frame from './Frame';
import useNcBody from './useNcBody';
import './nc.css';

/*
  One-question-at-a-time application form.
  The 25 questions, options, hints, limits and the submitted payload (including referred_by,
  referral_code and submitted_at) are the same as the previous form, so the Apps Script and
  the sheet behind it are unchanged. Differences, flagged to the owner:
   - removed the unverifiable "3x more responses" claim from the video hint
   - the submit note makes no feedback-timeline promise
   - light format checks on email and link fields
*/

var GOOGLE_SCRIPT_URL = process.env.REACT_APP_GOOGLE_SCRIPT_URL || 'YOUR_APPS_SCRIPT_URL_HERE';

var SECTORS = ['Fintech', 'Edtech', 'Healthtech', 'SaaS / B2B', 'D2C / Consumer', 'Agritech', 'Climate / Sustainability', 'Deep Tech / AI', 'Social Impact', 'Other'];
var S1 = 'The Basics', S2 = 'The Reality Check', S3 = 'The Ambition Signal', S4 = 'The Business Case', S5 = 'Your Voice';
var SECTIONS = [S1, S2, S3, S4, S5];

var Q = [
  { k: 'name', s: S1, t: 'text', l: 'Full name', req: 1, ph: 'Your name' },
  { k: 'email', s: S1, t: 'email', l: 'Email', req: 1, ph: 'your@email.com' },
  { k: 'phone', s: S1, t: 'tel', l: 'Phone number', req: 1, ph: '+91 98765 43210' },
  { k: 'linkedin_url', s: S1, t: 'url', l: 'Founder LinkedIn profile', h: 'Your LinkedIn profile as a founder', req: 1, ph: 'https://linkedin.com/in/yourprofile' },
  { k: 'startup_name', s: S1, t: 'text', l: 'Startup name', req: 1, ph: "Even if it's just an idea" },
  { k: 'sector', s: S1, t: 'radio', l: 'Sector', req: 1, o: SECTORS.map(function (x) { return [x, x]; }), two: 1 },
  { k: 'one_liner', s: S1, t: 'area', l: 'Describe your startup in one sentence', h: 'We help [who] do [what] by [how]', req: 1, ph: 'Keep it simple and direct...', max: 200 },
  { k: 'why_this', s: S2, t: 'area', l: 'Why did you pick this idea?', h: 'Personal stories beat polished pitches. Why you, why this?', req: 1, ph: 'What happened that led you here?', max: 600 },
  { k: 'stage', s: S2, t: 'radio', l: 'Current stage', req: 1, o: [['Idea — Not Built Yet', 'Idea — Not Built Yet'], ['Prototype / MVP', 'Prototype / MVP — no real users yet'], ['Launched — No Revenue', 'Launched — have users but no revenue'], ['Generating Revenue', 'Generating Revenue (even ₹1 counts)']] },
  { k: 'founder_type', s: S2, t: 'radio', l: 'Founder setup', req: 1, o: [['Solo Founder', 'Solo'], ['2 Co-founders', '2 founders'], ['3+ Founders', '3+ founders']] },
  { k: 'cofounder', s: S2, t: 'cofounder', l: 'Do you have a Co-founder?' },
  { k: 'biggest_challenge', s: S2, t: 'area', l: 'Biggest challenge right now', h: '"We need money" is not an answer. What\'s the actual hard problem?', req: 1, ph: 'The one thing keeping you up at night...', max: 500 },
  { k: 'applied_before', s: S2, t: 'radio', l: 'Previous applications', req: 1, o: [['No — First Time', 'No — this is my first time'], ['Yes — No Response', 'Yes — applied but never heard back'], ['Yes — Rejected No Feedback', 'Yes — got rejected with zero feedback'], ['Yes — Reached Interview', 'Yes — made it to interview stage']] },
  { k: 'why_not_job', s: S3, t: 'area', l: "Why can't you just get a job?", h: 'Honest answers only. What would you lose if you quit tomorrow?', req: 1, ph: 'What makes this non-negotiable for you?', max: 500 },
  { k: 'success_vision', s: S3, t: 'area', l: 'What does success look like in 2 years?', req: 1, ph: 'In 2 years, we will have...', max: 400 },
  { k: 'needs', s: S3, t: 'check', l: 'What do you need most?', h: 'Choose all that apply.', req: 1, o: [['need_funding', 'Funding (seed / pre-seed capital)'], ['need_mentorship', 'Mentorship (domain expertise)'], ['need_network', 'Network (customers, partners, co-founders)'], ['need_validation', 'Validation (feedback on idea or product)'], ['need_technical', 'Technical help (building the product)']] },
  { k: 'problem_gap', s: S4, t: 'area', l: 'What problem or gap are you solving?', h: 'Who has this problem today? Why does it exist? Be specific.', req: 1, ph: 'The problem is... It exists because... People currently solve it by...', max: 300 },
  { k: 'target_customer', s: S4, t: 'area', l: 'Who is your target customer + what is your TAM?', h: 'Describe your customer precisely. Include an estimate of how large this market is.', req: 1, ph: 'Our customer is... There are approximately X of them... The TAM is estimated at...', max: 300 },
  { k: 'product_description', s: S4, t: 'area', l: 'What exactly is your product?', h: 'What does it do or will it do? How does it solve the problem above?', req: 1, ph: 'Our product is... It works by... The customer experience is...', max: 300 },
  { k: 'domain_expertise', s: S4, t: 'area', l: 'Why are you the right person to build this?', h: 'Domain expertise, unfair insight, personal experience. Why you and not someone else?', req: 1, ph: 'I have X years in this space... My unfair advantage is...', max: 300 },
  { k: 'competitors', s: S4, t: 'area', l: 'Who are your competitors?', h: "Name them. What do you understand about this market that they don't?", req: 1, ph: "Direct competitors are... We're different because...", max: 300 },
  { k: 'revenue_model', s: S4, t: 'area', l: 'How will you make money?', h: 'Revenue model + realistic estimate of how much you could make.', req: 1, ph: 'We charge... Our unit economics are... At scale this could be...', max: 300 },
  { k: 'video_url', s: S5, t: 'url', l: '60-second video intro', h: 'Record on your phone. Raw is real.', req: 1, ph: 'https://youtu.be/... or Google Drive link' },
  { k: 'pitchdeck_url', s: S5, t: 'url', l: 'Pitch Deck — Google Drive link', h: 'Upload to Google Drive → share with "Anyone with the link" → paste the link here', req: 1, ph: 'https://drive.google.com/file/d/...' },
  { k: 'website', s: S5, t: 'url', l: 'Website or prototype', h: 'Optional.', req: 0, ph: 'https://' },
];
var N = Q.length;

var INITIAL = {
  name: '', email: '', linkedin_url: '', startup_name: '', sector: '', one_liner: '',
  why_this: '', stage: '', founder_type: '', biggest_challenge: '', applied_before: '',
  why_not_job: '', success_vision: '',
  need_funding: false, need_mentorship: false, need_network: false, need_validation: false, need_technical: false,
  problem_gap: '', target_customer: '', product_description: '', domain_expertise: '', competitors: '', revenue_model: '',
  phone: '', video_url: '', pitchdeck_url: '', website: '',
};

function pad(n) { return n < 10 ? '0' + n : '' + n; }

export default function Apply() {
  useNcBody('nc-apply');
  var [i, setI] = useState(-1); // -1 intro, 0..N-1 questions, N review
  var [dir, setDir] = useState(1);
  var [ans, setAns] = useState(INITIAL);
  var [cof, setCof] = useState({ set: false, has: false, name: '', li: '' });
  var [err, setErr] = useState('');
  var [loading, setLoading] = useState(false);
  var [success, setSuccess] = useState(false);
  var [refCode, setRefCode] = useState('');
  var [myCode, setMyCode] = useState('');
  var [copied, setCopied] = useState(false);
  var fieldRef = useRef(null);
  var timer = useRef(null);

  useEffect(function () {
    var ref = new URLSearchParams(window.location.search).get('ref');
    if (ref) { setRefCode(ref); localStorage.setItem('nocap_ref', ref); }
    else { var s = localStorage.getItem('nocap_ref'); if (s) setRefCode(s); }
    return function () { clearTimeout(timer.current); };
  }, []);

  useEffect(function () {
    if (i >= 0 && i < N && fieldRef.current) {
      fieldRef.current.focus();
    }
  }, [i]);

  useEffect(function () {
    var t = fieldRef.current;
    if (t && t.tagName === 'TEXTAREA') {
      t.style.height = 'auto';
      t.style.height = Math.min(t.scrollHeight, window.innerHeight * 0.42) + 'px';
    }
  });

  function set(k, v) { setAns(function (a) { var n = Object.assign({}, a); n[k] = v; return n; }); setErr(''); }

  function valid() {
    if (i < 0 || i >= N) return true;
    var q = Q[i];
    if (q.t === 'cofounder') { if (!cof.set) { setErr('Choose yes or no.'); return false; } return true; }
    if (q.t === 'check') return true; // the previous form did not enforce this either
    var v = ans[q.k];
    if (q.req && (!v || !String(v).trim())) { setErr(q.t === 'radio' ? 'Please choose one.' : 'This one is required.'); return false; }
    if (v && q.t === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { setErr('That email does not look right.'); return false; }
    if (v && q.t === 'url' && !/^https?:\/\/\S+\.\S+/.test(v)) { setErr('Please paste a full link starting with https://'); return false; }
    return true;
  }

  function advance() { if (i < N && valid()) { setDir(1); setI(i + 1); setErr(''); } }
  function back() { if (i >= 0) { setDir(-1); setI(i - 1); setErr(''); } }

  async function submit() {
    setErr(''); setLoading(true);
    try {
      var needs = [];
      if (ans.need_funding) needs.push('Funding');
      if (ans.need_mentorship) needs.push('Mentorship');
      if (ans.need_network) needs.push('Network');
      if (ans.need_validation) needs.push('Validation');
      if (ans.need_technical) needs.push('Technical Help');

      var code = ans.name.split(' ')[0].toUpperCase().slice(0, 4) + Math.random().toString(36).slice(2, 6).toUpperCase();

      var payload = {
        name: ans.name, email: ans.email, linkedin_url: ans.linkedin_url, startup_name: ans.startup_name,
        sector: ans.sector, one_liner: ans.one_liner, why_this: ans.why_this, stage: ans.stage,
        founder_type: ans.founder_type,
        cofounder_details: cof.has ? cof.name + ' | ' + cof.li : 'Solo',
        biggest_challenge: ans.biggest_challenge, applied_before: ans.applied_before,
        why_not_job: ans.why_not_job, success_vision: ans.success_vision,
        needs: needs.join(', ') || 'None selected',
        problem_gap: ans.problem_gap, target_customer: ans.target_customer,
        product_description: ans.product_description, domain_expertise: ans.domain_expertise,
        competitors: ans.competitors, revenue_model: ans.revenue_model,
        video_url: ans.video_url, phone: ans.phone, pitchdeck_url: ans.pitchdeck_url, website: ans.website,
        referred_by: refCode || '', referral_code: code, submitted_at: new Date().toISOString(),
      };

      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        mode: 'no-cors',
      });

      setMyCode(code);
      localStorage.removeItem('nocap_ref');
      setSuccess(true);
    } catch (e) {
      setErr('Something went wrong. Please try again or DM us @nocapvc on Instagram.');
    } finally {
      setLoading(false);
    }
  }

  function onNext() { if (loading) return; if (i >= N) submit(); else advance(); }

  function pickRadio(q, v) {
    set(q.k, v);
    clearTimeout(timer.current);
    var at = Q.indexOf(q);
    timer.current = setTimeout(function () { setDir(1); setI(function (x) { return x === at ? x + 1 : x; }); }, 380);
  }
  function toggle(k) { set(k, !ans[k]); }
  function pickCof(has) {
    setCof(function (c) { return Object.assign({}, c, { set: true, has: has }); });
    setErr('');
    if (!has) {
      clearTimeout(timer.current);
      timer.current = setTimeout(function () { setDir(1); setI(function (x) { return Q[x] && Q[x].t === 'cofounder' ? x + 1 : x; }); }, 380);
    }
  }

  // keyboard: Enter continues; letters pick options (re-bound each render so it sees fresh state)
  useEffect(function () {
    function onKey(e) {
      if (success) return;
      var tag = e.target.tagName;
      if (e.key === 'Enter' && !(tag === 'TEXTAREA' && e.shiftKey) && tag !== 'BUTTON' && tag !== 'A') { e.preventDefault(); onNext(); return; }
      if (i >= 0 && i < N && tag !== 'INPUT' && tag !== 'TEXTAREA' && !e.metaKey && !e.ctrlKey && e.key.length === 1) {
        var q = Q[i], idx = e.key.toUpperCase().charCodeAt(0) - 65;
        if (q.t === 'radio' && idx >= 0 && idx < q.o.length) pickRadio(q, q.o[idx][0]);
        if (q.t === 'check' && idx >= 0 && idx < q.o.length) toggle(q.o[idx][0]);
        if (q.t === 'cofounder' && /^y$/i.test(e.key)) pickCof(true);
        if (q.t === 'cofounder' && /^n$/i.test(e.key)) pickCof(false);
      }
    }
    document.addEventListener('keydown', onKey);
    return function () { document.removeEventListener('keydown', onKey); };
  });

  function reviewValue(q) {
    if (q.t === 'check') return q.o.filter(function (o) { return ans[o[0]]; }).map(function (o) { return o[1]; }).join(', ') || 'None selected';
    if (q.t === 'cofounder') return cof.has ? cof.name + ' | ' + cof.li : 'Solo';
    return ans[q.k] || 'Not answered';
  }

  var first = (ans.name.split(' ')[0]) || 'Founder';
  var link = 'https://nocapvc.in/apply?ref=' + myCode;

  if (success) {
    var wa = 'I just applied to NoCap VC, which reads founder applications and introduces the strongest to investors who fit. Apply here: ' + link;
    return (
      <div className="nc">
        <Frame tabLabel="Back to home" tabTo="/" tabIcon="←" closeTo="/" />
        <div className="pbar" aria-hidden="true"><i style={{ width: '100%' }} /></div>
        <main className="pgf">
          <div className="no" aria-hidden="true">✓</div>
          <div id="stage">
            <div className="q">
              <div className="nsec">Received</div>
              <h1>Thank you, {first}.</h1>
              <p className="intro">A person at NoCap VC will read your application. If it clears our bar, we may introduce you to investors whose mandate fits.</p>
              <div className="nrev" style={{ maxWidth: 'calc(420*var(--u))' }}>
                <div style={{ gridTemplateColumns: '1fr auto' }}>
                  <span style={{ color: 'inherit', wordBreak: 'break-all' }}>{link}</span>
                  <button type="button" onClick={function () {
                    navigator.clipboard.writeText(link).catch(function () {});
                    setCopied(true); setTimeout(function () { setCopied(false); }, 2000);
                  }}>{copied ? 'Copied' : 'Copy link'}</button>
                </div>
              </div>
              <p className="note">Know a founder who should apply? Share your link.</p>
              <div className="btns">
                <a className="nbtn" href={'https://wa.me/?text=' + encodeURIComponent(wa)} target="_blank" rel="noreferrer"><span>Share on WhatsApp</span><span aria-hidden="true">→</span></a>
                <Link className="nbtn o" to="/"><span>Back to home</span><span aria-hidden="true">→</span></Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  var body, noText;
  if (i < 0) {
    noText = '→';
    body = (
      <div className={'q' + (dir < 0 ? ' back' : '')} key="intro">
        <div className="nsec">Apply</div>
        <h1>Tell us what you are building.</h1>
        <p className="intro">Answer one question at a time. Be honest and specific. A person reads what you write.</p>
      </div>
    );
  } else if (i >= N) {
    noText = '✓';
    body = (
      <div className={'q' + (dir < 0 ? ' back' : '')} key="review">
        <div className="nsec">Review</div>
        <h2>One last look.</h2>
        <div className="nrev">
          {Q.map(function (q, j) {
            var v = reviewValue(q);
            return (
              <div key={q.k}>
                <span>{q.t === 'cofounder' ? 'Co-founder' : q.l}</span>
                <span>{v.length > 140 ? v.slice(0, 140) + '…' : v}</span>
                <button type="button" onClick={function () { setDir(-1); setI(j); }}>Edit</button>
              </div>
            );
          })}
        </div>
        <p className="note">A person at NoCap VC reads your application. If it clears our bar, we may introduce you to investors whose mandate fits.</p>
        <div className="err" role="alert">{err}</div>
      </div>
    );
  } else {
    var q = Q[i];
    noText = pad(i + 1) + ':';
    var inner = null;
    if (q.t === 'text' || q.t === 'email' || q.t === 'tel' || q.t === 'url') {
      inner = <input ref={fieldRef} className="field" type={q.t} placeholder={q.ph} value={ans[q.k]} onChange={function (e) { set(q.k, e.target.value); }} autoComplete="off" aria-label={q.l} />;
    } else if (q.t === 'area') {
      var v = ans[q.k];
      inner = (
        <>
          <textarea ref={fieldRef} className="field" rows={3} maxLength={q.max} placeholder={q.ph} value={v} onChange={function (e) { set(q.k, e.target.value); }} aria-label={q.l} />
          <div className={'cc' + (v.length > q.max * 0.88 ? ' warn' : '')}><span>Shift + Enter for a new line</span><span>{v.length} / {q.max}</span></div>
        </>
      );
    } else if (q.t === 'radio') {
      inner = (
        <div className={'opts' + (q.two ? ' two' : '')} role="radiogroup" aria-label={q.l}>
          {q.o.map(function (o, j) {
            return <button type="button" key={o[0]} className="nopt" role="radio" aria-checked={ans[q.k] === o[0]} onClick={function () { pickRadio(q, o[0]); }}><span className="k">{String.fromCharCode(65 + j)}</span>{o[1]}</button>;
          })}
        </div>
      );
    } else if (q.t === 'check') {
      inner = (
        <div className="opts" role="group" aria-label={q.l}>
          {q.o.map(function (o, j) {
            return <button type="button" key={o[0]} className="nopt" role="checkbox" aria-checked={!!ans[o[0]]} onClick={function () { toggle(o[0]); }}><span className="k">{String.fromCharCode(65 + j)}</span>{o[1]}</button>;
          })}
        </div>
      );
    } else if (q.t === 'cofounder') {
      inner = (
        <>
          <div className="opts" style={{ maxWidth: 360 }} role="radiogroup" aria-label={q.l}>
            <button type="button" className="nopt" role="radio" aria-checked={cof.set && cof.has} onClick={function () { pickCof(true); }}><span className="k">Y</span>Yes</button>
            <button type="button" className="nopt" role="radio" aria-checked={cof.set && !cof.has} onClick={function () { pickCof(false); }}><span className="k">N</span>No</button>
          </div>
          {cof.has ? (
            <div className="pair">
              <div><label htmlFor="cn">Co-founder Name</label><input ref={fieldRef} id="cn" className="field" placeholder="Full name" value={cof.name} onChange={function (e) { var val = e.target.value; setCof(function (c) { return Object.assign({}, c, { name: val }); }); }} /></div>
              <div><label htmlFor="cl">Co-founder LinkedIn</label><input id="cl" className="field" type="url" placeholder="https://linkedin.com/in/..." value={cof.li} onChange={function (e) { var val = e.target.value; setCof(function (c) { return Object.assign({}, c, { li: val }); }); }} /></div>
            </div>
          ) : null}
        </>
      );
    }
    body = (
      <div className={'q' + (dir < 0 ? ' back' : '')} key={q.k}>
        <div className="nsec">{pad(SECTIONS.indexOf(q.s) + 1)} · {q.s} <b>{pad(i + 1)} / {pad(N)}</b></div>
        <h2>{q.l}{q.req ? <span className="req" aria-hidden="true"> *</span> : null}</h2>
        {q.h ? <p className="hint">{q.h}</p> : null}
        <div className="ans">{inner}</div>
        <div className="err" role="alert">{err}</div>
      </div>
    );
  }

  var progress = i < 0 ? 0 : i >= N ? 100 : (i / N) * 100;
  var isArea = i >= 0 && i < N && Q[i].t === 'area';

  return (
    <div className="nc">
      <Frame tabLabel="Back to home" tabTo="/" tabIcon="←" closeTo="/" />
      <div className="pbar" aria-hidden="true"><i style={{ width: progress + '%' }} /></div>
      <main className="pgf">
        <div className="no" aria-hidden="true">{noText}</div>
        <div id="stage" aria-live="polite">{body}</div>
      </main>
      <footer className="nav">
        <span className="count">{i < 0 ? '' : i >= N ? 'REVIEW' : pad(i + 1) + ' / ' + pad(N)}</span>
        <span className="kbd">{i >= N ? '' : isArea ? 'Enter ↵ to continue' : 'press Enter ↵'}</span>
        <button type="button" className="nbtn o" onClick={back} style={{ visibility: i < 0 ? 'hidden' : 'visible' }}><span>Back</span><span aria-hidden="true">←</span></button>
        <button type="button" className="nbtn" onClick={onNext} disabled={loading}>
          <span>{i < 0 ? 'Start →' : i >= N ? (loading ? 'Sending…' : 'Send to NoCap VC') : i === N - 1 ? 'Review →' : 'Continue →'}</span>
        </button>
      </footer>
    </div>
  );
}
