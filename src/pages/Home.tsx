import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { useNavigate, NavigateOptions } from 'react-router-dom';

import TopBar from 'components/misc/TopBar';
import SiteFooter from 'components/misc/SiteFooter';
import FxScene from 'components/fx/FxScene';
import Icon from 'components/fx/Icon';
import { revealAll, ripple, wavePath } from 'components/fx/engine';
import docs from 'utils/docs';
import { determineAddressType } from 'utils/address-type-checker';
import { DOWNLOADS, REPO_URL, needsServer, openGuide } from 'utils/runtime';
import 'styles/home.css';

type Img = 'network' | 'shield' | 'speed' | 'privacy';
interface Category {
  id: string; img: Img; fx: 'blinds' | 'shutter' | 'accordion' | 'scan';
  title: string; sub: string; cards: [string, string][]; readouts: string[]; caption: string;
}

const CATEGORIES: Category[] = [
  { id: 'network', img: 'network', fx: 'blinds', title: 'Network & DNS', sub: 'Map the infrastructure hiding behind a domain name.',
    cards: [['dns', 'DNS, DNSSEC & TXT records resolved and validated'], ['pin', 'Server location, IP address and hosting provider'], ['port', 'Open ports, trace route and associated host names']],
    readouts: ['A 93.184.216.34', 'MX ✓', 'DNSSEC ✓', 'TTL 3600', 'AS15133'],
    caption: 'Network checks follow every record and hop from the domain to the machine that answers, so forgotten sub-domains, exposed ports and mis-configured name servers surface immediately.' },
  { id: 'security', img: 'shield', fx: 'shutter', title: 'Security posture', sub: 'Measure how well a site defends itself and its visitors.',
    cards: [['lock', 'SSL certificate chain, TLS versions and cipher suites'], ['shield', 'HTTP security headers, HSTS and firewall / WAF detection'], ['alert', 'Malware, phishing and block-list reputation lookups']],
    readouts: ['TLS 1.3', 'HSTS ✓', 'WAF detected', 'CSP missing', 'Grade A'],
    caption: 'Security checks grade the encryption, headers and protections in place, and cross-reference threat feeds so you can fix weak spots before someone else finds them.' },
  { id: 'performance', img: 'speed', fx: 'accordion', title: 'Performance & reach', sub: 'Speed, availability and footprint at a glance.',
    cards: [['gauge', 'Lighthouse quality, accessibility and SEO scores'], ['route', 'Redirect chain, status code and response time'], ['leaf', 'Carbon footprint and global traffic rank']],
    readouts: ['200 OK', 'LCP 1.2 s', '3 redirects', '0.12 g CO₂', 'Top 5k'],
    caption: 'Performance checks show how fast and how far a site reaches, from the first redirect to the final paint, including the energy each visit costs.' },
  { id: 'privacy', img: 'privacy', fx: 'scan', title: 'Privacy & content', sub: 'What the site says about itself — and about you.',
    cards: [['cookie', 'Cookies, trackers and third-party requests'], ['tag', 'Social tags, robots.txt, sitemap and security.txt'], ['stack', 'Technology stack and archived history']],
    readouts: ['14 cookies', '3 trackers', 'robots.txt ✓', 'React · Nginx', 'Since 2004'],
    caption: 'Content checks read the public metadata, cookies and technology fingerprints a site exposes, and look back through archives to show how it changed over time.' },
];

const DL = [
  { k: 'Android · APK', t: 'w3bch3ck for Android', d: 'Sideload on any Android 6+ device. Connect it to your w3bch3ck server in the launch guide.', h: DOWNLOADS.apk, icon: 'phone' },
  { k: 'Windows · macOS · Linux', t: 'Universal web app', d: 'Self-contained bundle: unzip, run start.cmd or start.sh (Node.js 18+), then install it from your browser as an app.', h: DOWNLOADS.web, icon: 'desktop' },
  { k: 'Docker', t: 'Container image', d: 'docker run -p 3000:3000 ghcr.io/vtlo/w3bch3ck', h: `${REPO_URL}/pkgs/container/w3bch3ck`, icon: 'box' },
  { k: 'Source', t: 'Source code', d: 'Build, audit or deploy your own instance (Netlify, Vercel, AWS, bare metal).', h: REPO_URL, icon: 'code' },
];

const Home = (): JSX.Element => {
  const [userInput, setUserInput] = useState('');
  const [errorMsg, setErrMsg] = useState('');
  const [installEvt, setInstallEvt] = useState<any>((window as any).__w3bInstall || null);
  const btn = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();

  useEffect(() => revealAll(), []);
  useEffect(() => {
    const on = () => setInstallEvt((window as any).__w3bInstall || null);
    window.addEventListener('w3b:installable', on);
    return () => window.removeEventListener('w3b:installable', on);
  }, []);

  /* Check is valid address, either show err or redirect to results page */
  const submit = () => {
    if (btn.current) ripple(btn.current);
    let address = userInput.endsWith('/') ? userInput.slice(0, -1) : userInput;
    const addressType = determineAddressType(address);
    if (addressType === 'empt') {
      setErrMsg('Enter a URL, domain or IP address');
    } else if (addressType === 'err') {
      setErrMsg('Must be a valid URL, IPv4 or IPv6 address');
    } else if (needsServer()) {
      setErrMsg('Set your w3bch3ck server first'); openGuide();
    } else {
      if (addressType === 'url' && !/^https?:\/\//i.test(address)) address = 'https://' + address;
      const resultRouteParams: NavigateOptions = { state: { address, addressType } };
      setTimeout(() => navigate(`/results/${encodeURIComponent(address)}`, resultRouteParams), 350);
    }
  };

  const inputChange = (event: ChangeEvent<HTMLInputElement>) => {
    setUserInput(event.target.value);
    if (!['err', 'empt'].includes(determineAddressType(event.target.value))) setErrMsg('');
  };
  const formSubmitEvent = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); submit(); };
  const install = async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; (window as any).__w3bInstall = null; setInstallEvt(null); };

  return (
    <div className="w3">
      <TopBar />

      {/* Hero banner */}
      <FxScene kind="explode" img="radar" className="hero" opacity={.75} id="scan">
        <div className="in">
          <p className="kicker">Website intelligence · OSINT</p>
          <h1>w3bch3ck<br /><span>Website radar</span></h1>
          <p className="sub">Detect the unseen. One scan reveals what any website exposes.</p>
          <form className="scan" onSubmit={formSubmitEvent}>
            <label htmlFor="user-input" className="sr">Enter a URL</label>
            <input id="user-input" value={userInput} onChange={inputChange} placeholder="e.g. https://duck.com" autoCapitalize="off" spellCheck={false} inputMode="url" />
            <button ref={btn} className="btn p">Analyze</button>
          </form>
          {errorMsg && <p className="err" role="alert">{errorMsg}</p>}
          <span className="hint">Scroll ↓</span>
        </div>
      </FxScene>

      <nav className="crumbs in" aria-label="Breadcrumb"><a href="/">‹ Tools</a><span>/</span><span>Website scanner</span></nav>

      {/* Intro */}
      <section className="intro in rv">
        <h2 className="ct">Detect invisible exposures for a stronger defence</h2>
        <p>w3bch3ck sends a fleet of lightweight probes at a website and listens to everything that comes back: records, certificates, headers, cookies, ports and fingerprints. Like a radar, it turns faint signals into a precise picture — position, protection and behaviour — without touching anything it should not.</p>
        <p>From a quick sanity check to a full OSINT review, the same scan serves developers, security teams and curious minds, and runs entirely on infrastructure you control.</p>
      </section>

      {/* Applications */}
      <h2 className="ct in rv" id="checks">What w3bch3ck inspects</h2>
      {CATEGORIES.map(c => (
        <article key={c.id} className="cat" id={c.id}>
          <FxScene kind={c.fx} img={c.img} className="band" opacity={.8}>
            <div className="in">
              <h3>{c.title}</h3>
              <p>{c.sub}</p>
              <a className="pill" href="/about">See the checks</a>
            </div>
          </FxScene>
          <div className="in">
            <div className="cards">
              {c.cards.map(([icon, text], i) => (
                <div className="fcard rv" key={i} style={{ transitionDelay: `${i * 90}ms` }}><Icon name={icon} /><p>{text}</p></div>
              ))}
            </div>
            <div className="tele rv" style={{ backgroundImage: `url(/fx/${c.img}.svg)` }} aria-hidden="true">
              <div className="sweep" />
              {c.readouts.map((r, i) => (
                <span key={r} className="readout" style={{ left: `${8 + (i * 19) % 80}%`, top: `${14 + (i * 37) % 62}%`, animationDelay: `${i * .6}s` }}>{r}</span>
              ))}
            </div>
            <p className="caption rv">{c.caption}</p>
          </div>
        </article>
      ))}

      {/* All checks */}
      <section className="in all rv">
        <h2 className="ct">{docs.length}+ checks in a single pass</h2>
        <ul>{docs.map(d => <li key={d.title}>{d.title}</li>)}</ul>
        <svg className="wave" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength={1} d={wavePath()} /></svg>
      </section>

      {/* Downloads */}
      <section className="in dl" id="download">
        <h2 className="ct rv">Download</h2>
        <div className="rows">
          {DL.map(d => (
            <a key={d.k} className="row rv" href={d.h} target="_blank" rel="noreferrer">
              <Icon name={d.icon} size={44} ring={false} />
              <div><small>{d.k}</small><b>{d.t}</b><span>{d.d}</span></div>
              <i aria-hidden="true">↓</i>
            </a>
          ))}
          {installEvt && (
            <button className="row rv on" onClick={install}>
              <Icon name="desktop" size={44} ring={false} />
              <div><small>This device</small><b>Install as an app</b><span>Adds w3bch3ck to your desktop or home screen, with its own window.</span></div>
              <i aria-hidden="true">＋</i>
            </button>
          )}
        </div>
      </section>

      {/* Related */}
      <h2 className="ct in rv">Related links</h2>
      <section className="in">
        <div className="related rv" style={{ '--rel-img': 'url(/fx/network.svg)' } as React.CSSProperties}>
          <small>Self-hosting</small>
          <p>Run your own private w3bch3ck instance with Docker, Netlify or Vercel, then point the Android and desktop apps at it.</p>
        </div>
        <div className="ctas">
          <a className="btn p" href="/about#api-documentation">API documentation</a>
          <button className="btn m" onClick={() => openGuide()}>Open the launch guide</button>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
};

export default Home;
