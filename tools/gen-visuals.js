// Generates the procedural SVG visuals used by the scroll FX and the app logo.
// Run: node tools/gen-visuals.js   (deterministic, no dependencies)
const fs = require('fs');
const path = require('path');
const out = path.join(__dirname, '..', 'public', 'fx');
fs.mkdirSync(out, { recursive: true });

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const W = 1600, H = 900;
const wrap = (defs, body, bg = ['#0a0f1d', '#000']) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs><radialGradient id="bg" cx="50%" cy="20%" r="90%"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></radialGradient>
<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#8fa9f5" stroke-opacity=".08"/></pattern>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>${defs}</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#grid)"/>${body}</svg>`;

// 1. Radar: concentric rings, sweep wedge, blips, horizon road lines
(() => {
  const cx = 800, cy = 820; let b = '';
  for (let r = 120; r <= 900; r += 120) b += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#8fa9f5" stroke-opacity="${0.35 - r / 4000}" stroke-width="1.5"/>`;
  for (let a = -170; a <= -10; a += 20) { const t = a * Math.PI / 180; b += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(t) * 950}" y2="${cy + Math.sin(t) * 950}" stroke="#8fa9f5" stroke-opacity=".12"/>`; }
  const s1 = -120 * Math.PI / 180, s2 = -75 * Math.PI / 180;
  b += `<path d="M${cx},${cy} L${cx + Math.cos(s1) * 900},${cy + Math.sin(s1) * 900} A900,900 0 0,1 ${cx + Math.cos(s2) * 900},${cy + Math.sin(s2) * 900} Z" fill="url(#sw)"/>`;
  for (let i = 0; i < 26; i++) { const t = (-165 + rnd() * 150) * Math.PI / 180, r = 150 + rnd() * 700; b += `<circle cx="${(cx + Math.cos(t) * r).toFixed(1)}" cy="${(cy + Math.sin(t) * r).toFixed(1)}" r="${(3 + rnd() * 5).toFixed(1)}" fill="${rnd() > .8 ? '#e9b44c' : '#8fa9f5'}" filter="url(#glow)"/>`; }
  b += `<circle cx="${cx}" cy="${cy}" r="10" fill="#fff" filter="url(#glow)"/>`;
  fs.writeFileSync(path.join(out, 'radar.svg'), wrap(`<linearGradient id="sw" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3e6ae1" stop-opacity=".55"/><stop offset="1" stop-color="#3e6ae1" stop-opacity="0"/></linearGradient>`, b, ['#16213f', '#000']));
})();

// 2. Network: nodes + edges graph (DNS / infrastructure)
(() => {
  const n = []; for (let i = 0; i < 46; i++) n.push([60 + rnd() * 1480, 60 + rnd() * 780, rnd()]);
  let b = '';
  n.forEach((p, i) => n.forEach((q, j) => { if (j > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 260) b += `<line x1="${p[0].toFixed(0)}" y1="${p[1].toFixed(0)}" x2="${q[0].toFixed(0)}" y2="${q[1].toFixed(0)}" stroke="#8fa9f5" stroke-opacity=".28"/>`; }));
  n.forEach(p => b += `<circle cx="${p[0].toFixed(0)}" cy="${p[1].toFixed(0)}" r="${(4 + p[2] * 10).toFixed(1)}" fill="${p[2] > .85 ? '#2fd37a' : '#8fa9f5'}" fill-opacity=".9" filter="url(#glow)"/>`);
  fs.writeFileSync(path.join(out, 'network.svg'), wrap('', b, ['#0f1a33', '#000']));
})();

// 3. Shield: hexagon mesh with lock-shaped core (security)
(() => {
  let b = ''; const r = 46, h = r * Math.sqrt(3);
  for (let y = -1; y < H / h + 1; y++) for (let x = -1; x < W / (r * 1.5) + 1; x++) {
    const cx = x * r * 1.5, cy = y * h + (x % 2 ? h / 2 : 0), d = Math.hypot(cx - 800, cy - 450);
    const pts = [...Array(6)].map((_, k) => `${(cx + r * .92 * Math.cos(k * Math.PI / 3)).toFixed(1)},${(cy + r * .92 * Math.sin(k * Math.PI / 3)).toFixed(1)}`).join(' ');
    b += `<polygon points="${pts}" fill="#3e6ae1" fill-opacity="${Math.max(0, .28 - d / 2600).toFixed(3)}" stroke="#8fa9f5" stroke-opacity="${Math.max(.05, .4 - d / 1800).toFixed(3)}"/>`;
  }
  b += `<g filter="url(#glow)" fill="none" stroke="#fff" stroke-width="10"><path d="M800 230 L960 290 V450 C960 560 880 630 800 670 C720 630 640 560 640 450 V290 Z"/><rect x="745" y="430" width="110" height="90" rx="10"/><path d="M765 430 V395 a35 35 0 0 1 70 0 V430"/></g>`;
  fs.writeFileSync(path.join(out, 'shield.svg'), wrap('', b, ['#141b3a', '#000']));
})();

// 4. Speed: perspective lanes with light streaks (performance)
(() => {
  let b = ''; const vx = 800, vy = 260;
  for (let i = -8; i <= 8; i++) b += `<line x1="${vx}" y1="${vy}" x2="${vx + i * 220}" y2="${H}" stroke="#8fa9f5" stroke-opacity="${i % 2 ? .1 : .3}" stroke-width="${i % 2 ? 1 : 3}" ${i % 2 ? 'stroke-dasharray="30 30"' : ''}/>`;
  for (let i = 0; i < 40; i++) { const lane = (rnd() - .5) * 16, t = .15 + rnd() * .85, len = .05 + rnd() * .12, c = rnd() > .5 ? '#e9b44c' : '#e44'; const p = k => [vx + lane * 110 * k, vy + (H - vy) * k]; const [a1, a2] = p(t), [b1, b2] = p(Math.min(1, t + len)); b += `<line x1="${a1.toFixed(0)}" y1="${a2.toFixed(0)}" x2="${b1.toFixed(0)}" y2="${b2.toFixed(0)}" stroke="${rnd() > .4 ? '#fff' : c}" stroke-width="${(2 + t * 6).toFixed(1)}" stroke-linecap="round" filter="url(#glow)" opacity=".85"/>`; }
  b += `<rect width="${W}" height="${vy + 40}" fill="url(#sky)"/>`;
  fs.writeFileSync(path.join(out, 'speed.svg'), wrap(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".9"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`, b, ['#1a2240', '#000']));
})();

// 5. Privacy: fingerprint-like arcs + data dots (content / privacy)
(() => {
  let b = '';
  for (let i = 0; i < 22; i++) { const r = 30 + i * 24, s = rnd() * 60, e = 200 + rnd() * 120; const p = a => [800 + r * Math.cos(a * Math.PI / 180), 470 + r * 1.15 * Math.sin(a * Math.PI / 180)]; const [x1, y1] = p(s), [x2, y2] = p(e); b += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${(r * 1.15).toFixed(1)} 0 ${e - s > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="#8fa9f5" stroke-opacity="${(.7 - i / 40).toFixed(2)}" stroke-width="5" stroke-linecap="round"/>`; }
  for (let i = 0; i < 120; i++) b += `<rect x="${(rnd() * W).toFixed(0)}" y="${(rnd() * H).toFixed(0)}" width="6" height="6" fill="#8fa9f5" fill-opacity="${(rnd() * .4).toFixed(2)}"/>`;
  fs.writeFileSync(path.join(out, 'privacy.svg'), wrap('', b, ['#1b1636', '#000']));
})();

// Logo (square, used for favicons / app icons)
const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
<defs><linearGradient id="s" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3e6ae1" stop-opacity=".9"/><stop offset="1" stop-color="#3e6ae1" stop-opacity="0"/></linearGradient></defs>
<rect width="512" height="512" rx="112" fill="#000"/>
<g fill="none" stroke="#8fa9f5" stroke-width="14" stroke-linecap="round"><circle cx="256" cy="256" r="72"/><path d="M256 104a152 152 0 0 1 152 152" opacity=".8"/><path d="M104 256a152 152 0 0 1 152-152" opacity=".45"/><path d="M256 408a152 152 0 0 1-152-152" opacity=".25"/></g>
<path d="M256 256 L256 72 A184 184 0 0 1 386 126 Z" fill="url(#s)"/>
<circle cx="256" cy="256" r="22" fill="#fff"/><circle cx="352" cy="176" r="14" fill="#2fd37a"/>
</svg>`;
fs.writeFileSync(path.join(__dirname, '..', 'public', 'logo.svg'), logo);
console.log('visuals written');
