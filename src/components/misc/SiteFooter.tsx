import { useState } from 'react';
import Icon from 'components/fx/Icon';
import { DOWNLOADS, REPO_URL, openGuide } from 'utils/runtime';

const SECTIONS: { t: string; items: [string, string][] }[] = [
  { t: 'About', items: [['About w3bch3ck', '/about'], ['API documentation', '/about#api-documentation'], ['License (MIT)', `${REPO_URL}/blob/main/LICENSE`]] },
  { t: 'Downloads', items: [['Android APK', DOWNLOADS.apk], ['Universal web app', DOWNLOADS.web], ['All releases', `${REPO_URL}/releases`]] },
  { t: 'Quick links', items: [['Scan a website', '#scan'], ['Report an issue', `${REPO_URL}/issues`], ['Source code', REPO_URL]] },
];

/** Accordion footer: each section unfolds with the VTLOBIBL3 "volet" flip. */
const SiteFooter = () => {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <footer className="w3-foot">
      <div className="in">
        {SECTIONS.map((s, i) => (
          <div className="acc" key={s.t}>
            <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              <span>{s.t}</span><b aria-hidden="true">{open === i ? '−' : '+'}</b>
            </button>
            {open === i && (
              <ul className="volet">
                {s.items.map(([l, h]) => <li key={l}><a href={h} {...(h.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>{l}</a></li>)}
              </ul>
            )}
          </div>
        ))}
        <div className="social">
          <a href={REPO_URL} target="_blank" rel="noreferrer" aria-label="GitHub"><Icon name="github" size={40} /></a>
          <button onClick={() => openGuide()} aria-label="Launch guide"><Icon name="radar" size={40} /></button>
        </div>
        <p className="legal">© {new Date().getFullYear()} VTLO · w3bch3ck is free software under the MIT license.</p>
      </div>
    </footer>
  );
};

export default SiteFooter;
