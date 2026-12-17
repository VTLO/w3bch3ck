// Packages the w3bch3ck server needs at runtime (the UI is compiled into build/).
// Shared by the desktop bundle and the Android embedded server.
const path = require('path');
const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));

const SERVER_DEPS = ['axios', 'cheerio', 'connect-history-api-fallback', 'cors', 'csv-parser', 'dotenv',
  'express', 'express-rate-limit', 'flatted', 'follow-redirects', 'got', 'perf_hooks', 'psl', 'puppeteer',
  'traceroute', 'unzipper', 'url-parse', 'wappalyzer', 'xml2js'];

// Need a desktop browser engine or OS tool: replaced by stubs in the Android build.
const DESKTOP_ONLY = ['puppeteer', 'wappalyzer', 'traceroute'];

const versionOf = d => pkg.dependencies[d] || `^${require(path.join(root, 'node_modules', d, 'package.json')).version}`;
const installedVersion = d => require(path.join(root, 'node_modules', d, 'package.json')).version;
const depsFor = (names) => Object.fromEntries(names.map(d => [d, versionOf(d)]));
// Exact versions the app is developed and tested with. The Android runtime is Node 18,
// and newer releases of some deps (e.g. cheerio 1.x -> undici 7) need Node 20+.
const exactDepsFor = (names) => Object.fromEntries(names.map(d => [d, installedVersion(d)]));

module.exports = { pkg, root, SERVER_DEPS, DESKTOP_ONLY, depsFor, exactDepsFor };
