/* Progressive Web App wiring: service worker + "install app" prompt capture. */
export const registerServiceWorker = () => {
  // Keep the install prompt so the Download section can offer "Install as an app".
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    (window as any).__w3bInstall = e;
    window.dispatchEvent(new Event('w3b:installable'));
  });
  window.addEventListener('appinstalled', () => { (window as any).__w3bInstall = null; window.dispatchEvent(new Event('w3b:installable')); });

  if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${process.env.PUBLIC_URL || ''}/sw.js`).catch(() => { /* offline support is optional */ });
  });
};
