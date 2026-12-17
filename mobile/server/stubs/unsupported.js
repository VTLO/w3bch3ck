// Shared by the stub packages that replace desktop-browser dependencies in the Android build.
const MESSAGE = 'Not available in the Android app: this check needs a desktop browser engine. '
  + 'Run the universal web app on a computer for it.';
module.exports = () => { const e = new Error(MESSAGE); e.code = 'W3B_UNSUPPORTED'; return e; };
