import { useEffect, useState } from 'react';
import { openGuide, REPO_URL } from 'utils/runtime';

const LINKS: [string, string][] = [['#scan', 'Scan a website'], ['#checks', 'What it inspects'], ['#download', 'Download'], ['/about', 'About & API']];

/** Fixed header with letter-spaced wordmark, blur-on-scroll and a fold-down full-screen menu. */
const TopBar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('keydown', esc); };
  }, []);
  return (
    <>
      <header className={`w3-top${scrolled ? ' sc' : ''}`}>
        <a className="wm" href="/"><img src="/logo.svg" alt="" width="26" height="26" />W3BCH3CK</a>
        <nav className="w3-top-links" aria-label="Main">
          {LINKS.map(([h, l]) => <a key={h} href={h}>{l}</a>)}
        </nav>
        <button className="mb" aria-expanded={open} aria-controls="w3-menu" onClick={() => setOpen(true)}>Menu</button>
      </header>
      {open && (
        <div className="w3-menu" id="w3-menu" role="dialog" aria-modal="true" aria-label="Menu" onClick={e => (e.target as HTMLElement).closest('a,button.lnk') && setOpen(false)}>
          <div className="mf" aria-hidden="true" style={{ '--mf-img': 'url(/fx/radar.svg)' } as React.CSSProperties}><i /><i /><i /><i /><i /><i /></div>
          <button className="mclose" onClick={() => setOpen(false)}>Close</button>
          <div className="links">
            {LINKS.map(([h, l]) => <a key={h} href={h}>{l}</a>)}
            <button className="lnk" onClick={() => openGuide()}>Launch guide</button>
            <a href={REPO_URL} target="_blank" rel="noreferrer">Source on GitHub</a>
          </div>
          <small>w3bch3ck — open-source website intelligence. Every check runs on your own server.</small>
        </div>
      )}
    </>
  );
};

export default TopBar;
