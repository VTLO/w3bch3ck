// Packages the w3bch3ck server for the Android app's embedded Node.js 18 runtime.
// Output: mobile/build/assets/nodejs-project.zip (bundled into the APK by mobile/node-runtime).
// Run: node tools/make-mobile-server.js   (needs npm + network for the first install)
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { pkg, root, SERVER_DEPS, DESKTOP_ONLY, exactDepsFor } = require('./server-deps');

const build = path.join(root, 'mobile', 'build');
const proj = path.join(build, 'nodejs-project');
const zip = path.join(build, 'assets', 'nodejs-project.zip');

fs.rmSync(proj, { recursive: true, force: true });
fs.mkdirSync(proj, { recursive: true });
fs.mkdirSync(path.dirname(zip), { recursive: true });

for (const f of ['api', 'server.js']) fs.cpSync(path.join(root, f), path.join(proj, f), { recursive: true });
fs.mkdirSync(path.join(proj, 'public'));
for (const f of ['error.html', 'placeholder.html']) fs.copyFileSync(path.join(root, 'public', f), path.join(proj, 'public', f));
fs.copyFileSync(path.join(root, 'mobile', 'server', 'main.js'), path.join(proj, 'main.js'));
fs.copyFileSync(path.join(root, 'mobile', 'server', 'stubs', 'unsupported.js'), path.join(proj, 'w3b-unsupported.js'));

const deps = SERVER_DEPS.filter(d => !DESKTOP_ONLY.includes(d));
fs.writeFileSync(path.join(proj, 'package.json'), JSON.stringify({
  name: 'w3bch3ck-android-server', version: pkg.version, private: true, license: pkg.license,
  main: 'main.js', dependencies: exactDepsFor(deps),
}, null, 2) + '\n');
fs.writeFileSync(path.join(proj, '.npmrc'), 'legacy-peer-deps=true\nfund=false\naudit=false\n');

console.log('Installing server packages for Android…');
execSync('npm install --omit=dev --no-package-lock --ignore-scripts', { cwd: proj, stdio: 'inherit' });

// Stubs for the desktop-browser packages (screenshot, client cookies, tech stack).
for (const d of DESKTOP_ONLY) fs.cpSync(path.join(root, 'mobile', 'server', 'stubs', d), path.join(proj, 'node_modules', d), { recursive: true });

// The embedded runtime cannot load native addons compiled for desktop.
const addons = [];
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) walk(p); else if (e.name.endsWith('.node')) addons.push(path.relative(proj, p));
});
walk(path.join(proj, 'node_modules'));
if (addons.length) { console.error('Native addons are not supported on Android:\n' + addons.join('\n')); process.exit(1); }

// Trim files the server never reads.
const junk = /(^|\/)(test|tests|__tests__|docs?|example|examples|\.github)$|\.(md|markdown|map|ts|tsbuildinfo)$|(^|\/)(CHANGELOG|HISTORY|AUTHORS)(\.\w+)?$/i;
const prune = dir => fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
  const p = path.join(dir, e.name), rel = path.relative(proj, p).split(path.sep).join('/');
  if (junk.test(rel) && !/\.d\.ts$/.test(rel) && !rel.endsWith('package.json')) fs.rmSync(p, { recursive: true, force: true });
  else if (e.isDirectory()) prune(p);
});
prune(path.join(proj, 'node_modules'));

fs.rmSync(zip, { force: true });
execSync(`zip -qr -9 "${zip}" .`, { cwd: proj, stdio: 'inherit' });
console.log(`${path.relative(root, zip)} ready (${(fs.statSync(zip).size / 1048576).toFixed(1)} MB)`);
