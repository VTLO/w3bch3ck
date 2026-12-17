/* Runtime settings shared by the web app, the installed PWA and the Android app. */

const API_KEY = 'w3b.api';
const GUIDE_KEY = 'w3b.guide.v1';

export const REPO_URL = 'https://github.com/VTLO/w3bch3ck';
export const RELEASES_URL = `${REPO_URL}/releases/latest`;
export const DOWNLOADS = {
  apk: `${REPO_URL}/releases/latest/download/w3bch3ck-android.apk`,
  web: `${REPO_URL}/releases/latest/download/w3bch3ck-web.zip`,
};

const store = {
  get: (k: string) => { try { return window.localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string | null) => {
    try { v === null ? window.localStorage.removeItem(k) : window.localStorage.setItem(k, v); } catch { /* private mode */ }
  },
};

/** True when running inside the Android (Capacitor) shell. */
export const isNativeApp = (): boolean => {
  const cap = (window as any).Capacitor;
  return !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
};

/** True when launched as an installed app (PWA standalone window or native shell). */
export const isInstalledApp = (): boolean =>
  isNativeApp() || window.matchMedia?.('(display-mode: standalone)').matches || (navigator as any).standalone === true;

/** Turns "myserver:3000" or "https://host/" into "https://host/api". */
export const normaliseServer = (input: string): string => {
  let v = input.trim();
  if (!v) return '';
  if (!/^https?:\/\//i.test(v)) v = `http${/^(localhost|127\.|10\.|192\.168\.)/.test(v) ? '' : 's'}://${v}`;
  try {
    const u = new URL(v);
    const p = u.pathname.replace(/\/+$/, '');
    return `${u.origin}${p && p !== '' ? p : '/api'}`;
  } catch { return ''; }
};

export const getServerSetting = (): string => store.get(API_KEY) || '';
export const setServerSetting = (v: string) => store.set(API_KEY, v ? normaliseServer(v) : null);

/** Port of the w3bch3ck server embedded in the Android app (listens on 127.0.0.1 only). */
export const BUILTIN_API = 'http://127.0.0.1:38517/api';

/** True when the Android app scans with its built-in server (no other server was set). */
export const usesBuiltinEngine = (): boolean =>
  isNativeApp() && !getServerSetting() && !process.env.REACT_APP_API_ENDPOINT;

/** Base URL of the w3bch3ck API that performs the checks. */
export const getApiBase = (): string =>
  getServerSetting() || process.env.REACT_APP_API_ENDPOINT || (isNativeApp() ? BUILTIN_API : '/api');

let engineReady = false;
/** Resolves once the built-in server answers (it needs a few seconds after the first launch). */
export const waitForEngine = async (timeoutMs = 30000): Promise<boolean> => {
  if (engineReady || !usesBuiltinEngine()) return true;
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    try {
      const r = await fetch(`${BUILTIN_API}/health`, { cache: 'no-store' });
      if (r.ok) { engineReady = true; return true; }
    } catch { /* not listening yet */ }
    await new Promise(res => setTimeout(res, 500));
  }
  return false;
};

export const guideSeen = (): boolean => store.get(GUIDE_KEY) === 'done';
export const markGuideSeen = () => store.set(GUIDE_KEY, 'done');
export const openGuide = () => window.dispatchEvent(new Event('w3b:guide'));
