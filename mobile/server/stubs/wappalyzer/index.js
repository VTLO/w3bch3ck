// Android stub: Wappalyzer drives a headless browser, which cannot run inside the app.
const unsupported = require('../../w3b-unsupported');
module.exports = class Wappalyzer {
  async init() { throw unsupported(); }
  async open() { throw unsupported(); }
  async destroy() {}
};
