// Generates .github/banner.svg — animated README banner (CSS animations only, renders on GitHub).
// Run: node tools/gen-banner.js
const fs = require('fs');
const path = require('path');
const W = 1280, H = 400;
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// Disassembly tiles: a 16x5 grid that flies in and settles (VTLOBIBL3 "Désassemblage").
let tiles = '';
const cols = 16, rows = 5, tw = W / cols, th = H / rows;
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
  const dx = ((c - 7.5) / 7.5 * 260 + (rnd() - .5) * 120).toFixed(0), dy = ((r - 2) / 2 * 160 + (rnd() - .5) * 80).toFixed(0), rot = ((rnd() - .5) * 70).toFixed(0);
  const shade = (0.05 + rnd() * 0.10).toFixed(3);
  tiles += `<rect class="tile" x="${(c * tw).toFixed(1)}" y="${(r * th).toFixed(1)}" width="${tw.toFixed(1)}" height="${th.toFixed(1)}" fill="#3e6ae1" fill-opacity="${shade}" stroke="#8fa9f5" stroke-opacity=".08" style="--dx:${dx}px;--dy:${dy}px;--rot:${rot}deg;animation-delay:${(rnd() * .6).toFixed(2)}s"/>`;
}
// Radar blips
let blips = '';
for (let i = 0; i < 18; i++) {
  const a = (-170 + rnd() * 160) * Math.PI / 180, rr = 60 + rnd() * 260;
  blips += `<circle class="blip" cx="${(1010 + Math.cos(a) * rr).toFixed(0)}" cy="${(370 + Math.sin(a) * rr).toFixed(0)}" r="${(2.5 + rnd() * 3).toFixed(1)}" fill="${rnd() > .8 ? '#e9b44c' : '#8fa9f5'}" style="animation-delay:${(rnd() * 4).toFixed(2)}s"/>`;
}
const pills = [['TLS 1.3', 770, 60], ['DNSSEC ✓', 900, 150], ['200 OK', 1120, 84], ['HSTS ✓', 1140, 200], ['3 trackers', 880, 296]]
  .map(([t, x, y], i) => `<g class="pill" style="animation-delay:${2.2 + i * .35}s"><rect x="${x}" y="${y}" rx="7" width="${t.length * 11 + 26}" height="32" fill="#3e6ae1" fill-opacity=".28" stroke="#8fa9f5" stroke-opacity=".7"/><text x="${x + 13}" y="${y + 21}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="16" fill="#fff">${t}</text></g>`).join('');
const letters = 'W3BCH3CK'.split('').map((ch, i) => `<tspan class="ltr" style="animation-delay:${1 + i * .08}s">${ch}</tspan>`).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="w3bch3ck — website radar">
<style>
.tile{transform-box:fill-box;transform-origin:center;animation:asm 1.6s cubic-bezier(.2,.8,.2,1) both}
@keyframes asm{from{transform:translate(var(--dx),var(--dy)) rotate(var(--rot)) scale(.6);opacity:0}to{transform:none;opacity:1}}
.sweep{transform-origin:1010px 370px;animation:spin 6s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.ring{transform-box:fill-box;transform-origin:center;animation:pulse 3s ease-out infinite}
@keyframes pulse{0%{transform:scale(.2);opacity:.9}100%{transform:scale(1);opacity:0}}
.blip{animation:blink 4s ease-in-out infinite;opacity:.2}
@keyframes blink{0%,100%{opacity:.15}12%{opacity:1}}
.scan{animation:scan 4.5s linear infinite}
@keyframes scan{0%{transform:translateY(0)}100%{transform:translateY(${H}px)}}
.ltr{opacity:0;animation:fadein .5s ease-out both}
@keyframes fadein{to{opacity:1}}
.sub{opacity:0;animation:fadein .8s ease-out 1.9s both}
.pill{opacity:0;animation:pop .6s cubic-bezier(.2,.8,.2,1) both,float 4s ease-in-out infinite}
@keyframes pop{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes float{50%{transform:translateY(-6px)}}
.rule{stroke-dasharray:360;stroke-dashoffset:360;animation:draw 1.4s ease-out 1.6s forwards}
@keyframes draw{to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important}}
</style>
<defs>
<radialGradient id="bg" cx="70%" cy="0%" r="100%"><stop offset="0" stop-color="#16213f"/><stop offset=".6" stop-color="#05070d"/><stop offset="1" stop-color="#000"/></radialGradient>
<linearGradient id="sw" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3e6ae1" stop-opacity=".6"/><stop offset="1" stop-color="#3e6ae1" stop-opacity="0"/></linearGradient>
<linearGradient id="ln" x1="0" x2="1"><stop offset="0" stop-color="#8fa9f5" stop-opacity="0"/><stop offset=".5" stop-color="#8fa9f5"/><stop offset="1" stop-color="#8fa9f5" stop-opacity="0"/></linearGradient>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="clip"><rect width="${W}" height="${H}" rx="14"/></clipPath>
</defs>
<g clip-path="url(#clip)">
<rect width="${W}" height="${H}" fill="url(#bg)"/>
${tiles}
<g fill="none" stroke="#8fa9f5" stroke-opacity=".22">${[80, 160, 240, 320, 400].map(r => `<circle cx="1010" cy="370" r="${r}"/>`).join('')}</g>
<circle class="ring" cx="1010" cy="370" r="330" fill="none" stroke="#8fa9f5" stroke-width="2"/>
<path class="sweep" d="M1010 370 L1010 20 A350 350 0 0 1 1257 123 Z" fill="url(#sw)"/>
<g filter="url(#glow)">${blips}<circle cx="1010" cy="370" r="7" fill="#fff"/></g>
${pills}
<g class="scan"><rect x="0" y="-2" width="${W}" height="2" fill="url(#ln)" filter="url(#glow)"/></g>
<text x="64" y="72" font-family="JetBrains Mono, ui-monospace, monospace" font-size="14" letter-spacing="3" fill="#8fa9f5" class="sub">WEBSITE INTELLIGENCE · OSINT</text>
<text x="60" y="190" font-family="Inter, Segoe UI, Helvetica, Arial, sans-serif" font-size="78" font-weight="600" letter-spacing="20" fill="#fff">${letters}</text>
<line class="rule" x1="64" y1="226" x2="424" y2="226" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
<text x="64" y="270" font-family="Inter, Segoe UI, Helvetica, Arial, sans-serif" font-size="26" font-weight="300" fill="#c9cbd0" class="sub">Detect the unseen. One scan reveals what any website exposes.</text>
<text x="64" y="350" font-family="JetBrains Mono, ui-monospace, monospace" font-size="13" fill="#7d8088" class="sub">FX — DISASSEMBLY · SCANNER · RADAR</text>
</g>
</svg>`;
fs.writeFileSync(path.join(__dirname, '..', '.github', 'banner.svg'), svg);
console.log('banner written', svg.length, 'bytes');
