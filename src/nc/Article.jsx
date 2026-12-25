import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getPostBySlug, posts } from '../blog/BlogData';
import ByajReviewWidget from '../components/ByajReviewWidget';
import Shell, { Block } from './Shell';
import { DEFAULT_TITLE } from './Insights';

function Faq({ q, a }) {
  var [open, setOpen] = useState(false);
  return (
    <div className="ar-faq">
      <button type="button" aria-expanded={open} onClick={function () { setOpen(!open); }}><span>{q}</span><span aria-hidden="true">{open ? '−' : '+'}</span></button>
      {open ? <p>{a}</p> : null}
    </div>
  );
}

export default function Article() {
  var { slug } = useParams();
  var navigate = useNavigate();
  var post = getPostBySlug(slug);

  useEffect(function () {
    if (!post) { navigate('/blog', { replace: true }); return; }
    window.scrollTo(0, 0);
    document.title = post.title + ' | NoCap VC';
    var meta = document.querySelector('meta[name="description"]');
    var prev = meta ? meta.getAttribute('content') : null;
    if (meta) meta.setAttribute('content', post.excerpt);
    var script = null;
    if (post.faqs && post.faqs.length) {
      script = document.createElement('script');
      script.id = 'faq-schema';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: post.faqs.map(function (f) { return { '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }; }),
      });
      document.head.appendChild(script);
    }
    return function () {
      document.title = DEFAULT_TITLE;
      if (meta && prev !== null) meta.setAttribute('content', prev);
      if (script && script.parentNode) script.parentNode.removeChild(script);
    };
  }, [slug, post, navigate]);

  if (!post) return null;
  var related = posts.filter(function (p) { return p.slug !== post.slug; }).slice(0, 3);

  return (
    <Shell>
      <header className="ar-head">
        <Link className="ar-back" to="/blog"><span aria-hidden="true">←</span> Insights</Link>
        <p className="ar-cat">{post.categoryLabel}</p>
        <h1>{post.title}</h1>
        <p className="ar-ex">{post.excerpt}</p>
        <p className="ar-meta">
          By {post.author || 'NoCap VC Research'} · {post.date} · {post.readTime}
          {post.linkedinUrl ? <> · <a href={post.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a></> : null}
        </p>
      </header>
      <article className="ar-body bp-body" dangerouslySetInnerHTML={{ __html: post.content }} />
      {post.faqs && post.faqs.length ? (
        <Block n="2" title="Questions" rows={post.faqs.map(function (f, i) { return <Faq key={i} q={f.q} a={f.a} />; })} />
      ) : null}
      {post.surveyUrl ? (
        <div className="ar-pad"><p className="note">If you liked the idea, please fill the survey. It takes 2 minutes.</p>
          <a className="nbtn" href={post.surveyUrl} target="_blank" rel="noopener noreferrer"><span>Fill the survey</span><span aria-hidden="true">→</span></a></div>
      ) : null}
      {post.reviewWidget === 'byaj' ? <div className="ar-pad ar-widget"><ByajReviewWidget /></div> : null}
      {!post.hideCta ? (
        <div className="ar-pad ar-cta"><p className="eth">Building something early?</p>
          <Link className="nbtn" to="/apply"><span>Apply as a founder</span><span aria-hidden="true">→</span></Link></div>
      ) : null}
      <Block n={post.faqs && post.faqs.length ? "3" : "2"} title="More to read" rows={related.map(function (r) {
        return <div className="rw" key={r.slug}><div className="k">{r.date}</div><div className="v"><Link className="ix-t" to={'/blog/' + r.slug}>{r.title}</Link><p className="note">{r.categoryLabel} · {r.readTime}</p></div></div>;
      })} />
    </Shell>
  );
}
