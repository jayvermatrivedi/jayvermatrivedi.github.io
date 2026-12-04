// Animations and interactive panels. Every number displayed comes from physics.js.
import * as P from './physics.js';
import { chart, el } from './plot.js';

const TAU = Math.PI * 2;
const fmt = (v, d = 3) => (Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-3 && v !== 0)) ? v.toExponential(2) : (+v.toFixed(d)).toString();
const pct = v => (100 * v).toFixed(1) + '%';
function rng(seed = 1) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function caption(host, text) { const d = document.createElement('div'); d.className = 'cap'; d.textContent = text; host.appendChild(d); }
export function warm(t) {
  t = Math.max(0, Math.min(1, t));
  const s = [[0, 0, 0, 0], [0.25, 80, 18, 8], [0.55, 196, 82, 24], [0.8, 246, 170, 82], [1, 255, 244, 222]];
  for (let i = 1; i < s.length; i++) if (t <= s[i][0]) {
    const a = s[i - 1], b = s[i], u = (t - a[0]) / (b[0] - a[0]);
    return [a[1] + u * (b[1] - a[1]), a[2] + u * (b[2] - a[2]), a[3] + u * (b[3] - a[3])];
  }
  return [255, 244, 222];
}
export function stars(g, w, h, seed = 7, n = 160) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + 0.5 * r() * r()})`; g.fillRect(r() * w, r() * h, 1.1, 1.1); }
}
export function glow(g, x, y, R, color = '255,214,160', a = 1) {
  const gr = g.createRadialGradient(x, y, 0, x, y, R);
  gr.addColorStop(0, `rgba(${color},${a})`); gr.addColorStop(0.25, `rgba(${color},${a * 0.35})`); gr.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
}
function splitHost(host, labels) {
  const s = document.createElement('div'); s.className = 'split'; host.appendChild(s);
  return labels.map(l => { const d = document.createElement('div'); s.appendChild(d); const t = document.createElement('div'); t.className = 'lbl'; t.textContent = l; d.appendChild(t); return d; });
}
function chartHost(host) { const d = document.createElement('div'); d.className = 'chartwrap'; host.appendChild(d); return d; }

// ---------------------------------------------------------------- intro
export function hero(host, ctx) {
  const cv = ctx.canvas(host, { label: 'Illustration: a glowing point surrounded by an accretion disc that extends all the way to the centre.' });
  const r = rng(3), N = 1100;
  const parts = Array.from({ length: N }, () => ({ rr: 0.02 + Math.pow(r(), 0.8), ph: r() * TAU, s: 0.6 + 0.8 * r() }));
  ctx.loop((t) => {
    const { g, w, h } = cv; g.clearRect(0, 0, w, h); stars(g, w, h);
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.46;
    for (const p of parts) {
      const om = 0.35 / Math.pow(p.rr + 0.03, 1.2);
      const a = p.ph + om * t * 0.6;
      const x = cx + Math.cos(a) * p.rr * R, y = cy + Math.sin(a) * p.rr * R * 0.32;
      const c = warm(1 - 0.75 * p.rr);
      g.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${1 - 0.45 * p.rr})`;
      g.fillRect(x, y, p.s + 0.6, p.s + 0.6);
    }
    glow(g, cx, cy, R * 0.22);
  }, 4);
  caption(host, 'Illustration · a disc that reaches the centre');
}

// ---------------------------------------------------------------- chapter 1
export function trio(host, ctx) {
  const svg = el('svg', { viewBox: '0 0 640 480', role: 'img', 'aria-label': 'Three stylised silhouettes at a table, looking up at a galaxy with a question mark at its centre.' }, host);
  const ink = '#2b2f37';
  const gal = el('g', { transform: 'translate(320 135)' }, svg);
  const rot = el('g', {}, gal);
  for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 70; i++) {
    const th = i * 0.12 + arm * Math.PI, rr = 6 + i * 1.35;
    el('circle', { cx: rr * Math.cos(th), cy: rr * Math.sin(th) * 0.45, r: 1.6 + (70 - i) / 50, fill: '#b0703c', opacity: 0.25 + 0.6 * (1 - i / 70) }, rot);
  }
  const q = el('text', { x: 0, y: 9, 'text-anchor': 'middle', 'font-family': 'Source Serif 4, serif', 'font-size': 28, fill: ink }, gal); q.textContent = '?';
  // table
  el('path', { d: 'M110 400 Q320 370 530 400', stroke: ink, 'stroke-width': 2, fill: 'none', opacity: .7 }, svg);
  el('line', { x1: 170, y1: 395, x2: 160, y2: 460, stroke: ink, 'stroke-width': 2, opacity: .5 }, svg);
  el('line', { x1: 470, y1: 395, x2: 480, y2: 460, stroke: ink, 'stroke-width': 2, opacity: .5 }, svg);
  const person = (x, s) => {
    const g = el('g', { transform: `translate(${x} 300) scale(${s})` }, svg);
    el('circle', { cx: 0, cy: -38, r: 22, fill: ink }, g);
    el('path', { d: 'M-48 70 Q-46 -6 0 -8 Q46 -6 48 70 Z', fill: ink }, g);
    el('line', { x1: 0, y1: -62, x2: 0, y2: -128, stroke: '#b0703c', 'stroke-dasharray': '3 6', 'stroke-width': 1.5, transform: `rotate(${(320 - x) / 6})`, opacity: .8 }, g);
  };
  person(200, 0.95); person(320, 1.05); person(440, 0.95);
  const lbl = el('text', { x: 320, y: 470, 'text-anchor': 'middle', 'font-family': 'Space Grotesk, sans-serif', 'font-size': 12, fill: '#7a808b' }, svg);
  lbl.textContent = 'Stylised silhouettes';
  ctx.loop(t => rot.setAttribute('transform', `rotate(${-t * 6})`), 0);
}

export function galaxy(host, ctx) {
  const cv = ctx.canvas(host, { label: 'A rotating spiral galaxy with a bright, compact centre.' });
  const r = rng(11), N = 1800;
  const pts = Array.from({ length: N }, () => { const arm = r() < 0.5 ? 0 : Math.PI; const rr = Math.pow(r(), 0.7); return { rr, th: arm + rr * 5.2 + (r() - 0.5) * 0.6, s: r() }; });
  ctx.loop(t => {
    const { g, w, h } = cv; g.clearRect(0, 0, w, h); stars(g, w, h, 5);
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.46;
    for (const p of pts) {
      const a = p.th + t * 0.08 / (0.3 + p.rr);
      const x = cx + Math.cos(a) * p.rr * R, y = cy + Math.sin(a) * p.rr * R * 0.55;
      const c = p.s > 0.85 ? [170, 200, 255] : warm(0.9 - 0.5 * p.rr);
      g.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${0.7 - 0.4 * p.rr})`; g.fillRect(x, y, 1.3, 1.3);
    }
    glow(g, cx, cy, R * 0.25);
  });
  caption(host, 'Illustration · what lies at a galaxy’s centre?');
}

// ---------------------------------------------------------------- chapter 2
export function starform(host, ctx) {
  const cv = ctx.canvas(host, { label: 'A diffuse gas cloud contracts under gravity until pressure balances it and a star forms.' });
  const r = rng(5), N = 700;
  const parts = Array.from({ length: N }, () => { const u = r(), th = r() * TAU, ph = Math.acos(2 * r() - 1); return { th, ph, r0: 0.5 + 0.5 * Math.cbrt(u), r1: 0.16 * Math.cbrt(u) }; });
  ctx.loop(t => {
    const { g, w, h } = cv; g.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.45, T = 7, tt = t % T;
    const s = Math.min(1, tt / 4.2), e = 1 - Math.pow(1 - s, 3);
    for (const p of parts) {
      const rr = (p.r0 + (p.r1 - p.r0) * e) * R;
      const x = cx + rr * Math.sin(p.ph) * Math.cos(p.th + t * 0.05), y = cy + rr * Math.cos(p.ph);
      g.fillStyle = `rgba(176,112,60,${0.25 + 0.6 * e})`; g.fillRect(x, y, 1.6, 1.6);
    }
    if (e > 0.98) {
      const rs = 0.16 * R;
      glow(g, cx, cy, rs * 2.6, '240,170,90', 0.8);
      const arrow = (ang, r0, r1, col) => {
        const x0 = cx + Math.cos(ang) * r0, y0 = cy + Math.sin(ang) * r0, x1 = cx + Math.cos(ang) * r1, y1 = cy + Math.sin(ang) * r1;
        g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        const hd = Math.atan2(y1 - y0, x1 - x0); g.beginPath(); g.moveTo(x1, y1);
        g.lineTo(x1 - 8 * Math.cos(hd - 0.4), y1 - 8 * Math.sin(hd - 0.4)); g.lineTo(x1 - 8 * Math.cos(hd + 0.4), y1 - 8 * Math.sin(hd + 0.4)); g.fill();
      };
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6; arrow(a, rs * 2.4, rs * 1.5, '#1f4d7a'); arrow(a + 0.25, rs * 1.25, rs * 2.15, '#b0703c'); }
      g.font = '500 12px Space Grotesk, sans-serif'; g.fillStyle = '#1f4d7a'; g.fillText('gravity', cx + rs * 2.6, cy - rs * 1.6);
      g.fillStyle = '#b0703c'; g.fillText('pressure', cx + rs * 2.6, cy - rs * 1.6 + 16);
    }
  }, 6.5);
  caption(host, 'Illustration · collapse ends in equilibrium');
}

export function tangential(host, ctx) {
  const cv = ctx.canvas(host, { label: 'Particles moving on circular orbits in many different planes, forming nested spherical shells.' });
  const r = rng(9), N = 260;
  const parts = Array.from({ length: N }, () => {
    const rr = 0.15 + 0.85 * Math.cbrt(r());
    const nz = 2 * r() - 1, na = r() * TAU, nr = Math.sqrt(1 - nz * nz);
    const n = [nr * Math.cos(na), nr * Math.sin(na), nz];
    let u = Math.abs(n[2]) < 0.9 ? [-n[1], n[0], 0] : [0, -n[2], n[1]];
    const ul = Math.hypot(...u); u = u.map(v => v / ul);
    const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    return { rr, u, v, ph: r() * TAU, om: 0.6 / Math.pow(rr, 0.5) };
  });
  ctx.loop(t => {
    const { g, w, h } = cv; g.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.42, view = t * 0.15;
    g.strokeStyle = 'rgba(29,31,36,.08)';
    for (const s of [0.35, 0.6, 0.85]) { g.beginPath(); g.arc(cx, cy, s * R, 0, TAU); g.stroke(); }
    for (const p of parts) {
      const a = p.ph + p.om * t;
      const X = p.rr * (Math.cos(a) * p.u[0] + Math.sin(a) * p.v[0]), Y = p.rr * (Math.cos(a) * p.u[1] + Math.sin(a) * p.v[1]), Z = p.rr * (Math.cos(a) * p.u[2] + Math.sin(a) * p.v[2]);
      const x = X * Math.cos(view) + Z * Math.sin(view), z = -X * Math.sin(view) + Z * Math.cos(view);
      const depth = (z + 1) / 2;
      g.fillStyle = `rgba(176,112,60,${0.25 + 0.7 * depth})`;
      g.beginPath(); g.arc(cx + x * R, cy + Y * R, 1.4 + 1.6 * depth, 0, TAU); g.fill();
    }
  });
  caption(host, 'Illustration · each particle circles; shells neither fall nor bounce');
}

export function naked(host, ctx) {
  host.classList.add('dark');
  const [a, b] = splitHost(host, ['Black hole', 'JMN-1']);
  const ca = ctx.canvas(a, { label: 'Black hole: light emitted inside the horizon cannot escape.' });
  const cb = ctx.canvas(b, { label: 'JMN-1: there is no horizon, so light from near the central singularity escapes.' });
  const r = rng(2), rays = Array.from({ length: 36 }, () => ({ a: r() * TAU, t0: r() * 3 }));
  ctx.loop(t => {
    for (const [cv, isBH] of [[ca, true], [cb, false]]) {
      const { g, w, h } = cv; g.clearRect(0, 0, w, h); stars(g, w, h, isBH ? 3 : 4, 60);
      const cx = w / 2, cy = h / 2 + 10, R = Math.min(w, h) * 0.4, rh = R * 0.3;
      if (isBH) {
        glow(g, cx, cy, R * 0.7, '200,120,60', 0.35);
        g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, rh, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([3, 4]); g.beginPath(); g.arc(cx, cy, rh, 0, TAU); g.stroke(); g.setLineDash([]);
        g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '11px Space Grotesk, sans-serif'; g.textAlign = 'center'; g.fillText('horizon', cx, cy + rh + 14);
        for (const ray of rays) {
          const s = ((t + ray.t0) % 3) / 3, d = rh * 0.85 * Math.sin(Math.PI * s);
          g.fillStyle = 'rgba(255,220,170,.7)'; g.beginPath(); g.arc(cx + Math.cos(ray.a) * d, cy + Math.sin(ray.a) * d, 1.6, 0, TAU); g.fill();
        }
      } else {
        // density ∝ 1/R^2 glow
        const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R);
        for (let k = 0; k <= 10; k++) { const x = k / 10; gr.addColorStop(x, `rgba(240,170,90,${Math.min(1, 0.012 / (x * x + 0.012))})`); }
        g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
        for (const ray of rays) {
          const s = ((t + ray.t0) % 3) / 3, d = s * R * 1.6;
          g.fillStyle = `rgba(255,240,215,${1 - s})`; g.beginPath(); g.arc(cx + Math.cos(ray.a) * d, cy + Math.sin(ray.a) * d, 1.6, 0, TAU); g.fill();
        }
        g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 2, 0, TAU); g.fill();
      }
      g.textAlign = 'left';
    }
  }, 1.2);
  caption(host, 'Illustration · light from the centre escapes only without a horizon');
}

// ---------------------------------------------------------------- chapter 3
export function perturb(host, ctx) {
  host.classList.add('dark');
  const cv = ctx.canvas(host, { label: 'A nearly uniform field of matter in which one slightly overdense region grows denser over time.' });
  const r = rng(21), N = 1400;
  const pts = Array.from({ length: N }, () => ({ x: r(), y: r() }));
  ctx.loop(t => {
    const { g, w, h } = cv; g.clearRect(0, 0, w, h);
    const s = Math.min(1, (t % 9) / 7), cx = 0.5, cy = 0.5;
    for (const p of pts) {
      const dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy);
      const pull = s * 0.75 * Math.exp(-d * d / 0.04);
      const x = cx + dx * (1 - pull), y = cy + dy * (1 - pull);
      g.fillStyle = `rgba(232,162,90,${0.35 + 0.6 * pull})`; g.fillRect(x * w, y * h, 1.5, 1.5);
    }
  }, 6);
  caption(host, 'Illustration · a small overdensity grows');
}

// schematic collapse: v(r,t) relaxes to v_e(r) = (r/r_b)^2, slowing down
const vE = r => 0.55 * r * r;
const vOf = (r, t) => vE(r) + (1 - vE(r)) * Math.exp(-t);
export function collapse(host, ctx) {
  const [a, b] = splitHost(host, ['', '']);
  const cv = ctx.canvas(a, { label: 'Concentric shells of a collapsing cloud; their radii shrink quickly at first, then ever more slowly.' });
  const ch = chartHost(b);
  const shells = [0.25, 0.4, 0.55, 0.7, 0.85, 1];
  const c = chart(ch, { xlim: [0, 8], ylim: [0, 1], xlabel: 'comoving time t (schematic)', ylabel: 'shell radius R = r v', w: 360, h: 330, label: 'Shell radius against time, levelling off to an equilibrium value.' });
  shells.forEach(r0 => { const pts = []; for (let t = 0; t <= 8; t += 0.05) pts.push([t, r0 * vOf(r0, t)]); c.line(pts, 'l1'); });
  let T = 0, marker = null;
  const readout = ctx.readout([['rd', 'collapse speed |Ṙ| / |Ṙ(0)|']]);
  const draw = () => {
    const { g, w, h } = cv; g.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.44;
    let prevR = 0, prevM = 0;
    shells.forEach(r0 => {
      const Rr = r0 * vOf(r0, T) * R, m = r0 ** 3;
      const vol = (Rr / R) ** 3 - (prevR / R) ** 3;
      const dens = (m - prevM) / Math.max(vol, 1e-6);
      g.fillStyle = `rgba(176,112,60,${Math.min(0.9, 0.08 + 0.18 * Math.log10(1 + dens))})`;
      g.beginPath(); g.arc(cx, cy, Rr, 0, TAU); g.arc(cx, cy, prevR, 0, TAU, true); g.fill();
      g.strokeStyle = 'rgba(29,31,36,.35)'; g.beginPath(); g.arc(cx, cy, Rr, 0, TAU); g.stroke();
      prevR = Rr; prevM = m;
    });
    if (marker) marker.remove(); marker = c.vline(T);
    readout('rd', Math.exp(-T).toFixed(4));
  };
  cv.onResize = draw;
  ctx.slider({ label: 'comoving time $t$', min: 0, max: 8, step: 0.02, value: 0, fmt: v => v.toFixed(1), onInput: v => { T = v; draw(); } });
  caption(host, 'Schematic · equilibrium only as t → ∞');
}

export function zones(host, ctx, T0 = 0.3) {
  const cv = ctx.canvas(host, { label: 'Cross-section of the late-time cloud: an ultra-dense core, surrounded by JMN matter, matched at radius R_b to empty Schwarzschild spacetime.' });
  let T = T0;
  const draw = () => {
    const { g, w, h } = cv; g.clearRect(0, 0, w, h);
    const cx = w * 0.42, cy = h / 2, Rb = Math.min(w, h) * 0.36;
    g.fillStyle = 'rgba(31,77,122,.05)'; g.fillRect(0, 0, w, h);
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, Rb);
    for (let k = 0; k <= 12; k++) { const x = k / 12; gr.addColorStop(x, `rgba(176,112,60,${Math.min(0.95, 0.02 / (x * x + 0.02) + 0.12)})`); }
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, Rb, 0, TAU); g.fill();
    g.strokeStyle = '#1d1f24'; g.setLineDash([5, 5]); g.beginPath(); g.arc(cx, cy, Rb, 0, TAU); g.stroke(); g.setLineDash([]);
    const rc = Rb * 0.3 * Math.pow(1 - T, 1.5);
    if (rc > 0.8) { g.fillStyle = '#5a2e12'; g.beginPath(); g.arc(cx, cy, rc, 0, TAU); g.fill(); }
    else { g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 2.5, 0, TAU); g.fill(); }
    g.font = '500 13px Space Grotesk, sans-serif'; g.fillStyle = '#1d1f24';
    const lx = cx + Rb + 18;
    const label = (y, txt, sub, tx, ty) => {
      g.fillStyle = '#1d1f24'; g.fillText(txt, lx, y); g.fillStyle = '#5d6573'; g.font = '12px Space Grotesk, sans-serif'; g.fillText(sub, lx, y + 15); g.font = '500 13px Space Grotesk, sans-serif';
      g.strokeStyle = 'rgba(29,31,36,.35)'; g.beginPath(); g.moveTo(lx - 4, y - 4); g.lineTo(tx, ty); g.stroke();
    };
    label(cy - Rb * 0.9, 'Schwarzschild', 'vacuum outside', cx + Rb * 1.05, cy - Rb * 0.8);
    label(cy - Rb * 0.25, 'boundary R_b', 'smooth matching', cx + Rb * 0.98, cy - Rb * 0.2);
    label(cy + Rb * 0.35, 'JMN matter', 'ρ ∝ 1/R², p_r = 0', cx + Rb * 0.55, cy + Rb * 0.3);
    label(cy + Rb * 0.95, rc > 0.8 ? 'ultra-dense core' : 'singularity (t → ∞)', rc > 0.8 ? 'no singularity yet' : 'visible: no horizon', cx + Math.max(rc, 3), cy + Math.max(rc, 3) * 0.3);
  };
  cv.onResize = draw;
  ctx.slider({ label: 'comoving time $t$ (schematic)', min: 0, max: 1, step: 0.005, value: T, fmt: v => v >= 1 ? '∞' : 'late', onInput: v => { T = v; draw(); } });
  draw();
}

// ---------------------------------------------------------------- chapter 4 interactives
// Gate before the derivation: read it, or jump to the physics
export function choice(host, ctx, { yes, no, count }) {
  const d = document.createElement('div'); d.className = 'choice';
  d.innerHTML = `<p class="q">Read the full derivation?</p>
    <button class="big primary" type="button">Show me the derivation <span>${count} steps</span></button>
    <button class="big" type="button">Skip to the physics →</button>`;
  const [b1, b2] = d.querySelectorAll('button');
  b1.addEventListener('click', () => ctx.goTo(yes));
  b2.addEventListener('click', () => ctx.goTo(no));
  host.appendChild(d);
  b2.focus({ preventScroll: true });
}
export function alphaPlot(host, ctx) {
  const ch = chartHost(host);
  const M0 = 0.5;
  let alpha = 2;
  const c = chart(ch, { xlim: [-3, 0], ylim: [-4, 8], xlabel: 'log₁₀ R', ylabel: 'log₁₀ (ρ_e, p_θe)', label: 'Equilibrium density and tangential pressure against radius for the chosen α.' });
  c.legend([['ρ_e', 'l1'], ['p_θe', 'l3']]);
  let l1 = null, l2 = null;
  const out = ctx.readout([['rho', '$\\rho_e$ at centre'], ['p', '$p_{\\theta e}$ at centre'], ['sing', 'at $R = 0$']]);
  const draw = () => {
    const a = alpha, p1 = [], p2 = [];
    for (let x = -3; x <= 0; x += 0.02) {
      const R = 10 ** x;
      const rho = 3 * M0 / ((1 + a) * Math.pow(R, 3 * a / (1 + a)));
      const p = 3 * M0 * M0 * Math.pow(R, (2 - 4 * a) / (1 + a)) / (4 * (1 + a) * (1 - M0 * Math.pow(R, (2 - a) / (1 + a))));
      p1.push([x, Math.log10(rho)]); p2.push([x, Math.log10(p)]);
    }
    l1 = c.line(p1, 'l1', l1); l2 = c.line(p2, 'l3', l2);
    const er = -3 * a / (1 + a), ep = (2 - 4 * a) / (1 + a);
    out('rho', er < -1e-9 ? '→ ∞' : 'finite');
    out('p', Math.abs(ep) < 1e-9 ? '→ const' : ep > 0 ? '→ 0' : '→ ∞');
    out('sing', a > 1e-9 ? 'naked singularity' : 'regular');
  };
  ctx.slider({ label: '$\\alpha$ in $v_e = r^{\\alpha}$', min: 0, max: 3, step: 0.05, value: alpha, fmt: v => v.toFixed(2), onInput: v => { alpha = v; draw(); } });
  caption(host, `Computed from eqs. (18), (20) with M₀ = ${M0}`);
}

export function conditions(host, ctx) {
  const svg = el('svg', { viewBox: '0 0 640 400', role: 'img', 'aria-label': 'Number line of M0 showing where each physical condition holds.' }, host);
  const X = m => 60 + m / 1.6 * 540;
  const rows = [
    ['No event horizon', [[0, P.thresholds.horizon, false]]],
    ['Weak energy (k ≥ −1)', [[0, 1, false], [4 / 3, 1.6, true]]],
    ['Sound speed c_θ < 1', [[0, P.thresholds.causal, false]]],
    ['All three', [[0, P.thresholds.causal, false]]],
  ];
  rows.forEach(([name, segs], i) => {
    const y = 70 + i * 70;
    const t = el('text', { x: 60, y: y - 14, 'font-family': 'Space Grotesk, sans-serif', 'font-size': 13, fill: '#1d1f24' }, svg); t.textContent = name;
    el('line', { x1: X(0), x2: X(1.6), y1: y, y2: y, stroke: 'rgba(29,31,36,.15)', 'stroke-width': 8, 'stroke-linecap': 'round' }, svg);
    segs.forEach(([a, b, open]) => el('line', { x1: X(a), x2: X(b), y1: y, y2: y, stroke: i === 3 ? '#1f4d7a' : '#b0703c', 'stroke-width': 8, 'stroke-linecap': open ? 'butt' : 'round' }, svg));
  });
  [[0, '0'], [P.thresholds.causal, '4/5'], [1, '1'], [4 / 3, '4/3'], [1.6, '']].forEach(([m, l]) => {
    el('line', { x1: X(m), x2: X(m), y1: 320, y2: 330, stroke: '#5d6573' }, svg);
    const t = el('text', { x: X(m), y: 348, 'text-anchor': 'middle', 'font-family': 'Space Grotesk, sans-serif', 'font-size': 12, fill: '#5d6573' }, svg); t.textContent = l;
  });
  const tl = el('text', { x: X(1.6), y: 348, 'text-anchor': 'end', 'font-family': 'Space Grotesk, sans-serif', 'font-size': 13, fill: '#1d1f24' }, svg); tl.textContent = 'M₀';
  const cursor = el('line', { y1: 40, y2: 325, stroke: '#1d1f24', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, svg);
  const out = ctx.readout([['k', '$k = p_\\theta/\\rho$'], ['c', '$c_\\theta = \\sqrt{k}$'], ['ok', 'physical?']]);
  ctx.slider({ label: '$M_0$', min: 0.01, max: 0.99, step: 0.01, value: 0.5, fmt: v => v.toFixed(2), onInput: m => {
    cursor.setAttribute('x1', X(m)); cursor.setAttribute('x2', X(m));
    const k = P.kEOS(m); out('k', k.toFixed(3)); out('c', Math.sqrt(k).toFixed(3));
    out('ok', m < P.thresholds.causal ? 'yes' : 'no: c_θ > 1');
  } });
}

export function metricMatch(host, ctx) {
  const ch = chartHost(host);
  const c = chart(ch, { xlim: [0, 14], ylim: [0, 1.05], xlabel: 'R / M', ylabel: 'metric functions', label: 'The lapse −g_tt and 1/g_RR of JMN-1 joined continuously to Schwarzschild at R_b.' });
  c.legend([['−g_tt', 'l1'], ['1/g_RR', 'l3'], ['Schwarzschild, 1 − 2M/R', 'l2']], 'br');
  const sch = []; for (let R = 2; R <= 14; R += 0.05) sch.push([R, 1 - 2 / R]);
  c.line(sch, 'l2');
  let la = null, lb = null, vr = null;
  const out = ctx.readout([['rb', '$R_b/M$'], ['gtt', '$-g_{tt}$ at $R_b$'], ['grr', '$1/g_{RR}$ at $R_b$']]);
  ctx.slider({ label: '$M_0$', min: 0.05, max: 0.95, step: 0.01, value: 0.5, fmt: v => v.toFixed(2), onInput: m => {
    const s = P.jmn(m), A = [], iB = [];
    for (let R = 0.001; R <= 14; R += 0.03) {
      const inside = R < s.Rb;
      A.push([R, inside ? s.interior.A(R) : s.exterior.A(R)]);
      iB.push([R, inside ? 1 / s.interior.B(R) : 1 / s.exterior.B(R)]);
    }
    la = c.line(A, 'l1', la); lb = c.line(iB, 'l3', lb);
    if (vr) vr.remove(); vr = c.vline(s.Rb, 'vref', 'R_b');
    out('rb', fmt(s.Rb)); out('gtt', fmt(s.interior.A(s.Rb))); out('grr', fmt(1 / s.interior.B(s.Rb)));
  } });
}

// ---------------------------------------------------------------- chapter 5
export function regimes(host, ctx) {
  const cv = ctx.canvas(host, { label: 'The JMN-1 boundary radius compared with the Schwarzschild radii 2M, 3M and 6M as M0 changes.' });
  let m = 0.25;
  const draw = () => {
    const { g, w, h } = cv; g.clearRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.44, S = Math.min(w, h) * 0.38 / 8;
    const Rb = P.rbOf(m);
    g.fillStyle = 'rgba(176,112,60,.18)'; g.beginPath(); g.arc(cx, cy, Math.min(Rb, 12) * S, 0, TAU); g.fill();
    for (const [r, l] of [[2, '2M'], [3, '3M  photon sphere'], [6, '6M  ISCO']]) {
      g.strokeStyle = 'rgba(31,77,122,.6)'; g.setLineDash([4, 4]); g.beginPath(); g.arc(cx, cy, r * S, 0, TAU); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#1f4d7a'; g.font = '11px Space Grotesk, sans-serif'; g.fillText(l, cx + r * S * 0.71 + 4, cy - r * S * 0.71);
    }
    g.strokeStyle = '#b0703c'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, Math.min(Rb, 12) * S, 0, TAU); g.stroke(); g.lineWidth = 1;
    g.fillStyle = '#b0703c'; g.font = '600 12px Space Grotesk, sans-serif'; g.fillText('R_b', cx - 10, cy - Math.min(Rb, 12) * S - 6);
    // regime bar
    const y = h * 0.9, x0 = w * 0.08, x1 = w * 0.92, X = v => x0 + v * (x1 - x0);
    const segs = [[0, 1 / 3, 'continuous disc', '#b0703c'], [1 / 3, 2 / 3, 'R_b in (3M, 6M)', '#d8b48f'], [2 / 3, 1, 'photon sphere', '#1f4d7a']];
    segs.forEach(([a, b, l, col]) => { g.fillStyle = col; g.fillRect(X(a), y - 5, X(b) - X(a) - 2, 10); g.fillStyle = '#5d6573'; g.font = '11px Space Grotesk, sans-serif'; g.textAlign = 'center'; g.fillText(l, (X(a) + X(b)) / 2, y - 12); });
    g.fillText('4/5', X(0.8), y + 22); g.fillText('1/3', X(1 / 3), y + 22); g.fillText('2/3', X(2 / 3), y + 22); g.fillText('M₀', X(1), y + 22);
    g.fillStyle = '#1d1f24'; g.beginPath(); g.moveTo(X(m), y + 7); g.lineTo(X(m) - 6, y + 16); g.lineTo(X(m) + 6, y + 16); g.fill();
    g.textAlign = 'left';
  };
  cv.onResize = draw;
  const out = ctx.readout([['rb', '$R_b/M$'], ['ps', 'photon sphere'], ['disc', 'disc']]);
  ctx.slider({ label: '$M_0$', min: 0.17, max: 0.95, step: 0.005, value: m, fmt: v => v.toFixed(3), onInput: v => {
    m = v; draw();
    out('rb', fmt(P.rbOf(v)));
    out('ps', v > P.thresholds.photonSphere ? 'at 3M' : 'none');
    out('disc', v <= P.thresholds.continuousDisc + 1e-12 ? 'continuous' : v < P.thresholds.photonSphere ? 'gap (not shown)' : 'ISCO 6M');
  } });
}

// shared: top-down disc rendering with angular velocities from the metric
function discPanel(cv, { M0, rin, rmax = 24, t, logScale = false, coreR = 0 }) {
  const { g, w, h } = cv; g.clearRect(0, 0, w, h); stars(g, w, h, 8, 70);
  const cx = w / 2, cy = h / 2 + 8, S = Math.min(w, h) * 0.42;
  const map = r => logScale ? Math.max(0, (Math.log10(r) + 6) / (Math.log10(rmax) + 6)) : r / rmax;
  const s = M0 ? P.jmn(M0) : null;
  const n = logScale ? 120 : 46;
  for (let i = 0; i < n; i++) {
    const r = logScale ? Math.pow(10, -6 + (Math.log10(rmax) + 6) * (i + 0.5) / n) : rin + (rmax - rin) * (i + 0.5) / n;
    if (r < rin) continue;
    const g_ = s ? (r < s.Rb ? s.interior : s.exterior) : P.schwarzschild();
    const om = P.orbit(g_, r).W;
    const R = map(r) * S;
    const c = warm(logScale ? 0.95 - 0.35 * map(r) : 0.95 - 0.7 * map(r));
    const k = logScale ? 30 : 28;
    for (let j = 0; j < k; j++) {
      const a = j * TAU / k + i * 0.7 + Math.min(om, 2.5) * t * 1.2;
      g.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},.85)`;
      g.fillRect(cx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.42, 1.8, 1.8);
    }
  }
  if (s && s.Rb < rmax) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([3, 4]); g.beginPath(); g.ellipse(cx, cy, map(s.Rb) * S, map(s.Rb) * S * 0.42, 0, 0, TAU); g.stroke(); g.setLineDash([]); }
  if (!s) { g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, map(2) * S, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(cx, cy, map(6) * S, map(6) * S * 0.42, 0, 0, TAU); g.stroke(); }
  else if (coreR > 0) { g.fillStyle = 'rgba(90,46,18,.55)'; g.beginPath(); g.ellipse(cx, cy, Math.max(2, map(coreR) * S), Math.max(2, map(coreR) * S) * 0.42, 0, 0, TAU); g.fill(); }
  else glow(g, cx, cy, S * 0.12, '255,230,190', 0.9);
  return { cx, cy, S, map };
}

export function orbits(host, ctx) {
  host.classList.add('dark');
  const [a, b] = splitHost(host, ['Schwarzschild', 'JMN-1']);
  const ca = ctx.canvas(a, { label: 'Schwarzschild: the disc ends at the innermost stable orbit, 6M.' });
  const cb = ctx.canvas(b, { label: 'JMN-1: stable circular orbits continue all the way to the centre.' });
  let m = 0.25;
  ctx.loop(t => { discPanel(ca, { M0: 0, rin: 6, t }); discPanel(cb, { M0: m, rin: 0.05, t }); }, 2);
  const out = ctx.readout([['rb', '$R_b/M$'], ['ein', '$E$ at $R_b$'], ['sch', '$E$ at $6M$, Schwarzschild']]);
  ctx.slider({ label: '$M_0$ (continuous disc: $M_0 \\le 1/3$)', min: 0.08, max: P.thresholds.continuousDisc, step: 0.001, value: m, fmt: v => v.toFixed(3), onInput: v => {
    m = v; out('rb', fmt(P.rbOf(v))); out('ein', fmt(P.energyAt(v, P.rbOf(v) * (1 - 1e-12)), 4)); out('sch', fmt(P.orbit(P.schwarzschild(), 6).E, 4));
    if (ctx.reduced) { discPanel(ca, { M0: 0, rin: 6, t: 2 }); discPanel(cb, { M0: m, rin: 0.05, t: 2 }); }
  } });
  caption(host, 'Same mass, same outer disc · dashed: R_b · scale to 24M');
}

export function efficiency(host, ctx) {
  const ch = chartHost(host);
  const c = chart(ch, { xlim: [-6, 1.4], ylim: [0, 1], xlabel: 'log₁₀ (r_in / M)', ylabel: 'efficiency η = 1 − E(r_in)', yfmt: v => Math.round(v * 100) + '%', label: 'Radiative efficiency against the disc inner edge for JMN-1, compared with Schwarzschild and extreme Kerr.' });
  const eS = P.effSchwarzschild(), eK = P.effKerr(1);
  c.line([[-6, eS], [1.4, eS]], 'l2'); c.line([[-6, eK], [1.4, eK]], 'l3');
  c.legend([['JMN-1', 'l1'], ['Schwarzschild (ISCO 6M)', 'l2'], ['Kerr, a = 1 (max)', 'l3']], 'bl');
  let m = 0.25, lr = -3, line = null, dot = null;
  const out = ctx.readout([['j', 'JMN-1'], ['s', 'Schwarzschild'], ['k', 'Kerr max']]);
  const draw = () => {
    const pts = []; const Rb = P.rbOf(m);
    for (let x = -6; x <= Math.log10(Rb); x += 0.02) pts.push([x, P.efficiency(m, 10 ** x)]);
    line = c.line(pts, 'l1', line);
    if (dot) dot.remove();
    const e = P.efficiency(m, 10 ** lr); dot = c.dot(lr, e);
    out('j', pct(e)); out('s', pct(eS)); out('k', pct(eK));
  };
  ctx.slider({ label: '$M_0$', min: 0.05, max: P.thresholds.continuousDisc, step: 0.001, value: m, fmt: v => v.toFixed(3), onInput: v => { m = v; lr = Math.min(lr, Math.log10(P.rbOf(m))); draw(); } });
  ctx.slider({ label: 'disc inner edge $\\log_{10}(r_{\\rm in}/M)$', min: -6, max: Math.log10(6), step: 0.01, value: lr, fmt: v => v.toFixed(2), onInput: v => { lr = Math.min(v, Math.log10(P.rbOf(m))); draw(); } });
}

export function spectrum(host, ctx) {
  const ch = chartHost(host);
  const c = chart(ch, { xlim: [-5, 1], ylim: [-10, 0], xlabel: 'log₁₀ (hν / kT*)', ylabel: 'log₁₀ (ν L_ν,∞)', label: 'Thin-disc spectrum of JMN-1 compared with Schwarzschild.' });
  const xs = P.spectrumGrid(110);
  c.line(P.schwarzschildSpectrum(xs), 'l2');
  c.legend([['JMN-1 + Schwarzschild', 'l1'], ['Schwarzschild', 'l2']], 'bl');
  let line = null;
  const sch = P.schwarzschildSpectrum(xs);
  const peak = s => s.reduce((a, b) => b[1] > a[1] ? b : a);
  const out = ctx.readout([['pk', 'peak shift (dex)'], ['lp', 'peak height ratio'], ['eff', '$\\eta$ as $r_{\\rm in}\\to 0$']]);
  ctx.slider({ label: '$M_0$ (continuous disc)', min: 0.05, max: P.thresholds.continuousDisc, step: 0.005, value: 0.25, fmt: v => v.toFixed(3), onInput: m => {
    const s = P.jmnSpectrum(m, xs);
    line = c.line(s, 'l1', line);
    const a = peak(s), b = peak(sch);
    out('pk', '+' + (a[0] - b[0]).toFixed(2)); out('lp', (10 ** (a[1] - b[1])).toFixed(1) + '×'); out('eff', '→ 100%');
  } });
  caption(host, 'Computed live · one continuous disc, zero torque only at r_in');
}

// ---------- shadows ----------
export function renderImage(cv, profile, { fov = 10, I0, ring = null }) {
  const { g, w, h } = cv;
  const N = 220, img = g.createImageData(N, N);
  const { b, I } = profile, db = b[1] - b[0];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i / (N - 1) * 2 - 1) * fov, y = (j / (N - 1) * 2 - 1) * fov;
    const bb = Math.hypot(x, y);
    const k = Math.min(b.length - 2, Math.max(0, Math.floor((bb - b[0]) / db)));
    const u = Math.min(1, Math.max(0, (bb - b[k]) / db));
    const v = I[k] * (1 - u) + I[k + 1] * u;
    const c = warm(1 - Math.exp(-v / I0));
    const o = 4 * (j * N + i); img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255;
  }
  const off = document.createElement('canvas'); off.width = N; off.height = N; off.getContext('2d').putImageData(img, 0, 0);
  g.clearRect(0, 0, w, h); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  const S = Math.min(w, h) * 0.86, x0 = (w - S) / 2, y0 = (h - S) / 2 + 10;
  g.imageSmoothingEnabled = true; g.drawImage(off, x0, y0, S, S);
  if (ring) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.setLineDash([3, 4]); g.beginPath(); g.arc(x0 + S / 2, y0 + S / 2, ring / fov * S / 2, 0, TAU); g.stroke(); g.setLineDash([]); }
}

function shadowStep(host, ctx, { min, max, value, label }) {
  host.classList.add('dark');
  const [a, b] = splitHost(host, ['Schwarzschild black hole', 'JMN-1']);
  const ca = ctx.canvas(a, { label: 'Simulated image of optically thin, infalling gas around a Schwarzschild black hole: a dark shadow inside the photon ring.' });
  const cb = ctx.canvas(b, { label: 'Simulated image of the same gas around JMN-1 for the chosen M0.' });
  const fov = 10, bmax = fov * Math.SQRT2 + 0.1;
  const sch = P.intensityProfile(b => P.schwarzschildIntensity(b), bmax, 180);
  const I0 = Math.max(...sch.I) * 0.55, bc = P.criticalImpact();
  let m = value, jprof = null;
  const draw = () => { renderImage(ca, sch, { fov, I0, ring: bc }); if (jprof) renderImage(cb, jprof, { fov, I0, ring: m > P.thresholds.photonSphere ? bc : null }); };
  ca.onResize = draw; cb.onResize = draw;
  const out = ctx.readout([['rb', '$R_b/M$'], ['ps', 'photon sphere'], ['c', 'centre brightness ÷ Schwarzschild peak']]);
  ctx.slider({ label, min, max, step: 0.005, value, fmt: v => v.toFixed(3), onInput: v => {
    m = v; jprof = P.intensityProfile(b => P.jmnIntensity(v, b), bmax, 180); draw();
    out('rb', fmt(P.rbOf(v))); out('ps', v > P.thresholds.photonSphere ? 'yes, 3M' : 'none');
    out('c', fmt(jprof.I[0] / Math.max(...sch.I), 2));
  } });
  caption(host, `Computed live · port of JMN-shadow · dashed: b = 3√3 M = ${fmt(bc)} M · field ±${fov}M`);
}
export const shadowA = (h, c) => shadowStep(h, c, { min: 0.67, max: 0.95, value: 0.7, label: '$M_0 > 2/3$ (photon sphere outside $R_b$)' });
export const shadowB = (h, c) => shadowStep(h, c, { min: 0.1, max: 0.66, value: 0.5, label: '$M_0 < 2/3$ (no photon sphere)' });

// ---------------------------------------------------------------- chapter 6
export function jwst(host, ctx) {
  host.classList.add('dark');
  const cv = ctx.canvas(host, { label: 'A galaxy changes from blue and star-forming to red and quiescent.' });
  const r = rng(31), N = 1400;
  const pts = Array.from({ length: N }, () => { const rr = Math.pow(r(), 0.9); return { rr, th: r() * TAU, z: (r() - 0.5) * 0.25, sf: r() }; });
  ctx.loop(t => {
    const { g, w, h } = cv; g.clearRect(0, 0, w, h); stars(g, w, h, 12, 120);
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.4;
    const q = Math.min(1, Math.max(0, ((t % 10) - 2) / 5));
    for (const p of pts) {
      const a = p.th + t * 0.05 / (0.3 + p.rr);
      const x = cx + Math.cos(a) * p.rr * R, y = cy + Math.sin(a) * p.rr * R * 0.5 + p.z * R * 0.3;
      const blue = [150, 190, 255], red = [235, 150, 100];
      const c = blue.map((v, k) => v + (red[k] - v) * q);
      g.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${0.6 - 0.35 * p.rr})`; g.fillRect(x, y, 1.4, 1.4);
      if (p.sf > 0.985 && q < 0.6) glow(g, x, y, 6, '180,210,255', 0.8 * (1 - q / 0.6));
    }
    glow(g, cx, cy, R * 0.2, '255,214,160', 0.8);
    g.fillStyle = '#c9ced8'; g.font = '500 12px Space Grotesk, sans-serif';
    g.fillText(q < 0.5 ? 'forming stars' : 'quenched', 16, 24);
  }, 8);
  caption(host, 'Illustration · star formation shuts down');
}

export function outflow(host, ctx) {
  host.classList.add('dark');
  const cv = ctx.canvas(host, { label: 'An accretion disc drives fast outflows that push gas out of the galaxy.' });
  const r = rng(41), N = 500;
  const ps = Array.from({ length: N }, () => ({ a: (r() - 0.5) * 1.1, t0: r() * 4, up: r() < 0.5 ? -1 : 1, v: 0.6 + 0.6 * r() }));
  const gas = Array.from({ length: 200 }, () => ({ x: r(), y: r() }));
  ctx.loop(t => {
    const { g, w, h } = cv; g.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    for (const p of gas) {
      const dx = p.x - 0.5, dy = p.y - 0.5, d = Math.hypot(dx, dy) + 1e-3, push = 1 + 0.25 * ((t * 0.15) % 1);
      g.fillStyle = 'rgba(120,150,200,.35)'; g.beginPath(); g.arc(cx + dx / d * d * push * w, cy + dy / d * d * push * h, 2.2, 0, TAU); g.fill();
    }
    g.fillStyle = 'rgba(240,170,90,.85)'; g.beginPath(); g.ellipse(cx, cy, w * 0.18, h * 0.025, 0, 0, TAU); g.fill();
    glow(g, cx, cy, h * 0.12);
    for (const p of ps) {
      const s = ((t * p.v + p.t0) % 4) / 4, d = s * h * 0.5;
      const x = cx + Math.sin(p.a) * d, y = cy + p.up * Math.cos(p.a) * d;
      g.fillStyle = `rgba(255,230,200,${0.9 * (1 - s)})`; g.fillRect(x, y, 1.6, 1.6);
    }
  }, 2);
  caption(host, 'Illustration · sustained outflow clears the gas');
}

export function quench(host, ctx) {
  host.classList.add('dark');
  const [a, b] = splitHost(host, ['Disc (log radial scale)', '']);
  const cv = ctx.canvas(a, { label: 'The ultra-dense core shrinks and the inner edge of the disc moves inward.' });
  b.style.background = 'var(--paper)';
  const ch = chartHost(b);
  let m = 0.25, T = 0.1;
  const rin = (t, Rb) => Rb * Math.pow(10, -6 * t);      // schematic: inner edge shrinks with time
  const c = chart(ch, { xlim: [0, 1], ylim: [0, 1], xlabel: 'time (schematic)', ylabel: 'efficiency η', w: 360, h: 330, yfmt: v => Math.round(v * 100) + '%', label: 'Efficiency rising with time as the inner edge moves in, compared with the fixed Schwarzschild value.' });
  const eS = P.effSchwarzschild();
  c.line([[0, eS], [1, eS]], 'l2');
  c.legend([['JMN-1', 'l1'], ['Schwarzschild', 'l2']], 'br');
  let line = null, dot = null;
  const out = ctx.readout([['r', 'inner edge $r_{\\rm in}/M$'], ['e', '$\\eta$, JMN-1'], ['x', '$\\eta / \\eta_{\\rm Schw}$']]);
  const draw = () => {
    const Rb = P.rbOf(m), pts = [];
    for (let t = 0; t <= 1.0001; t += 0.01) pts.push([t, P.efficiency(m, rin(t, Rb))]);
    line = c.line(pts, 'l1', line);
    if (dot) dot.remove();
    const r = rin(T, Rb), e = P.efficiency(m, r);
    dot = c.dot(T, e);
    out('r', fmt(r)); out('e', pct(e)); out('x', (e / eS).toFixed(1) + '×');
  };
  ctx.loop(t => discPanel(cv, { M0: m, rin: rin(T, P.rbOf(m)), rmax: 40, t, logScale: true, coreR: rin(T, P.rbOf(m)) }), 2);
  ctx.slider({ label: 'time (schematic)', min: 0, max: 1, step: 0.005, value: T, fmt: v => v.toFixed(2), onInput: v => { T = v; draw(); if (ctx.reduced) discPanel(cv, { M0: m, rin: rin(T, P.rbOf(m)), rmax: 40, t: 2, logScale: true, coreR: rin(T, P.rbOf(m)) }); } });
  ctx.slider({ label: '$M_0$', min: 0.05, max: P.thresholds.continuousDisc, step: 0.005, value: m, fmt: v => v.toFixed(3), onInput: v => { m = v; draw(); } });
  caption(host, 'η from JMN-1 orbits');
}
