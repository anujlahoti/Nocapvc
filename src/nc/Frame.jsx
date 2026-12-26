import { Link } from 'react-router-dom';

/* Fixed frame: lilac and yellow stripes, initials, and the two top-right tabs. */
export default function Frame({ tabLabel, tabTo, tabIcon, onMenu, closeTo }) {
  return (
    <>
      <div className="fr" aria-hidden="true">
        <i className="lv" /><i className="lt" /><i className="ov" /><i className="ot" />
        <b className="n1">N</b><b className="n2">C</b>
      </div>
      <Link className="tab nw" to="/blog"><span>Primary Source</span><i aria-hidden="true" /></Link>
      <Link className="tab ct" to={tabTo}><span>{tabLabel}</span><span aria-hidden="true">{tabIcon}</span></Link>
      {onMenu ? (
        <button className="tab mn" type="button" onClick={onMenu} aria-label="Open menu"><span /></button>
      ) : (
        <Link className="tab mn" to={closeTo} aria-label="Close" style={{ fontSize: 20, lineHeight: 1 }}>×</Link>
      )}
    </>
  );
}
