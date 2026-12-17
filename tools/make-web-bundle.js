// Packages the universal web app: built UI + API server + launchers for Windows, macOS and Linux.
// Run after `yarn build`:  node tools/make-web-bundle.js   →  dist/w3bch3ck-web.zip
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.join(__dirname, '..');
const out = path.join(root, 'dist', 'w3bch3ck-web');
const pkg = require(path.join(root, 'package.json'));
if (!fs.existsSync(path.join(root, 'build', 'index.html'))) { console.error('Run `yarn build` first.'); process.exit(1); }

fs.rmSync(path.join(root, 'dist'), { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ['build', 'api', 'public', 'server.js', 'LICENSE', '.env.example']) fs.cpSync(path.join(root, f), path.join(out, f), { recursive: true });

// Only the packages the server and API need (the UI is already compiled into build/).
const SERVER_DEPS = ['axios', 'cheerio', 'chrome-aws-lambda', 'connect-history-api-fallback', 'cors', 'csv-parser', 'dotenv',
  'express', 'express-rate-limit', 'flatted', 'follow-redirects', 'got', 'perf_hooks', 'psl', 'puppeteer', 'puppeteer-core',
  'traceroute', 'unzipper', 'url-parse', 'wappalyzer', 'xml2js'];
const version = d => pkg.dependencies[d] || `^${require(path.join(root, 'node_modules', d, 'package.json')).version}`;
const slim = {
  name: 'w3bch3ck-web', version: pkg.version, private: true, description: pkg.description, license: pkg.license, author: pkg.author,
  scripts: { start: 'node server.js' }, engines: { node: '>=18' },
  dependencies: Object.fromEntries(SERVER_DEPS.map(d => [d, version(d)])),
};
fs.writeFileSync(path.join(out, 'package.json'), JSON.stringify(slim, null, 2) + '\n');

// chrome-aws-lambda pins an old puppeteer-core peer; the server works with the newer one.
fs.writeFileSync(path.join(out, '.npmrc'), 'legacy-peer-deps=true\nfund=false\naudit=false\n');
fs.writeFileSync(path.join(out, 'start.sh'), `#!/usr/bin/env sh
# w3bch3ck — start the universal web app (macOS / Linux)
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null 2>&1 || { echo "Node.js 18 or newer is required: https://nodejs.org"; exit 1; }
[ -f .env ] || cp .env.example .env
[ -d node_modules ] || npm install --omit=dev --no-audit --no-fund || exit 1
PORT="\${PORT:-3000}"; export PORT
( sleep 3; URL="http://localhost:$PORT"; (xdg-open "$URL" || open "$URL") >/dev/null 2>&1 ) &
exec node server.js
`, { mode: 0o755 });
fs.writeFileSync(path.join(out, 'start.cmd'), [
  '@echo off', 'rem w3bch3ck - start the universal web app (Windows)', 'cd /d "%~dp0"',
  'where node >nul 2>nul || (echo Node.js 18 or newer is required: https://nodejs.org & pause & exit /b 1)',
  'if not exist .env copy .env.example .env >nul',
  'if not exist node_modules (call npm install --omit=dev --no-audit --no-fund || (pause & exit /b 1))',
  'if "%PORT%"=="" set PORT=3000',
  'start "" /b cmd /c "timeout /t 3 >nul & start http://localhost:%PORT%"',
  'node server.js', '',
].join('\r\n'));
fs.writeFileSync(path.join(out, 'README.txt'), `w3bch3ck ${pkg.version} — universal web app
=========================================

Runs on Windows, macOS and Linux. Requires Node.js 18+ (https://nodejs.org).

  Windows : double-click start.cmd
  macOS / Linux : ./start.sh

The first start installs the server packages (a few minutes), then opens
http://localhost:3000 in your browser. To get a desktop app window, use your
browser's "Install w3bch3ck" / "Install app" button (Chrome, Edge, Brave...).

Optional API keys and settings go in .env (see .env.example).
The Android app can use this instance: in its launch guide, enter
http://<this-computer's-IP>:3000

Licensed under the MIT license (see LICENSE).
`);
try {
  execSync('zip -qr w3bch3ck-web.zip w3bch3ck-web', { cwd: path.join(root, 'dist'), stdio: 'inherit' });
  console.log('dist/w3bch3ck-web.zip ready');
} catch { console.log('zip not available: bundle left in dist/w3bch3ck-web'); }
