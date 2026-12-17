import { useEffect, useState } from 'react';
import {
  guideSeen, markGuideSeen, isNativeApp, isInstalledApp,
  getServerSetting, setServerSetting, normaliseServer,
} from 'utils/runtime';
import Icon from 'components/fx/Icon';

const STEPS = [
  { icon: 'radar', title: 'Welcome to w3bch3ck', body: 'An all-in-one scanner that reveals what any website exposes: DNS, TLS, headers, ports, trackers, performance and more — in one pass.' },
  { icon: 'dns', title: 'Enter an address', body: 'Type a URL, domain or IP address in the scan bar and press Analyze. The https:// prefix is added for you.' },
  { icon: 'stack', title: 'Read the results', body: 'Each check fills its own card as soon as it finishes. Use the filters to focus on a category, and open any card to view or download the raw data.' },
  { icon: 'phone', title: 'Connect & install', body: '' },
];

/** Short onboarding shown on first launch (and from the menu). The last step sets the API server. */
const LaunchGuide = () => {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [server, setServer] = useState(getServerSetting());
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!guideSeen()) { setStep(0); setOpen(true); }
    const show = () => { setStep(0); setServer(getServerSetting()); setOpen(true); };
    window.addEventListener('w3b:guide', show);
    return () => window.removeEventListener('w3b:guide', show);
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') finish(); if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') setStep(s => Math.max(0, s - 1)); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });

  const finish = () => {
    if (server && !normaliseServer(server)) { setStep(3); setErr('That server address is not valid.'); return; }
    setServerSetting(server); markGuideSeen(); setOpen(false); setErr('');
  };
  const next = () => (step < STEPS.length - 1 ? setStep(step + 1) : finish());
  if (!open) return null;

  const s = STEPS[step];
  const native = isNativeApp();
  return (
    <div className="w3-guide" role="dialog" aria-modal="true" aria-labelledby="w3-guide-t">
      <div className="panel">
        <div className="bar" aria-hidden="true"><i style={{ width: `${(step + 1) * 100 / STEPS.length}%` }} /></div>
        <div className="volet" key={step}>
          <span className="fxn">Guide · {step + 1}/{STEPS.length}</span>
          <div className="gi"><Icon name={s.icon} size={72} /></div>
          <h2 id="w3-guide-t">{s.title}</h2>
          {step < 3 && <p>{s.body}</p>}
          {step === 3 && (
            <>
              <p>
                Scans run on a w3bch3ck server (the API). {native
                  ? 'This Android app has its own built-in server, so it works without a computer. Leave the field empty to use it, or enter another w3bch3ck server (e.g. the universal web app on your computer) to run the browser-based checks — screenshot and tech stack — there.'
                  : 'In a browser, the server hosting this page is used by default — leave the field empty unless you want another instance.'}
              </p>
              <label className="fld">
                <span>API server (optional)</span>
                <input value={server} onChange={e => { setServer(e.target.value); setErr(''); }} placeholder="https://w3bch3ck.example.com" inputMode="url" autoCapitalize="off" spellCheck={false} />
              </label>
              {server && normaliseServer(server) && <small className="mut">Requests go to <code>{normaliseServer(server)}</code></small>}
              {err && <small className="err">{err}</small>}
              {!isInstalledApp() && <p className="sm mut">Tip: install w3bch3ck as an app from your browser menu (“Install app”), or grab the Android APK in the Download section.</p>}
            </>
          )}
        </div>
        <div className="nav">
          <button className="btn m" onClick={finish}>Skip</button>
          <span className="dots" aria-hidden="true">{STEPS.map((_, i) => <i key={i} className={i === step ? 'on' : ''} />)}</span>
          <div className="r">
            {step > 0 && <button className="btn m" onClick={() => setStep(step - 1)}>Back</button>}
            <button className="btn p" onClick={next}>{step === STEPS.length - 1 ? 'Start scanning' : 'Next'}</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LaunchGuide;
