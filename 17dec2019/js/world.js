// A little walk-through world. Everything stands at a real (x, z) in metres and is projected through one camera,
// so lane → sea → home → garden is a single unbroken walk.
import { TAU, clamp, lerp, smooth, seg, rng, rgba, ramp, line, poly, sprite, glow, INK } from './paint.js';
import { PAINT, SCREEN } from './props.js';
import { drawCouple, drawKid, drawDog, drawCat } from './people.js';

export const D = 6, EYE = 1.94;           // camera follows 6 m behind, a little above their heads
export const SHORE = [22, 33.4], ARCH = { x: 6.2, z: 51 }, END = 58; // where the land meets the sea, the garden arch, where they stop
const XB = ARCH.x;
export const YARD = { x: XB, food: [XB - 2.45, 59.7], house: [XB - 5.7, 65.2], laptop: [XB + 2.6, 58.5], sofa: [XB + 4.95, 60.7], pool: [XB + 0.95, XB + 4.35, 61.6, 69] };

const A = {};
export const jobs = Object.keys(PAINT).map(k => () => { A[k] = PAINT[k](); });

export const roadX = z => XB * smooth(clamp((z - 37.5) / 12.5));
const items = [];
const put = (k, x, z, o = {}) => items.push({ k, x, z, far: 36, sway: 0, ...o });
{
  const r = rng(99);
  // India: neem, palms, mustard along the lane
  [[-4.3, 5.5, 'neem'], [4.6, 8, 'palm'], [-3.5, 11, 'palm'], [5.2, 12.4, 'neem2'], [-5.6, 15.2, 'neem2'], [4.9, 17.4, 'neem'], [-7.8, 9, 'neem2'], [8, 15, 'neem'], [3.9, 3.6, 'neem'], [-9, 17, 'palm'], [-4.1, 19.4, 'palm'], [4.3, 20.6, 'neem2'], [-6.4, 21.2, 'neem'], [9.5, 20, 'palm'], [2.9, 14.6, 'palm']].forEach(([x, z, k]) => put(k, x, z, { sway: 1 }));
  put('milestone', 1.95, 10.2); [[-2.5, 7.6], [2.7, 12.2], [-2.8, 15.4], [-3.3, 4.2], [2.6, 18.9], [-2.7, 20.6]].forEach(([x, z]) => put('bush', x, z));
  for (let i = 0; i < 60; i++) { const s = r() > 0.5 ? 1 : -1; put('tuftIN', s * lerp(1.7, 6.5, r() * r()), lerp(1, 21.6, i / 60), { far: 17 }); }
  // America: maples and lawns
  [[-5.2, 35.5, 'maple'], [5.6, 37, 'gold'], [-6.9, 41, 'gold'], [8.6, 43, 'maple'], [9.8, 49, 'oak'], [-8.6, 47, 'oak'], [4.6, 35, 'oak'], [12.5, 45, 'gold']].forEach(([x, z, k]) => put(k, x, z, { sway: 1 }));
  put('mailbox', -1.72, 40.3); [[-2.9, 43.5], [-4.6, 45.4]].forEach(([x, z]) => put('bushUS', x, z));
  for (let i = 0; i < 46; i++) { const s = r() > 0.5 ? 1 : -1, z = lerp(34.2, 49.5, i / 46); put(i % 4 ? 'tuftUS' : 'tuftFl', roadX(z) + s * lerp(1.9, 6.5, r() * r()), z, { far: 17 }); }
  put('houseFront', -0.2, 49.4, { far: 70, home: 1 }); put('arch', ARCH.x, ARCH.z, { far: 40 });
  // the garden
  put('houseBack', ...YARD.house, { far: 70, home: 2 }); put('foodTable', ...YARD.food); put('sofa', ...YARD.sofa); put('laptopTable', ...YARD.laptop);
  for (let i = -9; i < 10; i++) put('fence', XB + i * 4.02 + 0.6, 73, { far: 60 });
  [[-30, 88, 'maple'], [-25, 86.5, 'gold'], [-20, 87, 'oak'], [-15.4, 89, 'gold'], [-11, 86, 'maple'], [-6.6, 88, 'oak'], [-2.7, 90, 'gold'], [0.9, 87, 'maple'], [4.9, 89, 'oak'], [8.8, 86.5, 'gold'], [12.8, 88.5, 'maple'], [17, 87, 'oak'], [21.5, 89, 'gold'], [26, 87, 'maple'], [31, 88.5, 'oak'], [36, 87, 'gold']].forEach(([x, z, k]) => put(k, XB + x, z, { far: 75, sway: 1 }));
  [[6.1, 63.5], [7.6, 65.5], [5.6, 68.6]].forEach(([x, z]) => put('bushUS', XB + x, z));
  put('bulbPole', XB - 3.5, 61.2); put('bulbPole', XB + 3.5, 61.0); put('bulbPole', XB + 6.6, 62.5);
  for (let i = 0; i < 54; i++) { const x = lerp(-7, 8, r()), z = lerp(57.6, 69, r()); if (x > 0.6 && x < 4.8 && z > 61) continue; if (Math.abs(x) < 1.7 && z < 60) continue; if (Math.abs(x - 2.6) < 0.9 && z < 59.5) continue; if (Math.abs(x + 2.45) < 1.5 && z < 60.2) continue; put(i % 5 ? 'tuftUS' : 'tuftFl', XB + x, z, { far: 17 }); }
  // low rope rail over the sea, white picket fence by the lawn: short pieces so they sort by depth
  for (let z = SHORE[0] - 0.4; z < SHORE[1] + 0.6; z += 1.6) for (const s of [-1, 1]) items.push({ rope: s, x: s * 1.42, z, far: 26, last: z + 1.6 >= SHORE[1] + 0.6 });
  for (let z = SHORE[1] + 1.2; z < 39.4; z += 1) for (const s of [-1, 1]) if (s < 0 || z < 37) items.push({ rail: s, x: s * 1.95, z, far: 26 });
  items.sort((a, b) => b.z - a.z);
}

// camera: { x, cz, F, hy, W, H }
export const proj = (C, x, y, z) => { const s = C.F / Math.max(0.35, z - C.cz); return [C.W / 2 + (x - C.x) * s, C.hy + (EYE - y) * s, s]; };

function ribbon(c, C, z0, z1, xl, xr, fill) { // strip of ground between two edges
  const n = Math.max(0.55, z0 - C.cz), f = z1 - C.cz; if (f <= n) return;
  const L = [], R = [], N = 26;
  for (let i = 0; i <= N; i++) { const z = C.cz + n * Math.pow(f / n, i / N), a = proj(C, xl(z), 0, z), b = proj(C, xr(z), 0, z); L.push(a); R.unshift(b); }
  c.fillStyle = fill; c.fill(poly(L.concat(R)));
}
const band = (c, C, z0, z1, fill) => { const y0 = z1 - C.cz > 220 ? C.hy : proj(C, 0, 0, z1)[1], n = z0 - C.cz, y1 = n < 0.5 ? C.H + 4 : Math.min(C.H + 4, proj(C, 0, 0, z0)[1]); if (y1 <= y0 || z1 <= C.cz) return; c.fillStyle = fill; c.fillRect(0, y0, C.W, y1 - y0 + 0.8); };

const hash = i => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };

function ground(c, C, v) {
  const { W, H, hy } = C, { tod, t } = v, far = ramp([[0, '#d9c684'], [0.5, '#dba865'], [0.7, '#a8714f'], [1, '#4b4a55']], tod);
  const g1 = c.createLinearGradient(0, hy, 0, H); g1.addColorStop(0, far); g1.addColorStop(0.22, '#bdb05a'); g1.addColorStop(1, '#948b3c');
  const g2 = c.createLinearGradient(0, hy, 0, H); g2.addColorStop(0, ramp([[0, '#b9bd78'], [0.5, '#c3ad62'], [0.7, '#96854f'], [1, '#4f6048']], tod)); g2.addColorStop(0.25, '#83994c'); g2.addColorStop(1, '#64823a');
  const sea = c.createLinearGradient(0, hy, 0, H); sea.addColorStop(0, ramp([[0, '#e9dcae'], [0.5, '#f5bd7a'], [0.7, '#e0805f'], [1, '#26345c']], tod)); sea.addColorStop(0.2, ramp([[0, '#8fb7b2'], [0.5, '#b99a8c'], [0.7, '#8a6484'], [1, '#1b2850']], tod)); sea.addColorStop(1, ramp([[0, '#3f8794'], [0.5, '#41758c'], [0.7, '#3c4f7c'], [1, '#101b3c']], tod));
  const [s0, s1] = SHORE;
  band(c, C, s1, 900, g2); band(c, C, s0, s1, sea); band(c, C, -50, s0, g1);
  // soft furrows / mown stripes
  if (C.cz < s0) { c.strokeStyle = 'rgba(110,98,34,.2)'; c.lineWidth = 2; const y0 = Math.max(hy + 2, proj(C, 0, 0, s0)[1]); for (let i = -9; i <= 9; i++) { if (!i) continue; const k = i * 2.1 + Math.sign(i) * 1.4, n = C.cz + 0.6, a = proj(C, k, 0, s0), b = proj(C, k, 0, n); c.beginPath(); c.moveTo(a[0], y0); c.lineTo(b[0], b[1]); c.stroke(); } }
  if (C.cz > 22) for (let z = Math.ceil((Math.max(C.cz + 0.6, s1)) / 2.4) * 2.4; z < C.cz + 34; z += 4.8) { const a = proj(C, 0, 0, z)[1], b = proj(C, 0, 0, z + 2.4)[1]; c.fillStyle = 'rgba(214,220,130,.09)'; c.fillRect(0, b, W, a - b); }
  // light on the water
  if (C.cz < s1 && C.cz > -14) {
    c.lineCap = 'round';
    for (let i = 0; i < 64; i++) {
      const z = s0 + 0.3 + (s1 - s0 - 0.6) * hash(i), d = z - C.cz; if (d < 0.8) continue;
      const tw = 0.5 + 0.5 * Math.sin(t * (1.1 + hash(i + 7)) + i * 2.1), near = hash(i + 300) < 0.5, sunX = (v.sun[0] - W / 2) / W * 7, x = near ? C.x + sunX * d / 8 + (hash(i + 50) - 0.5) * d * 0.16 : C.x + (hash(i + 50) - 0.5) * d * 1.5;
      const p = proj(C, x, 0, z), w = p[2] * lerp(0.12, 0.5, hash(i + 90)) * (0.6 + 0.4 * tw);
      c.strokeStyle = near ? `rgba(255,226,160,${0.6 * tw * clamp(1.5 - tod * 1.2)})` : `rgba(255,244,222,${0.26 * tw})`; c.lineWidth = Math.max(0.8, p[2] * 0.018);
      c.beginPath(); c.moveTo(p[0] - w, p[1]); c.quadraticCurveTo(p[0], p[1] - w * 0.07, p[0] + w, p[1]); c.stroke();
    }
    for (const [z, dir] of [[s0, 1], [s1, -1]]) { if (z - C.cz < 0.7 || z - C.cz > 30) continue; // foam on the shores
      const pts = []; for (let i = 0; i <= 22; i++) { const u = (i / 22 - 0.5) * 2.2 * (z - C.cz) * W / C.F, p = proj(C, C.x + u, 0, z + dir * (0.18 + 0.12 * Math.sin(u * 2.3 + t * 1.1) + 0.06 * Math.sin(u * 5 - t))); pts.push([p[0], p[1]]); }
      const s = C.F / (z - C.cz); c.strokeStyle = '#d9b47c'; c.lineWidth = Math.max(2, s * 0.22); c.stroke(line(pts.map(p => [p[0], p[1] + (dir > 0 ? s * 0.06 : -s * 0.03)]))); c.strokeStyle = 'rgba(255,250,236,.8)'; c.lineWidth = Math.max(1.2, s * 0.06); c.stroke(line(pts)); }
  }
  // pool
  if (C.cz > 40) pool(c, C, v);
  // the way
  const hw = 1.22, L = k => z => roadX(z) - k, R = k => z => roadX(z) + k, zEnd = ARCH.z + 2.4;
  ribbon(c, C, -20, s0 + 0.25, L(hw + 0.12), R(hw + 0.12), 'rgba(120,84,40,.35)'); ribbon(c, C, -20, s0 + 0.25, L(hw), R(hw), '#d3a970');
  ribbon(c, C, -20, s0 + 0.25, L(0.72), L(0.46), 'rgba(150,106,58,.35)'); ribbon(c, C, -20, s0 + 0.25, R(0.46), R(0.72), 'rgba(150,106,58,.35)');
  ribbon(c, C, s0 - 0.2, s1 + 0.3, L(hw + 0.1), R(hw + 0.1), '#5b4029'); ribbon(c, C, s0 - 0.2, s1 + 0.3, L(hw), R(hw), '#b78a5d');
  ribbon(c, C, s1 + 0.2, zEnd, L(hw + 0.08), R(hw + 0.08), 'rgba(90,80,50,.4)'); ribbon(c, C, s1 + 0.2, zEnd, L(hw), R(hw), '#dccbae');
  if (C.cz > 24 && C.cz < 50) ribbon(c, C, 43, 49.3, () => -1.5, () => -0.35, '#d6c3a4');
  const n0 = C.cz + 0.6;
  for (let i = Math.ceil(Math.max(n0, s0) / 0.36); i * 0.36 < Math.min(s1, n0 + 17); i++) { const z = i * 0.36, a = proj(C, -hw, 0, z), b = proj(C, hw, 0, z), f = clamp(1.25 - (z - C.cz) / 15); c.strokeStyle = rgba('#3c2817', 0.55 * f); c.lineWidth = Math.max(0.7, a[2] * 0.018); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); if (hash(i) > 0.55) { const q = proj(C, -hw, 0, z + 0.36); c.fillStyle = rgba('#e3b684', 0.2 * f); c.fillRect(a[0], q[1], b[0] - a[0], a[1] - q[1]); } }
  for (let i = Math.ceil(Math.max(n0, s1 + 0.3) / 1.1); i * 1.1 < Math.min(zEnd, n0 + 18); i++) { const z = i * 1.1, a = proj(C, roadX(z) - hw, 0, z), b = proj(C, roadX(z) + hw, 0, z); c.strokeStyle = rgba('#8a7350', 0.5 * clamp(1.2 - (z - C.cz) / 17)); c.lineWidth = Math.max(0.7, a[2] * 0.02); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
  if (C.cz < s0) for (let i = Math.ceil(n0 / 0.3); i * 0.3 < Math.min(s0, n0 + 11); i++) { const z = i * 0.3, p = proj(C, (hash(i) - 0.5) * 2.3, 0, z), w = p[2] * lerp(0.015, 0.05, hash(i + 11)); c.fillStyle = hash(i + 5) > 0.5 ? 'rgba(122,84,44,.4)' : 'rgba(245,216,166,.5)'; c.beginPath(); c.ellipse(p[0], p[1], w, w * 0.42, 0, 0, TAU); c.fill(); }
}

function pool(c, C, v) {
  const [x0, x1, z0, z1] = YARD.pool, { t, tod } = v, q = (g) => [proj(C, x0 - g, 0, z0 - g), proj(C, x1 + g, 0, z0 - g), proj(C, x1 + g, 0, z1 + g), proj(C, x0 - g, 0, z1 + g)].map(p => [p[0], p[1]]);
  if (z0 - C.cz < 1) return;
  c.lineJoin = 'round'; const s = C.F / (z0 - C.cz);
  const rim = poly(q(0.34)); c.fillStyle = '#e3d2b4'; c.fill(rim); c.strokeStyle = rgba(INK, 0.8); c.lineWidth = Math.max(1, s * 0.016); c.stroke(rim);
  const w = poly(q(0)), a = proj(C, x0, 0, z1)[1], b = proj(C, x0, 0, z0)[1], g = c.createLinearGradient(0, a, 0, b);
  g.addColorStop(0, ramp([[0.5, '#e9b68c'], [0.72, '#d08a86'], [0.85, '#6a6aa0'], [1, '#4d8fb0']], tod)); g.addColorStop(0.4, '#63b4bd'); g.addColorStop(1, '#2f8fa3');
  c.fillStyle = g; c.fill(w); c.stroke(w); c.save(); c.clip(w);
  c.lineCap = 'round';
  for (let i = 0; i < 46; i++) { // rippling light
    const z = lerp(z0, z1, hash(i + 3)), x = lerp(x0, x1, hash(i + 60)) + Math.sin(t * 0.5 + i) * 0.14, p = proj(C, x, 0, z), k = 0.5 + 0.5 * Math.sin(t * (0.9 + hash(i)) + i * 1.9), l = p[2] * lerp(0.12, 0.34, hash(i + 9));
    c.strokeStyle = `rgba(236,255,250,${0.5 * k})`; c.lineWidth = Math.max(0.8, p[2] * 0.02); c.beginPath(); c.moveTo(p[0] - l, p[1]); c.bezierCurveTo(p[0] - l * 0.4, p[1] - l * 0.14, p[0] + l * 0.3, p[1] + l * 0.14, p[0] + l, p[1] - l * 0.03); c.stroke();
  }
  c.restore();
  for (const dx of [0, 0.34]) { const p = proj(C, x0 + 0.5 + dx, 0, z1), e = p[2]; c.strokeStyle = INK; c.lineWidth = e * 0.07; const L = line([[p[0], p[1] + e * 0.2], [p[0], p[1] - e * 0.5], [p[0] + e * 0.08, p[1] - e * 0.62], [p[0] + e * 0.16, p[1] - e * 0.5], [p[0] + e * 0.16, p[1]]]); c.stroke(L); c.strokeStyle = '#eef0ee'; c.lineWidth = e * 0.04; c.stroke(L); }
}

function ridge(c, C, col, h, seed, a) { // far hills or trees on the horizon
  if (a <= 0) return;
  c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.moveTo(-5, C.hy + 2);
  for (let i = 0; i <= 60; i++) { const x = i / 60 * C.W, u = x / C.F * 1000 + C.x * 3; c.lineTo(x, C.hy - h * C.H * (0.55 + 0.25 * Math.sin(u * 0.009 + seed) + 0.14 * Math.sin(u * 0.023 + seed * 2) + 0.06 * Math.sin(u * 0.09))); }
  c.lineTo(C.W + 5, C.hy + 2); c.fill(); c.globalAlpha = 1;
}

const fade = (d, far) => clamp((d - 1.15) / 1.2) * clamp((far - d) / (far * 0.22));
function piece(c, C, it, v) {
  const d = it.z - C.cz; if (d < 1.15 || d > it.far) return;
  const p = proj(C, it.x, 0, it.z), s = p[2]; let a = fade(d, it.far) * (it.z > 47 ? seg(v.zc, 28.5, 34.5) : it.z > SHORE[1] + 0.8 ? seg(v.zc, 23, 29.5) : 1); if (a <= 0.004) return;
  if (it.rope) { const q = proj(C, it.x, 0, it.z + 1.6), sp = A.ropePost; c.globalAlpha = a; const y = h => [p[1] - h * s, q[1] - h * q[2]]; if (!it.last) for (const h of [0.86, 0.5]) { const [y0, y1] = y(h); c.strokeStyle = INK; c.lineWidth = Math.max(1.4, s * 0.034); c.beginPath(); c.moveTo(p[0], y0); c.quadraticCurveTo((p[0] + q[0]) / 2, (y0 + y1) / 2 + s * 0.12, q[0], y1); c.stroke(); c.strokeStyle = '#d7b98c'; c.lineWidth = Math.max(0.8, s * 0.02); c.stroke(); } c.drawImage(sp.cv, p[0] - sp.w * s / 2, p[1] - sp.h * s, sp.w * s, (sp.h + sp.below) * s); c.globalAlpha = 1; return; }
  if (it.rail) {
    c.globalAlpha = a; const q = proj(C, it.x, 0, it.z + 0.95); c.lineWidth = Math.max(0.8, s * 0.014); c.strokeStyle = INK;
    for (const h of [0.72, 0.3]) { const r = poly([[p[0], p[1] - h * s], [q[0], q[1] - h * q[2]], [q[0], q[1] - (h - 0.09) * q[2]], [p[0], p[1] - (h - 0.09) * s]]); c.fillStyle = '#e8dcc8'; c.fill(r); c.stroke(r); }
    for (let k = 4; k >= 0; k--) { const e = proj(C, it.x, 0, it.z + k * 0.2), u = e[2], w = u * 0.028; const r = poly([[e[0] - w, e[1]], [e[0] - w, e[1] - 0.84 * u], [e[0], e[1] - 0.95 * u], [e[0] + w, e[1] - 0.84 * u], [e[0] + w, e[1]]]); c.fillStyle = '#fbf3e4'; c.fill(r); c.stroke(r); } c.globalAlpha = 1; return;
  }
  const sp = A[it.k], w = sp.w * s, h = sp.h * s; if (p[0] + w / 2 < 0 || p[0] - w / 2 > C.W) return;
  c.globalAlpha = a;
  if (it.sway && !v.still) { c.save(); c.translate(p[0], p[1]); c.transform(1, 0, Math.sin(v.t * 0.7 + it.z) * 0.007 + Math.sin(v.t * 1.9 + it.z * 2) * 0.0025, 1, 0, 0); c.drawImage(sp.cv, -w / 2, -h, w, h + sp.below * s); c.restore(); }
  else c.drawImage(sp.cv, p[0] - w / 2, p[1] - h, w, h + sp.below * s);
  c.globalAlpha = 1;
}

// v: { tod, t, sun, zc (where they are), still, couple:{draw}, kids:[...], dog, cat, lights }
export function drawWorld(c, C, v) {
  const { W, H } = C;
  ridge(c, C, ramp([[0, '#a9b08a'], [0.4, '#b59a78'], [0.7, '#7d5872'], [1, '#1c2547']], v.tod), 0.05, 1.2, 1 - seg(v.zc, 12, 20));
  const sk = seg(v.zc, 15.5, 22) * (1 - seg(v.zc, 31.5, 36.5));
  if (sk > 0) { const k = Math.min(Math.max(W * 1.45, H * 0.72), C.hy * 3.5) * lerp(0.8, 1.12, seg(v.zc, 15, 40)), sp = A.skyline; c.globalAlpha = sk * 0.72; c.drawImage(sp.cv, W / 2 - k * 0.56 - C.x * 5, C.hy + 2 - k * sp.h / sp.w, k, k * (sp.h + sp.below) / sp.w); c.globalAlpha = 1; }
  ridge(c, C, ramp([[0, '#8f9c62'], [0.5, '#9a7b5a'], [0.7, '#5d4a5e'], [1, '#121a36']], v.tod), 0.035, 4, seg(v.zc, 31, 38));
  ground(c, C, v);
  // everything that stands, far to near, with the people in their places
  const people = v.people.slice().sort((a, b) => b.z - a.z); let i = 0;
  for (const it of items) { while (i < people.length && people[i].z > it.z) people[i++].draw(); piece(c, C, it, v); }
  while (i < people.length) people[i++].draw();
  if (v.yard > 0) strings(c, C, v);
}

const CORD = [[XB - 3.5, 2.95, 61.2], [XB + 3.5, 2.9, 61.0], [XB + 6.6, 2.95, 62.5]];
export function bulbs(C) {
  const out = []; for (let k = 0; k < CORD.length - 1; k++) { const a = CORD[k], b = CORD[k + 1], n = k ? 7 : 12; for (let i = 0; i <= n; i++) { const u = i / n, sag = Math.sin(u * Math.PI) * (k ? 0.34 : 0.46); out.push([...proj(C, lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag, lerp(a[2], b[2], u)), i > 0 && i < n]); } }
  return out;
}
function strings(c, C, v) {
  const B = bulbs(C); c.globalAlpha = v.yard; c.strokeStyle = '#3a2a20'; c.lineWidth = Math.max(0.9, B[0][2] * 0.012); c.stroke(line(B.slice(0, 13).map(p => [p[0], p[1]]))); c.stroke(line(B.slice(13).map(p => [p[0], p[1]])));
  for (const [x, y, s, on] of B) if (on) { c.fillStyle = '#ffe9b4'; c.strokeStyle = '#3a2a20'; c.lineWidth = Math.max(0.6, s * 0.008); c.beginPath(); c.ellipse(x, y + s * 0.055, s * 0.032, s * 0.044, 0, 0, TAU); c.fill(); c.stroke(); } c.globalAlpha = 1;
}

let copy, cx;
// evening colour over the land, then lamps on top of it
export function dusk(c, C, v, alphaLand) {
  const { W, H } = C, top = v.zc > 56 ? Math.max(0, Math.floor(proj(C, 0, 9.4, YARD.house[1])[1])) : 0, a = ramp([[0, '#ffcf8a'], [0.45, '#ff9c5a'], [0.68, '#8a3f5e'], [0.84, '#2c2558'], [1, '#0b1034']], v.tod), k = lerp(0, 1, alphaLand) * (v.tod < 0.45 ? 0.1 * v.tod / 0.45 : v.tod < 0.68 ? lerp(0.1, 0.2, (v.tod - 0.45) / 0.23) : v.tod < 0.84 ? lerp(0.2, 0.3, (v.tod - 0.68) / 0.16) : lerp(0.3, 0.26, (v.tod - 0.84) / 0.16));
  if (k > 0.003) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = rgba(a, k); c.fillRect(0, top, W, H - top); c.globalCompositeOperation = 'source-over'; }
  const m = seg(v.tod, 0.69, 1, x => x) * alphaLand;
  if (m > 0.01) { // night falls as a multiply, so ink stays inky; the copy keeps the sky clear
    const cv = c.canvas; if (!copy || copy.width !== cv.width || copy.height !== cv.height) { copy = sprite(cv.width, cv.height); cx = copy.getContext('2d'); }
    const r = cv.width / W, y = Math.floor(top * r), h = cv.height - y; cx.clearRect(0, y, cv.width, h); cx.drawImage(cv, 0, y, cv.width, h, 0, y, cv.width, h);
    c.save(); c.beginPath(); c.rect(0, y / r, W, h / r); c.clip(); // only below the rooftops: the sky is on its own canvas
    c.globalCompositeOperation = 'multiply'; c.fillStyle = ramp([[0, '#ffffff'], [0.45, '#b39ab4'], [1, '#5c67a3']], m); c.fillRect(0, y / r, W, h / r);
    c.globalCompositeOperation = 'destination-in'; c.drawImage(copy, 0, y, cv.width, h, 0, y / r, W, h / r); c.restore();
  }
  const n = seg(v.tod, 0.5, 0.95) * alphaLand; if (n <= 0) return;
  if (v.yard > 0) { // house light spilling across the lawn from the left
    const p = proj(C, XB - 4.6, 0.4, 63), g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], p[2] * 6); g.addColorStop(0, `rgba(255,186,98,${0.3 * n * v.yard})`); g.addColorStop(0.5, `rgba(255,168,86,${0.1 * n * v.yard})`); g.addColorStop(1, 'rgba(255,160,80,0)');
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, top, W, H - top); c.globalCompositeOperation = 'source-over';
  }
  c.globalCompositeOperation = 'lighter';
  for (const it of items) if (it.home) { const d = it.z - C.cz; if (d < 1.4 || d > it.far) continue; const f = fade(d, it.far), sp = A[it.k]; for (const [x, y, r] of sp.lit) { const p = proj(C, it.x + x / 100, -y / 100, it.z), R = p[2] * r / 100; if (p[0] < -R * 2 || p[0] > W + R * 2) continue; glow(c, p[0], p[1], R * 0.8, '#ffc66c', 0.55 * n * f); glow(c, p[0], p[1], R * 1.9, '#ff9d45', 0.2 * n * f); } }
  if (v.yard > 0) {
    for (const [x, y, s, on] of bulbs(C)) if (on) { const tw = v.still ? 1 : 0.88 + 0.12 * Math.sin(v.t * 1.7 + x); glow(c, x, y + s * 0.055, s * 0.2, '#ffd27c', 0.75 * n * v.yard * tw); }
    const [x0, x1, z0, z1] = YARD.pool, m = proj(C, (x0 + x1) / 2, 0, (z0 + z1) / 2 - 0.8); c.save(); c.translate(m[0], m[1]); c.scale(1, 0.26); glow(c, 0, 0, m[2] * 2.5, '#4fd0d8', 0.5 * n * v.yard); c.restore();
    const q = proj(C, YARD.laptop[0], SCREEN.y, YARD.laptop[1]); glow(c, q[0], q[1], q[2] * 0.85, '#7fa8ff', 0.22 * n * v.yard);
  }
  c.globalCompositeOperation = 'source-over';
}
export function screenRect(C) { const p = proj(C, YARD.laptop[0] + SCREEN.x, SCREEN.y, YARD.laptop[1]); return { x: p[0] - SCREEN.w * p[2] / 2, y: p[1] - SCREEN.h * p[2] / 2, w: SCREEN.w * p[2], h: SCREEN.h * p[2] }; }
export { drawCouple, drawKid, drawDog, drawCat };
