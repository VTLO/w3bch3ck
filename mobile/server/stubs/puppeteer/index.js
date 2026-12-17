// Android stub: headless Chromium cannot run inside the app.
const unsupported = require('../../w3b-unsupported');
module.exports = { launch: async () => { throw unsupported(); } };
