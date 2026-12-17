/* Scroll-driven visual effects, ported from VTLOBIBL3 (vanilla DOM, one rAF loop for all scenes). */

export type FxKind = 'explode' | 'puzzle' | 'blinds' | 'shutter' | 'accordion' | 'exploded' | 'scan';
type Mode = 'exit' | 'pin' | 'mid';
interface Kind { mode: Mode; build(L: HTMLElement, img: string): any; upd(S: any, a: number): void; }
interface Scene { el: HTMLElement; L: HTMLElement; k: Kind; S: any; vis: boolean; last: number; ar: number; }

export const FX_NAMES: Record<FxKind, string> = {
  explode: 'Disassembly', puzzle: 'Puzzle', blinds: 'Blinds', shutter: 'Shutter',
  accordion: 'Concertina', exploded: 'Exploded view', scan: 'Scanner',
};

const RM = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => x * x * (3 - 2 * x);
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const url = (img: string) => `url(/fx/${img}.svg)`;

const mk = (L: HTMLElement) => { L.innerHTML = '<div class="tl"></div>'; return L.firstChild as HTMLElement; };
const tiles = (tl: HTMLElement, img: string, cols: number, rows: number) => {
  let h = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    h += `<i class="t" style="left:${c * 100 / cols}%;top:${r * 100 / rows}%;width:${100 / cols + .2}%;height:${100 / rows + .2}%;background-image:${url(img)};background-size:${cols * 100}% ${rows * 100}%;background-position:${cols > 1 ? c * 100 / (cols - 1) : 0}% ${rows > 1 ? r * 100 / (rows - 1) : 0}%"></i>`;
  tl.innerHTML = h; return Array.from(tl.children) as HTMLElement[];
};
const strips = (tl: HTMLElement, img: string, n: number, axis: 'z' | 'c') => {
  tl.innerHTML = Array.from({ length: n }, (_, i) => `<i class="t" style="left:${i * 100 / n}%;width:${100 / n + .2}%;top:0;height:100%;background-image:${url(img)};background-size:${n * 100}% 100%;background-position:${i * 100 / (n - 1)}% 0;transform-origin:${axis === 'z' ? (i % 2 ? '0' : '100%') : '50%'} 50%"></i>`).join('');
  return Array.from(tl.children) as HTMLElement[];
};
const bands = (tl: HTMLElement, img: string, n: number) => {
  tl.innerHTML = Array.from({ length: n }, (_, i) => `<i class="t" style="left:0;width:100%;top:${i * 100 / n}%;height:${100 / n + .2}%;background-image:${url(img)};background-size:100% ${n * 100}%;background-position:50% ${i * 100 / (n - 1)}%"></i>`).join('');
  return Array.from(tl.children) as HTMLElement[];
};

const KINDS: Record<FxKind, Kind> = {
  explode: { mode: 'exit', build: (L, img) => ({ ts: tiles(mk(L), img, 8, 5) }),
    upd: (S, a) => { const e = 1 - a; S.ts.forEach((t: HTMLElement, i: number) => { const c = i % 8, r = (i / 8) | 0, dx = (c - 3.5) / 3.5, dy = (r - 2) / 2;
      t.style.transform = `translate3d(${dx * e * 280}px,${dy * e * 200}px,${(rnd(i) - .2) * e * 280}px) rotate(${(rnd(i + 5) - .5) * e * 80}deg)`;
      t.style.opacity = String(1 - .92 * e * (.55 + .45 * rnd(i + 9))); }); } },
  puzzle: { mode: 'mid', build: (L, img) => ({ ts: tiles(mk(L), img, 9, 6) }),
    upd: (S, a) => S.ts.forEach((t: HTMLElement, i: number) => { const d = rnd(i + 3) * .5, k = sm(clamp((a - d * .55) / .5)), q = 1 - k;
      t.style.transform = `translate3d(${(rnd(i) - .5) * 900 * q}px,${(rnd(i + 99) - .5) * 600 * q}px,${(rnd(i + 17) - .5) * 400 * q}px) rotate(${(rnd(i + 7) - .5) * 260 * q}deg) scale(${.55 + .45 * k})`;
      t.style.opacity = String(k); }) },
  blinds: { mode: 'mid', build: (L, img) => ({ p: strips(mk(L), img, 14, 'c'), n: 14 }),
    upd: (S, a) => S.p.forEach((t: HTMLElement, i: number) => { const d = i / S.n * .5, k = sm(clamp((a - d * .5) / .5));
      t.style.transform = `rotateY(${(1 - k) * 92}deg)`; t.style.opacity = String(.15 + .85 * k); }) },
  shutter: { mode: 'mid', build: (L, img) => { const tl = mk(L); const p = bands(tl, img, 2); tl.insertAdjacentHTML('beforeend', '<b class="crack"></b>'); return { p, c: tl.querySelector('.crack') }; },
    upd: (S, a) => { const q = 1 - a; S.p[0].style.transform = `translateY(${-q * 60}%) rotateX(${q * 50}deg)`; S.p[1].style.transform = `translateY(${q * 60}%) rotateX(${-q * 50}deg)`; S.c.style.opacity = String(q); } },
  accordion: { mode: 'mid', build: (L, img) => ({ p: strips(mk(L), img, 7, 'z') }),
    upd: (S, a) => { const q = 1 - a; S.p.forEach((t: HTMLElement, i: number) => { t.style.transform = `rotateY(${(i % 2 ? 1 : -1) * q * 80}deg)`; t.style.filter = `brightness(${1 - q * .65})`; }); } },
  exploded: { mode: 'mid', build: (L, img) => ({ p: bands(mk(L), img, 3) }),
    upd: (S, a) => { const q = 1 - a; S.p.forEach((t: HTMLElement, i: number) => { const s = i - 1;
      t.style.transform = `translate3d(${s * q * 60}px,${s * q * 160}px,${-q * 300}px) rotateX(${s * q * -35}deg) rotateZ(${s * q * 6}deg)`; t.style.opacity = String(.25 + .75 * a); }); } },
  scan: { mode: 'mid', build: (L, img) => { L.innerHTML = `<div class="im" style="background-image:${url(img)}"></div><div class="ln"></div>`; return { L }; },
    upd: (S, a) => S.L.style.setProperty('--r', `${(a * 100).toFixed(1)}%`) },
};

const scenes: Scene[] = [];
let raf = 0; let io: IntersectionObserver | null = null; let bound = false;

const fit = (f: Scene) => {
  const tl = f.L.firstChild as HTMLElement | null;
  if (!tl || !tl.classList?.contains('tl')) return;
  const w = f.L.clientWidth, h = f.L.clientHeight; let W = w, H = w / f.ar;
  if (H < h) { H = h; W = h * f.ar; }
  Object.assign(tl.style, { width: `${W}px`, height: `${H}px`, left: `${(w - W) / 2}px`, top: `${(h - H) / 2}px` });
};

const progress = (f: Scene) => {
  if (RM) return 1;
  const r = f.el.getBoundingClientRect(), vh = window.innerHeight;
  if (f.k.mode === 'exit') return 1 - sm(clamp(-r.top / (r.height * .8)));
  if (f.k.mode === 'pin') return sm(clamp(-r.top / Math.max(1, f.el.offsetHeight - vh) / .85));
  // 'mid': assembles while entering the viewport, fully formed around the middle
  const p = clamp((vh - r.top) / (vh + r.height)), q = 1 - Math.abs(p - .5) * 2;
  return sm(clamp(q * 2.2));
};

const tick = (force = false) => {
  raf = 0;
  scenes.forEach(f => {
    if (!f.vis && !force) return;
    const a = progress(f);
    if (force || Math.abs(a - f.last) > .002) { f.last = a; f.k.upd(f.S, a); }
  });
};

const bind = () => {
  if (bound) return; bound = true;
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => tick()); }, { passive: true });
  window.addEventListener('resize', () => { scenes.forEach(fit); tick(true); });
  io = new IntersectionObserver(es => es.forEach(e => { const f = scenes.find(s => s.el === e.target); if (f) f.vis = e.isIntersecting; }), { rootMargin: '150px' });
};

/** Attach an effect to a scene element; returns a cleanup function. */
export const attachFx = (el: HTMLElement, L: HTMLElement, kind: FxKind, img: string, ar = 16 / 9) => {
  bind();
  const k = KINDS[kind];
  const f: Scene = { el, L, k, S: k.build(L, img), vis: true, last: -1, ar };
  scenes.push(f); io?.observe(el); fit(f); k.upd(f.S, progress(f)); f.last = progress(f);
  return () => { io?.unobserve(el); const i = scenes.indexOf(f); if (i >= 0) scenes.splice(i, 1); L.innerHTML = ''; };
};

/** Fade/slide in every `.rv` element under root as it scrolls into view. */
export const revealAll = (root: ParentNode = document) => {
  const els = Array.from(root.querySelectorAll('.rv:not(.on)'));
  if (!('IntersectionObserver' in window) || RM) { els.forEach(e => e.classList.add('on')); return () => {}; }
  const o = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('on'); o.unobserve(x.target); } }), { threshold: .15 });
  els.forEach(e => o.observe(e));
  return () => o.disconnect();
};

/** Three expanding rings from the centre of an element (VTLOBIBL3 "ripple"). */
export const ripple = (target: HTMLElement) => {
  if (RM) return;
  const host = target.offsetParent as HTMLElement | null; if (!host) return;
  const hr = host.getBoundingClientRect(), r = target.getBoundingClientRect();
  for (let i = 0; i < 3; i++) {
    const s = document.createElement('span'); s.className = 'ring';
    s.style.cssText = `left:${r.left - hr.left + r.width / 2}px;top:${r.top - hr.top + r.height / 2}px;animation-delay:${i * 140}ms`;
    host.appendChild(s); setTimeout(() => s.remove(), 1500);
  }
};

export const wavePath = (cycles = 8) => {
  let d = '';
  for (let i = 0; i <= 120; i++) d += `${i ? 'L' : 'M'}${(i / 120 * 400).toFixed(1)},${(30 - 22 * Math.sin(i / 120 * Math.PI * cycles)).toFixed(1)}`;
  return d;
};
