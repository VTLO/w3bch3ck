// Shared by the stub packages that replace desktop-browser dependencies in the Android build.
const MESSAGE = 'Not available in the Android app: this check needs a desktop browser engine. '
  + 'Run the universal web app on a computer for it.';
module.exports = (message = MESSAGE) => { const e = new Error(message); e.code = 'W3B_UNSUPPORTED'; return e; };
