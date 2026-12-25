import { Link } from 'react-router-dom';
import Shell, { Block, DM_URL } from './Shell';
import jobs from './jobs';

/*
  Investors, Jobs and About.
  VERIFY before launch: every statement about process, and consent from each company before any role is listed.
  No investor mandate form yet: it needs a destination (sheet or inbox). Until then the CTA is an Instagram DM.
*/

function Row({ k, children }) {
  return <div className="rw"><div className="k">{k}</div><div className="v">{children}</div></div>;
}
function Btn({ href, to, children, o }) {
  var c = 'nbtn' + (o ? ' o' : '');
  var inner = [<span key="a">{children}</span>, <span key="b" aria-hidden="true">→</span>];
  return to ? <Link className={c} to={to}>{inner}</Link> : <a className={c} href={href} target="_blank" rel="noreferrer">{inner}</a>;
}

export function Investors() {
  return (
    <Shell title={['Founders worth', 'your attention.']} lead={['For investors:', 'A short list, matched to your mandate.']}>
      <Block n="1" title="What you get" rows={[
        <Row k="Brief:" key="a"><p className="eth">Founders in deeptech, AI and consumer, read by a person and introduced only when they fit what you back.</p></Row>,
        <Row k="Fit:" key="b"><p className="eth">Tell us your stage, cheque size, sectors and what you pass on. We send fewer introductions, and better ones.</p></Row>,
      ]} />
      <Block n="2" title="How it works" rows={[
        ['Share your mandate.', 'Stage, size, sectors, geography.'],
        ['We match.', 'Only founders who fit it.'],
        ['You decide.', 'Take the intro or pass. No obligation.'],
      ].map(function (s, i) {
        return <div className="rw num" key={s[0]}>{i === 0 ? <div className="k">Steps:</div> : null}<div className="w">{s[0]}</div><div className="d">{s[1]}</div><i className="dotr" /></div>;
      })} />
      <Block n="3" title="Talk to us" rows={[
        <Row k="Start:" key="a">
          <p className="eth">We introduce; we don't invest. Message us and we will set up a short call to understand your mandate.</p>
          <div className="btns"><Btn href={DM_URL}>Message NoCap VC</Btn></div>
        </Row>,
      ]} />
    </Shell>
  );
}

export function Jobs() {
  var has = jobs.length > 0;
  return (
    <Shell title={['Join a team', 'from day one.']} lead={['Open roles:', 'At early-stage companies in our network.']}>
      <Block n="1" title="Open roles" rows={has ? jobs.map(function (j) {
        return (
          <Row k={j.company + ':'} key={j.company + j.role}>
            <p className="eth">{j.role} · {j.location}</p>
            <p className="note">{j.about}</p>
            <div className="btns"><Btn href={j.apply}>Apply</Btn></div>
          </Row>
        );
      }) : [
        <Row k="Now:" key="e"><p className="eth">New roles are being added. Check back soon.</p></Row>,
      ]} />
      <Block n="2" title="Hiring?" rows={[
        <Row k="List a role:" key="a">
          <p className="eth">Building an early-stage team? Tell us about the role and we will list it once you have confirmed the details.</p>
          <div className="btns"><Btn href={DM_URL}>List a role</Btn></div>
        </Row>,
      ]} />
    </Shell>
  );
}

export function About() {
  return (
    <Shell title={['We read.', 'We introduce.']} lead={['About:', 'Founders who made their own way. We make the introduction.']}>
      <Block n="1" title="Who we are" rows={[
        <Row k="NoCap VC:" key="a"><p className="eth">We read founder applications and introduce the strongest to investors whose mandates fit, with our name on the introduction. We do not invest ourselves.</p></Row>,
        <Row k="Community:" key="b"><p className="eth">Founders and builders follow us on Instagram at @nocapvc, where we share founder stories and what we learn.</p></Row>,
      ]} />
      <Block n="2" title="What we look for" rows={[
        ['Proof you build.', 'Something shipped, sold or working.'],
        ['An unusual insight.', 'What you see that others do not.'],
        ['Speed.', 'From decision to result.'],
      ].map(function (s, i) {
        return <div className="rw num" key={s[0]}>{i === 0 ? <div className="k">Traits:</div> : null}<div className="w">{s[0]}</div><div className="d">{s[1]}</div><i className="dotr" /></div>;
      })} />
      <Block n="3" title="Start here" rows={[
        <Row k="Apply:" key="a"><div className="btns"><Btn to="/apply">Apply as a founder</Btn><Btn to="/investors" o>For investors</Btn></div></Row>,
      ]} />
    </Shell>
  );
}
