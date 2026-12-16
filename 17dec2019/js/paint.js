// Small painting toolkit: easing, seeded randomness, smooth ink curves and watercolour washes.
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => t * t * (3 - 2 * t);
export const smoother = t => t * t * t * (t * (t * 6 - 15) + 10);
export const easeOut = t => 1 - Math.pow(1 - t, 3);
export const easeIn = t => t * t * t;
export const linear = t => t;
// 0→1 as time t goes from a to b
export const seg = (t, a, b, e = smooth) => e(clamp((t - a) / (b - a)));
// rises over [a,b], holds, falls over [c,d]
export const hold = (t, a, b, c, d) => Math.min(seg(t, a, b), 1 - seg(t, c, d));

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let z = Math.imul(s ^ (s >>> 15), 1 | s);
    z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

const hexCache = new Map();
export function rgb(h) {
  let v = hexCache.get(h);
  if (!v) {
    v = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    hexCache.set(h, v);
  }
  return v;
}
export function mix(a, b, t, alpha = 1) {
  const p = rgb(a), q = rgb(b);
  return `rgba(${Math.round(lerp(p[0], q[0], t))},${Math.round(lerp(p[1], q[1], t))},${Math.round(lerp(p[2], q[2], t))},${alpha})`;
}
export function rgba(h, a) {
  const p = rgb(h);
  return `rgba(${p[0]},${p[1]},${p[2]},${a})`;
}
// colour ramp: stops = [[pos, '#hex'], ...]
export function ramp(stops, t) {
  if (t <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const [p0, c0] = stops[i - 1], [p1, c1] = stops[i];
      const a = rgb(c0), b = rgb(c1), k = (t - p0) / (p1 - p0);
      return '#' + [0, 1, 2].map(j => Math.round(lerp(a[j], b[j], k)).toString(16).padStart(2, '0')).join('');
    }
  }
  return stops[stops.length - 1][1];
}

// Smooth curve through points (Catmull-Rom). A point [x, y, 1] is a sharp corner.
export function curve(p, pts, closed = false, move = true) {
  const n = pts.length;
  const at = i => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  if (move) p.moveTo(pts[0][0], pts[0][1]);
  else p.lineTo(pts[0][0], pts[0][1]);
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const k1 = p1[2] ? 0 : 1 / 6, k2 = p2[2] ? 0 : 1 / 6;
    p.bezierCurveTo(
      p1[0] + (p2[0] - p0[0]) * k1, p1[1] + (p2[1] - p0[1]) * k1,
      p2[0] - (p3[0] - p1[0]) * k2, p2[1] - (p3[1] - p1[1]) * k2,
      p2[0], p2[1]);
  }
  if (closed) p.closePath();
}
export function blob(pts) {
  let a = 0;
  for (let i = 0, n = pts.length; i < n; i++) {
    const q = pts[(i + 1) % n];
    a += pts[i][0] * q[1] - q[0] * pts[i][1];
  }
  const p = new Path2D();
  curve(p, a < 0 ? pts.slice().reverse() : pts, true); // same winding everywhere → clean unions
  return p;
}
export function line(pts) { const p = new Path2D(); curve(p, pts); return p; }
export const all = paths => { const p = new Path2D(); for (const q of paths) p.addPath(q); return p; }; // one stroke for many lines is far cheaper
export function poly(pts) {
  const p = new Path2D();
  pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])));
  p.closePath();
  return p;
}
export function oval(x, y, rx, ry, rot = 0) {
  const p = new Path2D();
  p.ellipse(x, y, Math.max(rx, 0.01), Math.max(ry, 0.01), rot, 0, TAU);
  return p;
}
export function rrect(x, y, w, h, r) {
  const p = new Path2D();
  r = Math.min(r, w / 2, h / 2);
  p.moveTo(x + r, y);
  p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r);
  p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r);
  p.closePath();
  return p;
}

// n points spread evenly along a polyline
export function resample(pts, n) {
  const d = [0];
  for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = d[d.length - 1] || 1, out = [];
  let j = 1;
  for (let i = 0; i < n; i++) {
    const s = (L * i) / (n - 1);
    while (j < pts.length - 1 && d[j] < s) j++;
    const k = clamp((s - d[j - 1]) / (d[j] - d[j - 1] || 1));
    out.push([lerp(pts[j - 1][0], pts[j][0], k), lerp(pts[j - 1][1], pts[j][1], k)]);
  }
  return out;
}

// tapered limb through three joints: returns a closed outline
export function limb(a, b, c, w0, w1, w2, cap = true) {
  const L = [], R = [], N = 9;
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t;
    // quadratic through the middle joint
    const mx = 2 * b[0] - (a[0] + c[0]) / 2, my = 2 * b[1] - (a[1] + c[1]) / 2;
    const mxx = lerp((a[0] + c[0]) / 2, mx, 0.86), myy = lerp((a[1] + c[1]) / 2, my, 0.86);
    const x = u * u * a[0] + 2 * u * t * mxx + t * t * c[0];
    const y = u * u * a[1] + 2 * u * t * myy + t * t * c[1];
    let dx = 2 * u * (mxx - a[0]) + 2 * t * (c[0] - mxx), dy = 2 * u * (myy - a[1]) + 2 * t * (c[1] - myy);
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = (t < 0.5 ? lerp(w0, w1, t * 2) : lerp(w1, w2, t * 2 - 1)) / 2;
    L.push([x - dy * w, y + dx * w]);
    R.push([x + dy * w, y - dx * w]);
    if (i === 0 && cap) L.unshift([x - dx * w * 0.9, y - dy * w * 0.9]);
  }
  return L.concat(R.reverse());
}

export const sprite = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w); c.height = Math.ceil(h);
  return c;
};

// loose watercolour: many faint soft blotches inside a path
export function wash(c, path, box, cols, n, seed, alpha = 0.16, size = [0.08, 0.3]) {
  const r = rng(seed), [x, y, w, h] = box, m = Math.max(w, h);
  c.save();
  if (path) c.clip(path);
  for (let i = 0; i < n; i++) {
    const R = m * lerp(size[0], size[1], r()), px = x + r() * w, py = y + r() * h;
    const g = c.createRadialGradient(px, py, R * 0.1, px, py, R);
    const col = cols[(r() * cols.length) | 0];
    g.addColorStop(0, rgba(col, alpha)); g.addColorStop(0.65, rgba(col, alpha * 0.55)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g;
    c.save(); c.translate(px, py); c.rotate(r() * 3); c.scale(1, lerp(0.45, 1, r())); c.translate(-px, -py);
    c.fillRect(px - R, py - R, 2 * R, 2 * R);
    c.restore();
  }
  c.restore();
}
export function vgrad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([p, col]) => g.addColorStop(p, col));
  return g;
}
export function hgrad(c, x0, x1, stops) {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  stops.forEach(([p, col]) => g.addColorStop(p, col));
  return g;
}
export function glow(c, x, y, r, col, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(0.35, rgba(col, a * 0.45)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
export const INK = '#1e130d';
// fill + ink outline, the basic storybook mark
export function inked(c, path, fill, lw = 3, ink = INK) {
  if (fill) { c.fillStyle = fill; c.fill(path); }
  if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(path); }
}
// soft darkening that follows the inside edge of a path (painted volume)
export function volume(c, path, col, widths, alpha) {
  c.save(); c.clip(path); c.lineJoin = 'round'; c.strokeStyle = col; c.globalAlpha *= alpha;
  for (const w of widths) { c.lineWidth = w; c.stroke(path); }
  c.restore();
}
