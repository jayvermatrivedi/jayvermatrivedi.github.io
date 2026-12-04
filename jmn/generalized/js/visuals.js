// Visuals for the generalized JMN part. Shares helpers and style with ../../js/visuals.js.
import { el, chart } from '../../js/plot.js';
import * as G from './gjmn.js';
import * as P from '../../js/physics.js';
import * as V0 from '../../js/visuals.js';

const INK = '#1d1f24', WARM = '#b0703c', FAINT = '#9aa0aa';
const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const span = (t, a, b) => ease((t - a) / (b - a));
function caption(host, text) { const d = document.createElement('div'); d.className = 'cap'; d.textContent = text; host.appendChild(d); }

// ---------------------------------------------------------------- chapter 0: the doodle
// A pen sketch of a working table: an open notebook, two cups of chai, a pencil.
// The question writes itself, the left page swaps the uniform mass function for the
// general one, and the density curve on the right page eases from flat to peaked.
// Fully static under reduced motion.
export function doodle(host, ctx) {
  const Q = ['What happens if we take', 'a general mass function?'];
  const SERIF = 'Source Serif 4, Georgia, serif';
  const svg = el('svg', { viewBox: '0 0 640 440', role: 'img',
    'aria-label': `Pen sketch of a table with an open notebook and two cups of chai, under the question “${Q.join(' ')}” On the left page, F(r) = M0 r³ is crossed out and replaced by F(r) = (M0 + Mn rⁿ) r³; on the right page, a density curve changes from flat to smoothly peaked.` }, host);
  const defs = el('defs', {}, svg);
  const uid = 'dd' + Math.random().toString(36).slice(2);
  const strokes = [];
  const pen = (d, w = 1.5, c = INK, parent = svg, fill = 'none') => {
    const p = el('path', { d, fill, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
    const len = p.getTotalLength ? p.getTotalLength() : 400;
    p.setAttribute('stroke-dasharray', `${len} ${len}`);
    strokes.push({ p, len }); return p;
  };
  const write = (parent, x, y, str, size, color, anchor = 'start', italic = true) => {
    const t = el('text', { x, y, 'text-anchor': anchor, 'font-family': SERIF, 'font-style': italic ? 'italic' : 'normal', 'font-size': size, fill: color }, parent);
    t.textContent = str; return t;
  };
  // reveal text left to right with a growing clip rectangle
  const reveal = (t, x, y, w, h) => {
    const id = uid + 'c' + defs.childNodes.length;
    const r = el('rect', { x, y, width: 0, height: h }, el('clipPath', { id }, defs));
    t.setAttribute('clip-path', `url(#${id})`); return { r, w };
  };

  // the question, with a hand-drawn underline
  const qs = Q.map((q, i) => { const t = write(svg, 320, 66 + i * 34, q, 26, INK, 'middle'); return reveal(t, 150, 40 + i * 34, 340, 36); });
  const under = pen('M206 118 C 270 113 370 112 436 116', 1.6, WARM);

  // table
  const table = [
    pen('M30 382 L610 382', 1.6), pen('M30 382 L30 392 L610 392 L610 382', 1.4),
    pen('M58 392 L62 440 M582 392 L578 440', 1.6),
  ];
  // open notebook in slight perspective
  const book = el('g', {}, svg);
  const pages = [
    pen('M130 372 C 190 362 270 364 318 374 L318 196 C 270 186 196 186 146 196 Z', 1.5, INK, book, '#fffdf8'),
    pen('M322 374 C 370 364 450 362 510 372 L494 196 C 444 186 370 186 322 196 Z', 1.5, INK, book, '#fffdf8'),
    pen('M320 196 L320 376', 1.0, FAINT, book),
    pen('M128 376 C 190 366 270 368 320 380 C 370 368 450 366 512 376', 1.0, FAINT, book),
  ];
  // left page: the mass function
  const lp = el('g', {}, book);
  const old = write(lp, 166, 244, 'F(r) = M₀ r³', 19, INK);
  const oldR = reveal(old, 160, 224, 140, 28);
  const strike = pen('M162 238 L292 236', 1.4, WARM, lp);
  const neu = write(lp, 160, 300, 'F(r) = (M₀ + Mₙ rⁿ) r³', 15, INK);
  const neuR = reveal(neu, 156, 280, 160, 28);
  const lnote = write(lp, 166, 338, 'uniform  →  general', 12, '#5d6573', 'start', false);
  lnote.setAttribute('font-family', 'Space Grotesk, sans-serif');
  // right page: density across the cloud
  const rp = el('g', {}, book);
  pen('M344 340 L476 340 M410 340 L410 222', 0.9, FAINT, rp);
  write(rp, 416, 232, 'ρ', 13, '#5d6573');
  const xl = write(rp, 410, 358, 'across the cloud', 10, '#5d6573', 'middle', false); xl.setAttribute('font-family', 'Space Grotesk, sans-serif');
  const ref = el('path', { d: 'M350 262 L470 262', stroke: FAINT, 'stroke-width': 1, 'stroke-dasharray': '3 3', fill: 'none' }, rp);
  const curve = el('path', { fill: 'none', stroke: WARM, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, rp);
  const curveD = s => { let d = ''; for (let i = 0; i <= 40; i++) { const x = -1 + i / 20, y = 262 + 62 * s * x * x; d += (i ? 'L' : 'M') + (410 + 60 * x).toFixed(1) + ' ' + y.toFixed(1); } return d; };

  // two cups of chai with steam, and a pencil
  const cup = x => [
    pen(`M${x} 340 L${x + 4} 374 C ${x + 8} 380 ${x + 40} 380 ${x + 44} 374 L${x + 48} 340 Z`, 1.5, INK, svg, '#fffdf8'),
    pen(`M${x + 48} 346 C ${x + 64} 346 ${x + 64} 364 ${x + 45} 366`, 1.3),
    pen(`M${x + 4} 346 C ${x + 18} 350 ${x + 32} 350 ${x + 46} 346`, 1.0, WARM),
    pen(`M${x + 16} 330 C ${x + 10} 318 ${x + 24} 312 ${x + 16} 298 M${x + 30} 330 C ${x + 24} 318 ${x + 38} 312 ${x + 30} 298`, 1.0, FAINT),
  ];
  const cups = [...cup(56), ...cup(532)];
  const pencil = [pen('M430 377 L512 369 L513 375 L431 382 Z', 1.3, INK, svg, '#fffdf8'), pen('M512 369 L527 371 L513 375', 1.3)];

  const fillsOf = arr => arr.map(s => s.p).filter(p => p.getAttribute('fill') !== 'none');
  const lenOf = new Map(strokes.map(r => [r.p, r.len]));
  const filled = fillsOf(strokes); filled.forEach(p => p.setAttribute('fill-opacity', 0));
  const groups = [[table, 0.0, 0.8], [pages, 0.3, 1.3], [cups, 0.8, 1.9], [pencil, 1.2, 1.9]];
  const flat = new Set([...table, ...pages, ...cups, ...pencil]);
  const draw = t => {
    groups.forEach(([arr, a, b]) => arr.forEach((e, i) => { const u = span(t, a + (b - a) * 0.5 * i / arr.length, b); e.setAttribute('stroke-dashoffset', (1 - u) * lenOf.get(e)); }));
    filled.forEach(p => p.setAttribute('fill-opacity', span(t, 1.0, 1.8)));
    rp.querySelectorAll('path').forEach(p => { if (!flat.has(p)) p.setAttribute('opacity', span(t, 1.6, 2.0)); });
    rp.querySelectorAll('text').forEach(p => p.setAttribute('opacity', span(t, 1.6, 2.0)));
    qs.forEach((q, i) => q.r.setAttribute('width', q.w * span(t, 1.9 + i * 0.9, 2.8 + i * 0.9)));
    under.setAttribute('stroke-dashoffset', (1 - span(t, 3.7, 4.1)) * lenOf.get(under));
    oldR.r.setAttribute('width', oldR.w * span(t, 2.0, 2.6));
    strike.setAttribute('stroke-dashoffset', (1 - span(t, 4.3, 4.7)) * lenOf.get(strike));
    neuR.r.setAttribute('width', neuR.w * span(t, 4.7, 5.6));
    lnote.setAttribute('opacity', span(t, 5.4, 5.9));
    const s = span(t, 5.2, 6.4);
    curve.setAttribute('d', curveD(s));
    ref.setAttribute('opacity', s);
  };
  // pages, text and curve start hidden; axes of the right page are separate strokes
  let done = false;
  ctx.loop(t => { if (done) return; draw(Math.min(t, 6.8)); done = t >= 6.8; }, 10);
}

// ---------------------------------------------------------------- bridge (end of the JMN-1 part)
// Uniform cloud (JMN-1) beside a smooth, centrally peaked overdensity. Illustration only.
export function bridge(host, ctx) {
  const svg = el('svg', { viewBox: '0 0 640 480', role: 'img', 'aria-label': 'Two clouds: on the left, uniform density, as in JMN-1; on the right, a smooth overdensity, densest at the centre and thinning towards its edge. Below each, its density across the cloud.' }, host);
  const defs = el('defs', {}, svg);
  const gid = 'bg' + Math.random().toString(36).slice(2);
  const gr = el('radialGradient', { id: gid }, defs);
  el('stop', { offset: '0', 'stop-color': WARM, 'stop-opacity': 0.85 }, gr);
  el('stop', { offset: '0.6', 'stop-color': WARM, 'stop-opacity': 0.35 }, gr);
  el('stop', { offset: '1', 'stop-color': WARM, 'stop-opacity': 0.06 }, gr);
  const panel = (cx, label, uniform) => {
    const g = el('g', {}, svg);
    el('circle', { cx, cy: 170, r: 105, fill: uniform ? WARM : `url(#${gid})`, 'fill-opacity': uniform ? 0.45 : 1, stroke: INK, 'stroke-opacity': 0.25 }, g);
    const t = el('text', { x: cx, y: 46, 'text-anchor': 'middle', 'font-family': 'Space Grotesk, sans-serif', 'font-size': 14, fill: INK }, g); t.textContent = label;
    // density across the diameter
    el('path', { d: `M${cx - 105} 410 L${cx + 105} 410 M${cx - 105} 410 L${cx - 105} 310`, stroke: FAINT, fill: 'none' }, g);
    let d = '';
    for (let i = 0; i <= 40; i++) { const x = -1 + i / 20, y = uniform ? 340 : 330 + 70 * x * x; d += (i ? 'L' : 'M') + (cx + 105 * x).toFixed(1) + ' ' + y.toFixed(1); }
    el('path', { d, stroke: WARM, 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }, g);
    const yl = el('text', { x: cx - 112, y: 318, 'text-anchor': 'end', 'font-family': 'Source Serif 4, serif', 'font-style': 'italic', 'font-size': 14, fill: '#5d6573' }, g); yl.textContent = 'ρ';
    const xl = el('text', { x: cx, y: 432, 'text-anchor': 'middle', 'font-family': 'Space Grotesk, sans-serif', 'font-size': 12, fill: '#5d6573' }, g); xl.textContent = 'across the cloud';
  };
  panel(170, 'JMN-1: uniform', true);
  panel(470, 'Realistic: smooth, peaked', false);
  caption(host, 'Illustration');
}

// ---------------------------------------------------------------- chapter 1: the mass function
const TAU = Math.PI * 2;
const fmt = (v, d = 3) => (Math.abs(v) < 1e-3 && v !== 0) ? v.toExponential(2) : (+v.toFixed(d)).toString();
function chartHost(host) { const d = document.createElement('div'); d.className = 'chartwrap'; host.appendChild(d); return d; }
function splitHost(host, labels, cls = '') {
  const s = document.createElement('div'); s.className = 'split ' + cls; host.appendChild(s);
  return labels.map(l => { const d = document.createElement('div'); s.appendChild(d); if (l) { const t = document.createElement('div'); t.className = 'lbl'; t.style.color = '#5d6573'; t.textContent = l; d.appendChild(t); } return d; });
}

// Shells fall inward; the mass inside each one stays the same. Illustration.
export function shells(host, ctx) {
  const cv = ctx.canvas(host, { label: 'Illustration: concentric shells contract and slow down; one highlighted shell keeps the same mass inside it throughout.' });
  const N = 7;
  ctx.loop(t => {
    const { g, w, h } = cv; g.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2 + 6, S = Math.min(w, h) * 0.42;
    const u = (t % 7) / 7, v = 1 - 0.45 * (1 - Math.exp(-4 * Math.min(u, 0.8)));   // slows down, then restarts
    for (let k = N; k >= 1; k--) {
      const R = (k / N) * S * v * (1 - 0.06 * (k / N) * (1 - v));
      g.fillStyle = `rgba(176,112,60,${0.05 + 0.03 * (N - k)})`;
      g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
      g.strokeStyle = k === 4 ? '#b0703c' : 'rgba(29,31,36,.18)'; g.lineWidth = k === 4 ? 2 : 1;
      g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
      if (k === 4) {
        g.fillStyle = '#b0703c'; g.font = 'italic 15px "Source Serif 4", serif';
        g.fillText('F(r) fixed', cx + R * 0.72 + 8, cy - R * 0.72);
      }
    }
    g.lineWidth = 1;
  }, 3);
  caption(host, 'Illustration · shells move, the mass inside each stays fixed');
}

// Initial density side by side: the JMN-1 assumption (uniform) and the GJMN assumption
// (smooth, centrally peaked), same total mass and same R_b, on the same axes.
export function massFunction(host, ctx) {
  const n = 2;
  const [left, right] = splitHost(host, ['JMN-1 assumption', 'GJMN assumption']);
  const chL = chartHost(left), chR = chartHost(right);
  let Rb = 2.9435, Mn = 0, cL = null, cR = null, lL = null, lR = null, dL = null, dR = null;
  const out = ctx.readout([['m0', '$M_0$ (GJMN)'], ['ratio', '$\\rho_i(r_b)/\\rho_i(0)$'], ['lim', 'lowest allowed $M_n$']]);
  // small cross-section of the cloud, shaded by density, drawn in the plot's corner
  const disc = (c, f, lo, hi, rb, old) => {
    if (old) old.remove();
    const g = el('g', {}, c.over), x0 = c.X(rb * 0.8), y0 = c.Y(hi - 0.02 * (hi - lo)), R = 26;
    for (let i = 24; i >= 1; i--) {
      const a = 0.12 + 0.75 * Math.max(0, (f(rb * (i - 0.5) / 24) - lo) / (hi - lo));
      el('circle', { cx: x0, cy: y0, r: R * i / 24, fill: `rgb(${255 + (176 - 255) * a | 0},${253 + (112 - 253) * a | 0},${248 + (60 - 248) * a | 0})` }, g);
    }
    el('circle', { cx: x0, cy: y0, r: R, fill: 'none', stroke: 'rgba(29,31,36,.3)' }, g);
    return g;
  };
  const draw = () => {
    const rb = Math.cbrt(Rb), M0 = G.m0Of(Rb, Mn, n), MJ = 2 * G.M / Rb;
    // axes span everything reachable at this R_b, so both panels share one scale
    const mL = G.mnMin(Rb, n), m0L = G.m0Of(Rb, mL, n);
    const hi = 3 * m0L, lo = Math.min(3 * MJ, G.rhoInitial(m0L, mL, n, rb));
    const pad = 0.1 * (hi - lo), ylim = [Math.max(0, lo - pad), hi + pad];
    if (!cL || cL.rbv !== Rb) {
      const opt = { xlim: [0, rb], ylim, xlabel: 'r (comoving, initial)', ylabel: 'initial density ρ_i', w: 320, h: 400 };
      cL = chart(chL, { ...opt, label: 'JMN-1: uniform initial density across the cloud.' });
      cR = chart(chR, { ...opt, label: 'Generalized JMN: initial density highest at the centre, falling smoothly to the edge.' });
      cL.rbv = Rb; lL = lR = dL = dR = null;
    }
    const pj = [], pg = [];
    for (let i = 0; i <= 80; i++) { const r = rb * i / 80; pj.push([r, 3 * MJ]); pg.push([r, G.rhoInitial(M0, Mn, n, r)]); }
    lL = cL.line(pj, 'l1', lL); lR = cR.line(pg, 'l4', lR);
    dL = disc(cL, () => 3 * MJ, lo, hi, rb, dL); dR = disc(cR, r => G.rhoInitial(M0, Mn, n, r), lo, hi, rb, dR);
    out('m0', fmt(M0, 4)); out('ratio', fmt(G.rhoInitial(M0, Mn, n, rb) / (3 * M0), 3)); out('lim', G.mnMin(Rb, n).toFixed(4));
  };
  const sMn = ctx.slider({ label: '$M_n$ ($n = 2$)', min: G.mnMin(Rb), max: 0, step: 0.0001, value: 0, fmt: v => v.toFixed(4), onInput: v => { Mn = v; draw(); } });
  ctx.slider({ label: '$R_b / \\mathbf{M}$', min: 2.6, max: 10, step: 0.0005, value: Rb, fmt: v => v.toFixed(4), onInput: v => {
    Rb = v; const lo = G.mnMin(Rb); sMn.min = lo; if (Mn < lo) { Mn = lo; sMn.value = lo; sMn.dispatchEvent(new Event('input')); } draw();
  } });
  // open on the paper's Fig. 1(a) example, easing in from the uniform cloud
  const target = -0.01, T = 1.6;
  if (ctx.reduced) { Mn = target; sMn.value = target; sMn.dispatchEvent(new Event('input')); }
  else ctx.loop(t => { if (t > T + 0.6) return; const u = Math.min(1, Math.max(0, (t - 0.6) / T)); const v = target * u * u * (3 - 2 * u); if (v !== Mn) { Mn = v; sMn.value = v; sMn.parentElement.querySelector('output').innerHTML = v.toFixed(4); draw(); } });
  caption(host, 'Eq. (21) · n = 2, 𝐌 = 1');
}

// ---------------------------------------------------------------- the story (paper, Sec. I)
function rng(seed = 1) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Collapse ends in a black hole or a naked singularity, depending on the initial data. Illustration.
export function outcomes(host, ctx) {
  host.classList.add('dark');
  const [a, b] = splitHost(host, ['Black hole', 'Naked singularity']);
  a.querySelector('.lbl').style.color = b.querySelector('.lbl').style.color = '#c9ced8';
  const ca = ctx.canvas(a, { label: 'A collapsing cloud forms an event horizon that hides its centre.' });
  const cb = ctx.canvas(b, { label: 'A collapsing cloud whose centre stays visible: light escapes from the singularity.' });
  const r = rng(5), parts = Array.from({ length: 260 }, () => ({ a: r() * TAU, d: Math.sqrt(r()) })), rays = Array.from({ length: 30 }, () => ({ a: r() * TAU, t0: r() * 2 }));
  ctx.loop(t => {
    const u = (t % 8) / 8, c = Math.min(1, u / 0.45);           // collapse progress
    for (const [cv, bh] of [[ca, true], [cb, false]]) {
      const { g, w, h } = cv; g.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2 + 10, R = Math.min(w, h) * 0.36;
      const shrink = 1 - 0.85 * (1 - Math.pow(1 - c, 2));
      for (const p of parts) { g.fillStyle = 'rgba(232,162,90,.75)'; g.fillRect(cx + Math.cos(p.a) * p.d * R * shrink, cy + Math.sin(p.a) * p.d * R * shrink, 1.6, 1.6); }
      if (u > 0.45) {
        const k = Math.min(1, (u - 0.45) / 0.15);
        if (bh) { g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, R * 0.22 * k, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([3, 4]); g.beginPath(); g.arc(cx, cy, R * 0.22 * k, 0, TAU); g.stroke(); g.setLineDash([]); }
        else {
          g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 2.2, 0, TAU); g.fill();
          for (const ray of rays) { const s = ((t + ray.t0) % 2) / 2, d = s * R * 1.5; g.fillStyle = `rgba(255,240,215,${k * (1 - s)})`; g.beginPath(); g.arc(cx + Math.cos(ray.a) * d, cy + Math.sin(ray.a) * d, 1.5, 0, TAU); g.fill(); }
        }
      }
    }
  }, 6.5);
  caption(host, 'Illustration · which forms depends on the initial density and velocity');
}

// A field of small primordial fluctuations (sum of random waves); an overdense peak is circled. Illustration.
const FIELD = (() => {
  const r = rng(17), waves = [];
  for (let i = 0; i < 90; i++) { const k = 2 * Math.PI * (2 + 6 * r()), th = r() * TAU; waves.push([k * Math.cos(th), k * Math.sin(th), r() * TAU, 1 / k]); }
  const f = (x, y) => { let s = 0; for (const [kx, ky, ph, A] of waves) s += A * Math.cos(kx * x + ky * y + ph); return s; };
  // locate the highest peak in the inner region
  let best = [0.5, 0.5], bv = -1e9;
  for (let i = 0; i <= 120; i++) for (let j = 0; j <= 90; j++) { const x = 0.2 + 0.6 * i / 120, y = 0.2 + 0.45 * j / 90, v = f(x, y); if (v > bv) { bv = v; best = [x, y]; } }
  return { f, peak: best, max: bv };
})();
function fieldImage(g, x0, y0, W, H, view, color, scale = 0) {
  const N = 150, M = Math.round(N * H / W), img = g.createImageData(N, M);
  let sd = 0; for (let k = 0; k < 400; k++) { const v = FIELD.f(k / 400, (k * 0.618) % 1); sd += v * v; } sd = Math.sqrt(sd / 400);
  const norm = scale || 2.2 * sd;
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const x = view.x + view.w * i / (N - 1), y = view.y + view.h * j / (M - 1), v = Math.max(-1, Math.min(1, FIELD.f(x, y) / norm));
    const c = color(v), o = 4 * (j * N + i); img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255;
  }
  const off = document.createElement('canvas'); off.width = N; off.height = M; off.getContext('2d').putImageData(img, 0, 0);
  g.imageSmoothingEnabled = true; g.drawImage(off, x0, y0, W, H);
}
const cmb = v => v > 0 ? [40 + 200 * v, 36 + 120 * v, 40 + 20 * v] : [40 - 10 * v, 36 + 20 * -v, 40 + 110 * -v];
export function seeds(host, ctx) {
  host.classList.add('dark');
  const cv = ctx.canvas(host, { label: 'A field of tiny random density fluctuations: warm patches slightly denser, blue patches slightly less dense. One overdense peak is circled.' });
  const draw = (t = 3) => {
    const { g, w, h } = cv; g.clearRect(0, 0, w, h);
    fieldImage(g, 0, 0, w, h, { x: 0, y: 0, w: 1, h: h / w }, cmb);
    const k = Math.min(1, Math.max(0, (t - 0.8) / 1.2)), [px, py] = FIELD.peak;
    g.strokeStyle = `rgba(255,255,255,${0.85 * k})`; g.lineWidth = 1.5; g.setLineDash([4, 4]);
    g.beginPath(); g.arc(px * w, py * w, 0.07 * w * (1.6 - 0.6 * k), 0, TAU); g.stroke(); g.setLineDash([]); g.lineWidth = 1;
    g.fillStyle = `rgba(255,255,255,${0.9 * k})`; g.font = '500 12px Space Grotesk, sans-serif'; g.fillText('an overdense region', px * w + 0.08 * w, py * w - 0.06 * w);
  };
  cv.onResize = () => draw(3);
  let done = false; ctx.loop(t => { if (done) return; draw(Math.min(t, 2.2)); done = t > 2.2; }, 3);
  caption(host, 'Illustration · small primordial fluctuations');
}

// Zoom on the peak: its density falls smoothly from the centre; JMN-1 replaces it by a uniform cloud.
export function peakProfile(host, ctx) {
  const [a, b] = splitHost(host, ['The overdense region', '']);
  const cv = ctx.canvas(a, { label: 'Close-up of the overdense region: densest at its centre, fading towards its edge.' });
  const ch = chartHost(b);
  const [px, py] = FIELD.peak, Rz = 0.13;
  // angle-averaged profile around the peak, normalised to the peak
  const prof = []; for (let i = 0; i <= 60; i++) { const r = Rz * i / 60; let s = 0; for (let k = 0; k < 48; k++) { const th = TAU * k / 48; s += FIELD.f(px + r * Math.cos(th), py + r * Math.sin(th)); } prof.push([r / Rz, s / 48 / FIELD.max]); }
  const edge = (prof.find(p => p[1] <= 0) || prof[prof.length - 1])[0];
  let mean = 0, cnt = 0; prof.forEach(([x, v]) => { if (x <= edge) { mean += v * x * x; cnt += x * x; } }); mean /= cnt;   // volume-weighted mean inside the edge
  const c = chart(ch, { xlim: [0, 1], ylim: [-0.2, 1.1], xlabel: 'distance from the centre', ylabel: 'overdensity / peak value', w: 340, h: 380, label: 'Density across the overdense region: smooth and peaked, compared with a uniform cloud of the same mean.' });
  c.line(prof, 'l4');
  c.line([[0, mean], [edge, mean], [edge, 0], [1, 0]], 'l1');
  c.legend([['real profile: smooth, peaked', 'l4'], ['uniform cloud (JMN-1)', 'l1']], 'tr');
  cv.onResize = () => {
    const { g, w, h } = cv; g.clearRect(0, 0, w, h);
    const S = Math.min(w, h) * 0.8, x0 = (w - S) / 2, y0 = (h - S) / 2 + 10;
    fieldImage(g, x0, y0, S, S, { x: px - Rz, y: py - Rz, w: 2 * Rz, h: 2 * Rz }, cmb, FIELD.max);
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.setLineDash([4, 4]); g.beginPath(); g.arc(x0 + S / 2, y0 + S / 2, S / 2 * edge, 0, TAU); g.stroke(); g.setLineDash([]);
  };
  cv.onResize();
  caption(host, 'Illustration · same field as before, zoomed in');
}

// ---------------------------------------------------------------- chapter 2: the metric
// −g_tt and 1/g_RR of GJMN (eq. 23) joined to Schwarzschild (eq. 24), with JMN-1 at the same R_b
export function metricMatch(host, ctx) {
  const n = 2, ch = chartHost(host);
  const c = chart(ch, { xlim: [0, 12], ylim: [0, 1.05], xlabel: 'R / 𝐌', ylabel: 'metric functions', label: 'Metric functions of the generalized JMN interior joined to Schwarzschild at R_b, with JMN-1 for the same R_b.' });
  c.legend([['GJMN  −g_tt', 'l4'], ['GJMN  1/g_RR', 'l3'], ['JMN-1  −g_tt', 'l1'], ['Schwarzschild  1 − 2𝐌/R', 'l2']], 'br');
  const sch = []; for (let R = 2; R <= 12; R += 0.05) sch.push([R, 1 - 2 / R]);
  c.line(sch, 'l2');
  let Rb = 2.9435, Mn = -0.01, la = null, lb = null, lj = null, vr = null;
  const out = ctx.readout([['m0', '$M_0$'], ['gtt', '$-g_{tt}$ at $R_b$'], ['jump', 'jump in $\\partial_R g_{tt}$ at $R_b$']]);
  const draw = () => {
    const M0 = G.m0Of(Rb, Mn, n), s = G.gjmn(M0, Mn, n, Rb), j = G.jmnSameRb(Rb), A = [], iB = [], AJ = [];
    for (let R = 0.002; R <= 12; R += 0.02) {
      const inside = R < Rb;
      A.push([R, inside ? s.interior.A(R) : s.exterior.A(R)]);
      iB.push([R, inside ? 1 / s.interior.B(R) : 1 / s.exterior.B(R)]);
      if (inside) AJ.push([R, j.interior.A(R)]);
    }
    lj = c.line(AJ, 'l1', lj); la = c.line(A, 'l4', la); lb = c.line(iB, 'l3', lb);
    if (vr) vr.remove(); vr = c.vline(Rb, 'vref', 'R_b');
    out('m0', fmt(M0, 4)); out('gtt', fmt(s.interior.A(Rb), 4));
    out('jump', fmt(Math.abs(s.interior.dA(Rb * (1 - 1e-12)) - s.exterior.dA(Rb)), 2));
  };
  const sMn = ctx.slider({ label: '$M_n$ ($n = 2$)', min: G.mnMin(Rb), max: 0, step: 0.0001, value: Mn, fmt: v => v.toFixed(4), onInput: v => { Mn = v; draw(); } });
  ctx.slider({ label: '$R_b / \\mathbf{M}$', min: 2.6, max: 10, step: 0.0005, value: Rb, fmt: v => v.toFixed(4), onInput: v => {
    Rb = v; const lo = G.mnMin(Rb); sMn.min = lo; if (Mn < lo) { Mn = lo; sMn.value = lo; sMn.dispatchEvent(new Event('input')); } draw();
  } });
  caption(host, 'Eqs. (23)–(24) · n = 2, 𝐌 = 1');
}

// ================================================================ chapters 4–8
// Shared controls: Mn and R_b sliders. The Mn range follows R_b (lower(R_b) to 0).
function params(ctx, { Rb, Mn, rb = [2.6, 10], lower = G.mnMin, draw, n = 2 }) {
  const st = { Rb, Mn, n, get M0() { return G.m0Of(st.Rb, st.Mn, n); } };
  const sMn = ctx.slider({ label: '$M_n$ ($n = 2$)', min: lower(Rb), max: 0, step: 0.0001, value: Mn, fmt: v => v.toFixed(4), onInput: v => { st.Mn = v; draw(st); } });
  ctx.slider({ label: '$R_b / \\mathbf{M}$', min: rb[0], max: rb[1], step: 0.0005, value: Rb, fmt: v => v.toFixed(4), onInput: v => {
    st.Rb = v; const lo = lower(v); sMn.min = lo;
    if (st.Mn < lo) { st.Mn = lo; sMn.value = lo; sMn.parentElement.querySelector('output').innerHTML = lo.toFixed(4); }
    draw(st);
  } });
  return st;
}
const mark = ok => ok ? '✓ yes' : '✗ no';

// ---------------------------------------------------------------- 4 · physical conditions
// M(R) = M0 + Mn R^{n/3} across the interior against the thresholds of Sec. III.
export function conditionsPlot(host, ctx) {
  const ch = chartHost(host);
  const c = chart(ch, { xlim: [0, 1], ylim: [0, 1.45], xlabel: 'R / R_b', ylabel: 'M(R) = M₀ + Mₙ R^{n/3}', label: 'The function M(R) across the interior for GJMN and JMN-1, against the limits 4/5 (sound speed), 1 (horizon) and 4/3 (weak energy).' });
  [[0.8, 'c_θ = 1  (4/5)'], [1, 'horizon  (1)'], [4 / 3, 'k = −1  (4/3)']].forEach(([y, l]) => {
    c.line([[0, y], [1, y]], 'vref');
    const t = el('text', { x: c.X(0.02), y: c.Y(y) - 5, class: 'reflabel' }, c.over); t.textContent = l;
  });
  c.legend([['GJMN', 'l4'], ['JMN-1, same R_b', 'l1']], 'br');
  let lg = null, lj = null;
  const out = ctx.readout([['h', 'no horizon'], ['w', 'weak energy'], ['c', '$c_\\theta < 1$'], ['rho', '$\\rho_e > 0$ at $R_b$']]);
  params(ctx, { Rb: 4, Mn: -0.05, rb: [2.6, 10], lower: Rb => 1.6 * G.mnMin(Rb) - 0.02, draw: st => {
    const { Rb, Mn, n } = st, M0 = st.M0, pg = [], pj = [];
    for (let i = 0; i <= 100; i++) { const x = i / 100, R = x * Rb; pg.push([x, G.mOf(M0, Mn, n, R)]); pj.push([x, 2 / Rb]); }
    lj = c.line(pj, 'l1', lj); lg = c.line(pg, 'l4', lg);
    const k = G.conditions(M0, Mn, n, Rb);
    out('h', mark(k.noHorizon)); out('w', mark(k.wec)); out('c', mark(k.causal)); out('rho', mark(k.density));
  } });
  caption(host, 'Sec. III · M is largest at the centre (= M₀), ρ smallest at the edge · n = 2, 𝐌 = 1');
}

// The lowest allowed Mn against R_b, from each condition; the allowed band shrinks as R_b grows.
export function boundsPlot(host, ctx) {
  const ch = chartHost(host);
  const c = chart(ch, { xlim: [2.5, 20], ylim: [-0.2, 0], xlabel: 'R_b / 𝐌', ylabel: 'lowest allowed Mₙ', label: 'Allowed range of Mn against the boundary radius: between zero and the tighter of the density and sound-speed bounds.' });
  const dens = [], caus = [], both = [];
  for (let R = 2.5; R <= 20.001; R += 0.05) {
    dens.push([R, -6 / (2 * Math.pow(R, 5 / 3))]); caus.push([R, -(0.8 - 2 / R) / Math.pow(R, 2 / 3)]); both.push([R, G.mnMin(R)]);
  }
  const area = both.map(p => c.X(p[0]).toFixed(1) + ',' + c.Y(p[1]).toFixed(1)).join(' ');
  el('polygon', { points: `${c.X(2.5)},${c.Y(0)} ${area} ${c.X(20)},${c.Y(0)}`, fill: 'rgba(138,111,176,.16)' }, c.layer);
  c.line(dens, 'l3'); c.line(caus, 'l2'); c.line(both, 'l4');
  c.legend([['ρ > 0 at the edge', 'l3'], ['c_θ < 1 at the centre', 'l2'], ['allowed: above both', 'l4']], 'br');
  let v = null, d = null;
  const out = ctx.readout([['mn', 'allowed $M_n$'], ['m0', 'allowed $M_0$'], ['j', 'JMN-1 $M_0$']]);
  ctx.slider({ label: '$R_b / \\mathbf{M}$', min: 2.55, max: 20, step: 0.01, value: 6, fmt: x => x.toFixed(2), onInput: R => {
    if (v) v.remove(); if (d) d.remove();
    v = c.vline(R, 'vref'); d = c.dot(R, G.mnMin(R));
    out('mn', `${G.mnMin(R).toFixed(4)} to 0`); out('m0', `${fmt(2 / R, 4)} to ${fmt(G.m0Of(R, G.mnMin(R)), 4)}`); out('j', fmt(2 / R, 4));
  } });
  caption(host, 'Bounds on Mₙ (cf. eqs. 25–26) · n = 2, 𝐌 = 1');
}

// Fig. 2: the allowed (M0, Mn) plane, traced by R_b, in the paper's two regimes.
export function paramSpace(host, ctx) {
  const [a, b] = splitHost(host, ['2.5𝐌 < R_b < 3𝐌', 'R_b ≥ 6𝐌']);
  const mk = (h, xlim, ylim, Rs, label) => {
    const c = chart(chartHost(h), { xlim, ylim, xlabel: 'M₀', ylabel: 'Mₙ', w: 320, h: 400, xticks: 4, label });
    Rs.forEach((R, i) => {
      const lo = G.mnMin(R); if (lo >= 0) return;
      const p = []; for (let k = 0; k <= 30; k++) { const mn = lo * k / 30; p.push([G.m0Of(R, mn), mn]); }
      const l = c.line(p, 'l4'); l.style.strokeOpacity = 0.35; l.style.strokeWidth = 1.2;
    });
    const j = []; Rs.forEach(R => j.push([2 / R, 0])); c.line(j, 'l1').style.strokeWidth = 4;
    return c;
  };
  const RA = [], RB = []; for (let R = 2.51; R < 3; R += 0.01) RA.push(R); for (let R = 6; R <= 40; R *= 1.03) RB.push(R);
  const ca = mk(a, [0.66, 0.82], [-0.08, 0.005], RA, 'Allowed GJMN parameters for boundary radii between 2.5M and 3M; JMN-1 is the line Mn = 0.');
  const cb = mk(b, [0, 0.85], [-0.16, 0.005], RB, 'Allowed GJMN parameters for boundary radii of 6M and beyond; JMN-1 is the line Mn = 0.');
  ca.legend([['GJMN, one R_b each', 'l4'], ['JMN-1 (Mₙ = 0)', 'l1']], 'bl');
  ca.dot(0.7, -0.01); cb.dot(G.m0Of(6, -0.005), -0.005);
  let hl = null;
  const out = ctx.readout([['rb', '$R_b/\\mathbf{M}$'], ['mn', '$M_n$ range'], ['m0', '$M_0$ range']]);
  ctx.slider({ label: 'highlight $R_b / \\mathbf{M}$', min: 2.55, max: 12, step: 0.005, value: 2.9435, fmt: x => x.toFixed(3), onInput: R => {
    if (hl) hl.remove();
    const c = R < 3 ? ca : cb, lo = G.mnMin(R);
    if (R >= 3 && R < 6) { hl = null; out('rb', fmt(R) + ' (between regimes)'); out('mn', `${lo.toFixed(4)} to 0`); out('m0', '–'); return; }
    const p = []; for (let k = 0; k <= 30; k++) { const mn = lo * k / 30; p.push([G.m0Of(R, mn), mn]); }
    hl = c.line(p, 'l4'); hl.style.strokeWidth = 3.5;
    out('rb', fmt(R)); out('mn', `${lo.toFixed(4)} to 0`); out('m0', `${fmt(2 / R, 4)} to ${fmt(G.m0Of(R, lo), 4)}`);
  } });
  caption(host, 'Cf. Fig. 2 · dots: the paper’s examples · n = 2, 𝐌 = 1');
}

// R_b against 2M, the photon sphere 3M and the ISCO 6M. Illustration with live numbers.
export function regimesG(host, ctx) {
  const cv = ctx.canvas(host, { label: 'The boundary radius of the cloud compared with 2M, the photon sphere at 3M and the innermost stable circular orbit at 6M.' });
  let Rb = 2.9435;
  const draw = () => {
    const { g, w, h } = cv; g.clearRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.47, S = Math.min(w, h) * 0.42 / 10;
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, Rb * S);
    gr.addColorStop(0, 'rgba(138,111,176,.55)'); gr.addColorStop(1, 'rgba(138,111,176,.12)');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, Rb * S, 0, TAU); g.fill();
    for (const [r, l] of [[2, '2𝐌'], [3, '3𝐌  photon sphere'], [6, '6𝐌  ISCO']]) {
      g.strokeStyle = 'rgba(31,77,122,.65)'; g.setLineDash([4, 4]); g.beginPath(); g.arc(cx, cy, r * S, 0, TAU); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#1f4d7a'; g.font = '11px Space Grotesk, sans-serif'; g.fillText(l, cx + r * S * 0.71 + 4, cy - r * S * 0.71);
    }
    g.strokeStyle = '#8a6fb0'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, Rb * S, 0, TAU); g.stroke(); g.lineWidth = 1;
    g.fillStyle = '#8a6fb0'; g.font = '600 12px Space Grotesk, sans-serif'; g.textAlign = 'center'; g.fillText('R_b', cx, cy + Rb * S + 16); g.textAlign = 'left';
  };
  cv.onResize = draw;
  const out = ctx.readout([['ps', 'photon sphere'], ['disc', 'accretion disc'], ['m0', 'JMN-1 $M_0 = 2\\mathbf{M}/R_b$']]);
  ctx.slider({ label: '$R_b / \\mathbf{M}$', min: 2.55, max: 10, step: 0.005, value: Rb, fmt: v => v.toFixed(3), onInput: v => {
    Rb = v; draw();
    out('ps', v < 3 ? 'at 3𝐌, outside' : 'none');
    out('disc', v >= 6 ? 'continuous to the centre' : v < 3 ? 'ends at the ISCO, 6𝐌' : 'not studied');
    out('m0', fmt(2 / v, 4));
  } });
  caption(host, 'R_b > 2𝐌 always; with c_θ < 1, R_b > 2.5𝐌 · scale to 10𝐌');
}

// Fig. 1(b, d): equilibrium density, GJMN beside JMN-1 with the same R_b, against physical radius.
export function eqDensity(host, ctx) {
  const ch = chartHost(host);
  const c = chart(ch, { xlim: [-3, 1.1], ylim: [-2, 6], xlabel: 'log₁₀ (R / 𝐌)', ylabel: 'log₁₀ ρ_e', label: 'Equilibrium density against radius for GJMN and for JMN-1 with the same boundary radius.' });
  c.legend([['GJMN', 'l4'], ['JMN-1, same R_b', 'l1']], 'tr');
  let lg = null, lj = null, vr = null;
  const out = ctx.readout([['m0', '$M_0$'], ['ratio', '$\\rho_e^{\\rm GJMN}/\\rho_e^{\\rm JMN}$ at $R_b$'], ['slope', 'near $R = 0$']]);
  params(ctx, { Rb: 2.9435, Mn: -0.01, rb: [2.6, 12], draw: st => {
    const { Rb, Mn, n } = st, M0 = st.M0, pg = [], pj = [];
    for (let x = -3; x <= Math.log10(Rb); x += 0.02) { const R = 10 ** x; pg.push([x, Math.log10(G.rhoEq(M0, Mn, n, R))]); pj.push([x, Math.log10(G.rhoEq(2 / Rb, 0, n, R))]); }
    lj = c.line(pj, 'l1', lj); lg = c.line(pg, 'l4', lg);
    if (vr) vr.remove(); vr = c.vline(Math.log10(Rb), 'vref', 'R_b');
    out('m0', fmt(M0, 4)); out('ratio', fmt(G.rhoEq(M0, Mn, n, Rb) / G.rhoEq(2 / Rb, 0, n, Rb), 3)); out('slope', 'ρ_e ∝ R⁻²');
  } });
  caption(host, 'Eq. (18) with v_e = r², R = r³ · cf. Fig. 1(b, d) · n = 2, 𝐌 = 1');
}

// ---------------------------------------------------------------- 5 · the singularity
// Outgoing radial light from the centre: coordinate time to reach each radius (eq. 27).
export function lightEscape(host, ctx) {
  const ch = chartHost(host);
  let c = null, lg = null, lj = null;
  const out = ctx.readout([['m0', '$M_0$'], ['tg', 'GJMN: time to $R_b$'], ['tj', 'JMN-1: time to $R_b$']]);
  const curve = (s, Rb) => { const p = [[0, 0]]; for (let i = 1; i <= 50; i++) p.push([i / 50, G.lightTime(s, 1e-8 * Rb, i / 50 * Rb, 300)]); return p; };
  params(ctx, { Rb: 6, Mn: -0.005, rb: [2.6, 12], draw: st => {
    const { Rb, Mn, n } = st, M0 = st.M0, s = G.gjmn(M0, Mn, n, Rb), j = G.jmnSameRb(Rb);
    const tg = G.lightTime(s, 1e-8 * Rb, Rb, 800), tj = G.lightTime(j, 1e-8 * Rb, Rb, 800);
    const top = Math.min(400, 1.15 * Math.max(...[tg, tj].filter(isFinite), 10));
    c = chart(ch, { xlim: [0, 1], ylim: [0, top], xlabel: 'R / R_b', ylabel: 'coordinate time t / 𝐌 from R = 0', label: 'Time for an outgoing radial light ray to travel from the central singularity to each radius, for GJMN and for JMN-1 with the same boundary.' });
    c.legend([['GJMN', 'l4'], ['JMN-1, same R_b', 'l1']], 'tl');
    if (isFinite(tj)) c.line(curve(j, Rb), 'l1');
    if (isFinite(tg)) c.line(curve(s, Rb), 'l4');
    const show = t => isFinite(t) ? fmt(t, 3) + ' 𝐌' : '∞ (M₀ ≥ 2/3)';
    out('m0', fmt(M0, 4)); out('tg', show(tg)); out('tj', show(tj));
  } });
  caption(host, 'dR/dt = √(−g_tt / g_RR) from eq. (23) · near R = 0, dR/dt ∝ R^{M₀/(2(1−M₀))}');
}

// Eq. (28): Kretschmann scalar inside, joined to Schwarzschild 48𝐌²/R⁶ outside.
export function curvature(host, ctx) {
  const ch = chartHost(host);
  const c = chart(ch, { xlim: [-4, 1.2], ylim: [-4, 18], xlabel: 'log₁₀ (R / 𝐌)', ylabel: 'log₁₀ K', label: 'Kretschmann curvature scalar against radius for GJMN and JMN-1, diverging at the centre, with Schwarzschild outside.' });
  c.legend([['GJMN', 'l4'], ['JMN-1, same R_b', 'l1'], ['Schwarzschild, 48𝐌²/R⁶', 'l2']], 'bl');
  let lg = null, lj = null, ls = null, vr = null;
  const out = ctx.readout([['k0', '$K$ at $R = 10^{-4}\\,\\mathbf{M}$'], ['ratio', 'GJMN ÷ JMN-1 there'], ['lim', 'as $R \\to 0$']]);
  params(ctx, { Rb: 2.9435, Mn: -0.01, rb: [2.6, 12], draw: st => {
    const { Rb, Mn, n } = st, M0 = st.M0, pg = [], pj = [], ps = [];
    for (let x = -4; x <= 1.2; x += 0.02) {
      const R = 10 ** x;
      if (R < Rb) { pg.push([x, Math.log10(G.kretschmann(M0, Mn, n, R))]); pj.push([x, Math.log10(G.kretschmann(2 / Rb, 0, n, R))]); }
      else ps.push([x, Math.log10(48 / R ** 6)]);
    }
    lj = c.line(pj, 'l1', lj); lg = c.line(pg, 'l4', lg); ls = c.line(ps, 'l2', ls);
    if (vr) vr.remove(); vr = c.vline(Math.log10(Rb), 'vref', 'R_b');
    const kg = G.kretschmann(M0, Mn, n, 1e-4), kj = G.kretschmann(2 / Rb, 0, n, 1e-4);
    out('k0', kg.toExponential(2)); out('ratio', fmt(kg / kj, 3)); out('lim', 'K ∝ R⁻⁴ → ∞');
  } });
  caption(host, 'Eq. (28) · n = 2, 𝐌 = 1');
}

// ---------------------------------------------------------------- 6 · the shadow
// Fig. 3: U_eff = A/r² for GJMN, JMN-1 (same R_b) and Schwarzschild.
export function potential(host, ctx) {
  const ch = chartHost(host);
  const c = chart(ch, { xlim: [0, 10], ylim: [0, 0.16], xlabel: 'r / 𝐌', ylabel: 'U_eff = A / r²', label: 'Effective potential for light in GJMN and JMN-1 with the same boundary, joined to Schwarzschild.' });
  c.legend([['GJMN', 'l4'], ['JMN-1, same R_b', 'l1'], ['Schwarzschild', 'l2']], 'tr');
  const sch = []; for (let r = 2.02; r <= 10; r += 0.02) sch.push([r, (1 - 2 / r) / (r * r)]);
  c.line(sch, 'l2');
  let lg = null, lj = null, vr = null, d = null;
  const out = ctx.readout([['ps', 'photon sphere'], ['b', 'shadow radius $\\beta_{ph}$'], ['m0', '$M_0$ (GJMN / JMN-1)']]);
  params(ctx, { Rb: 2.9435, Mn: -0.01, rb: [2.6, 8], draw: st => {
    const { Rb, Mn, n } = st, M0 = st.M0, s = G.gjmn(M0, Mn, n, Rb), j = G.jmnSameRb(Rb), pg = [], pj = [];
    for (let r = 0.01; r <= 10; r += 0.02) { pg.push([r, G.uEff(s, r)]); pj.push([r, G.uEff(j, r)]); }
    lj = c.line(pj, 'l1', lj); lg = c.line(pg, 'l4', lg);
    if (vr) vr.remove(); vr = c.vline(Rb, 'vref', 'R_b');
    if (d) { d.remove(); d = null; }
    if (Rb < 3) d = c.dot(3, 1 / 27);
    out('ps', Rb < 3 ? 'r = 3𝐌, in the exterior' : 'none');
    out('b', Rb < 3 ? `3√3 𝐌 = ${fmt(3 * Math.sqrt(3))} 𝐌` : 'no shadow');
    out('m0', `${fmt(M0, 4)} / ${fmt(2 / Rb, 4)}`);
  } });
  caption(host, 'Eqs. (30)–(33) · cf. Fig. 3 · n = 2, 𝐌 = 1');
}

// Fig. 4(a): observed intensity against impact parameter.
export function intensityPlot(host, ctx) {
  const ch = chartHost(host);
  const c = chart(ch, { xlim: [0, 14], ylim: [0, 1.1], xlabel: 'impact parameter β / 𝐌', ylabel: 'intensity (÷ Schwarzschild peak)', label: 'Observed intensity against impact parameter for GJMN, JMN-1 with the same boundary, and Schwarzschild.' });
  c.legend([['GJMN', 'l4'], ['JMN-1, same R_b', 'l1'], ['Schwarzschild', 'l2']], 'tr');
  const sch = P.intensityProfile(b => P.schwarzschildIntensity(b), 14, 180), I0 = Math.max(...sch.I);
  const norm = pr => pr.b.map((b, i) => [b, pr.I[i] / I0]);
  c.line(norm(sch), 'l2');
  let lg = null, lj = null;
  const out = ctx.readout([['pk', 'GJMN peak at'], ['c', 'GJMN centre brightness'], ['d', 'largest GJMN − JMN-1']]);
  params(ctx, { Rb: 2.9435, Mn: -0.01, rb: [2.6, 8], draw: st => {
    const { Rb, Mn, n } = st, s = G.gjmn(st.M0, Mn, n, Rb), j = G.jmnSameRb(Rb);
    const pg = P.intensityProfile(b => G.intensity(s, b), 14, 180), pj = P.intensityProfile(b => G.intensity(j, b), 14, 180);
    lj = c.line(norm(pj), 'l1', lj); lg = c.line(norm(pg), 'l4', lg);
    const k = pg.I.indexOf(Math.max(...pg.I));
    out('pk', `β = ${fmt(pg.b[k], 3)} 𝐌`); out('c', fmt(pg.I[0] / I0, 3));
    out('d', fmt(Math.max(...pg.I.map((v, i) => Math.abs(v - pj.I[i]))) / I0, 2));
  } });
  caption(host, 'Eqs. (34)–(40), port of the shadow notebook · observer at 50𝐌 · cf. Fig. 4(a)');
}

// Fig. 4(b): simulated images, JMN-1 beside GJMN.
function shadowImages(host, ctx, { Rb0, Mn0, rb, fixed = false }) {
  host.classList.add('dark');
  const [a, b] = splitHost(host, ['JMN-1', 'GJMN']);
  a.querySelector('.lbl').style.color = ''; b.querySelector('.lbl').style.color = '';
  const ca = ctx.canvas(a, { label: 'Simulated image of optically thin infalling gas around JMN-1 with the chosen boundary radius.' });
  const cb = ctx.canvas(b, { label: 'Simulated image of the same gas around GJMN with the chosen parameters.' });
  const fov = 10, bmax = fov * Math.SQRT2 + 0.1, bc = P.criticalImpact();
  const I0 = Math.max(...P.intensityProfile(b => P.schwarzschildIntensity(b), bmax, 180).I) * 0.55;
  let pj = null, pg = null, ring = null;
  const draw = () => { if (pj) V0.renderImage(ca, pj, { fov, I0, ring }); if (pg) V0.renderImage(cb, pg, { fov, I0, ring }); };
  ca.onResize = draw; cb.onResize = draw;
  const out = ctx.readout([['ps', 'photon sphere'], ['r', 'shadow radius'], ['c', 'centre: GJMN ÷ JMN-1']]);
  const update = st => {
    const { Rb, Mn, n } = st, s = G.gjmn(st.M0, Mn, n, Rb), j = G.jmnSameRb(Rb);
    pj = P.intensityProfile(b => G.intensity(j, b), bmax, 180); pg = P.intensityProfile(b => G.intensity(s, b), bmax, 180);
    ring = Rb < 3 ? bc : null; draw();
    out('ps', Rb < 3 ? 'yes, 3𝐌' : 'none');
    out('r', Rb < 3 ? `3√3 𝐌 for both` : 'no shadow: full moon');
    out('c', fmt(pg.I[0] / pj.I[0], 3));
  };
  if (fixed) update({ Rb: Rb0, Mn: Mn0, n: 2, M0: G.m0Of(Rb0, Mn0) });
  else params(ctx, { Rb: Rb0, Mn: Mn0, rb, draw: update });
  caption(host, `Computed live · same R_b for both · dashed: β = 3√3 𝐌 · field ±${fov}𝐌`);
}
export const shadowPS = (h, c) => shadowImages(h, c, { Rb0: 2.9435, Mn0: -0.01, rb: [2.6, 2.999] });
export const shadowMoon = (h, c) => shadowImages(h, c, { Rb0: 5, Mn0: -0.02, rb: [3.05, 10] });
export const shadowFixed = (h, c) => shadowImages(h, c, { Rb0: 2.9435, Mn0: -0.01, fixed: true });

// ---------------------------------------------------------------- 7 · the accretion disc
// Eqs. (41)–(43): energy of circular orbits down to the centre (R_b ≥ 6M).
export function orbitsG(host, ctx) {
  const ch = chartHost(host);
  const c = chart(ch, { xlim: [-4, 1.4], ylim: [0, 1], xlabel: 'log₁₀ (r / 𝐌)', ylabel: 'orbital energy E', label: 'Energy per unit mass of circular orbits against radius for GJMN, JMN-1 with the same boundary, and Schwarzschild down to its ISCO.' });
  c.legend([['GJMN', 'l4'], ['JMN-1, same R_b', 'l1'], ['Schwarzschild (to 6𝐌)', 'l2']], 'tl');
  const sp = []; for (let x = Math.log10(6); x <= 1.4; x += 0.01) sp.push([x, P.orbit(P.schwarzschild(), 10 ** x).E]);
  c.line(sp, 'l2');
  let lg = null, lj = null, vr = null;
  const out = ctx.readout([['m0', '$M_0$'], ['eg', '$E$ at $r = 10^{-4}\\,\\mathbf{M}$, GJMN'], ['ej', 'same, JMN-1']]);
  params(ctx, { Rb: 6, Mn: -0.005, rb: [6, 12], lower: G.mnMinDisc, draw: st => {
    const { Rb, Mn, n } = st, s = G.gjmn(st.M0, Mn, n, Rb), j = G.jmnSameRb(Rb), pg = [], pj = [];
    for (let x = -4; x <= 1.4; x += 0.02) { const r = 10 ** x; pg.push([x, G.orbitAt(s, r).E]); pj.push([x, G.orbitAt(j, r).E]); }
    lj = c.line(pj, 'l1', lj); lg = c.line(pg, 'l4', lg);
    if (vr) vr.remove(); vr = c.vline(Math.log10(Rb), 'vref', 'R_b');
    out('m0', fmt(st.M0, 4)); out('eg', fmt(G.orbitAt(s, 1e-4).E, 4)); out('ej', fmt(G.orbitAt(j, 1e-4).E, 4));
  } });
  caption(host, 'Eqs. (41)–(43) · Mₙ kept above the point where M₀ reaches 2/3 · n = 2, 𝐌 = 1');
}

// Eqs. (44)–(46), Fig. 5: full spectrum and the high-frequency enlargement, computed live.
function discSpectrum(host, ctx, { Mn0 = -0.005, fixed = false } = {}) {
  const [a, b] = splitHost(host, ['Full spectrum', 'High frequencies']);
  const xs = P.spectrumGrid(110);
  const opt = { xlabel: 'log₁₀ (hν / kT*)', ylabel: 'log₁₀ (ν L_ν,∞)', w: 320, h: 400, xticks: 4 };
  const cf = chart(chartHost(a), { ...opt, xlim: [-5, 2], ylim: [-10, 0.5], label: 'Accretion disc spectrum for Schwarzschild, JMN-1 and GJMN over the full frequency range.' });
  const cz = chart(chartHost(b), { ...opt, xlim: [0, 1.6], ylim: [-2.4, -0.2], label: 'Enlargement of the high-frequency part of the same spectra.' });
  cz.legend([['GJMN', 'l4'], ['JMN-1, same R_b', 'l1'], ['Schwarzschild', 'l2']], 'bl');
  const sch = P.schwarzschildSpectrum(xs);
  cf.line(sch, 'l2'); cz.line(sch, 'l2');
  const L = { f: [null, null], z: [null, null] };
  const out = ctx.readout([['m0', '$M_0$'], ['d1', 'GJMN − JMN-1 at $\\log_{10}(h\\nu/kT_*) = 1$'], ['pk', 'peak height, GJMN − JMN-1']]);
  const pk = s => s.reduce((p, q) => (q[1] > p[1] ? q : p));
  const update = st => {
    const { Rb, Mn, n } = st, g = G.spectrum(G.gjmn(st.M0, Mn, n, Rb), xs), j = G.spectrum(G.jmnSameRb(Rb), xs);
    L.f[0] = cf.line(j, 'l1', L.f[0]); L.f[1] = cf.line(g, 'l4', L.f[1]);
    L.z[0] = cz.line(j, 'l1', L.z[0]); L.z[1] = cz.line(g, 'l4', L.z[1]);
    const i1 = xs.findIndex(x => x >= 10);
    out('m0', fmt(st.M0, 4)); out('d1', (g[i1][1] - j[i1][1]).toFixed(3) + ' dex'); out('pk', (pk(g)[1] - pk(j)[1]).toFixed(3) + ' dex');
  };
  if (fixed) update({ Rb: 6, Mn: Mn0, n: 2, M0: G.m0Of(6, Mn0) });
  else params(ctx, { Rb: 6, Mn: Mn0, rb: [6, 12], lower: G.mnMinDisc, draw: update });
  caption(host, 'Computed live · one continuous disc to the centre · cf. Fig. 5 · n = 2, 𝐌 = 1');
}
export const spectrumG = (h, c) => discSpectrum(h, c, { Mn0: -0.005 });
export const spectrumLimit = (h, c) => discSpectrum(h, c, { Mn0: -0.06 });
export const spectrumFixed = (h, c) => discSpectrum(h, c, { Mn0: -0.005, fixed: true });
