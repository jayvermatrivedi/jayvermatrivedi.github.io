// The CHARUSAT library foyer, painted in the picture's own coordinates (1482 × 672) and extended past its edges.
import { TAU, lerp, rng, rgba, line, poly, oval, rrect, blob, sprite, wash, vgrad, hgrad, glow, inked, INK } from './paint.js';

const X0 = -420, Y0 = -1260, W = 2320, H = 2720; // painted area
const at = (c, k) => { c.scale(k, k); c.translate(-X0, -Y0); };

function dapple(c, clip, box, seed, n, a) { // sun through leaves
  const r = rng(seed), [x, y, w, h] = box;
  c.save(); if (clip) c.clip(clip);
  for (let i = 0; i < n; i++) {
    const px = x + r() * w, py = y + r() * h, s = lerp(16, 64, r());
    c.fillStyle = rgba(r() > 0.5 ? '#ffd27a' : '#ffc05e', a * lerp(0.4, 1, r()));
    c.fill(blob(Array.from({ length: 7 }, (_, k) => { const t = k / 7 * TAU, R = s * lerp(0.45, 1.1, r()); return [px + Math.cos(t) * R, py + Math.sin(t) * R * 0.75]; })));
  }
  c.restore();
}

export function paintFoyer(k) {
  const cv = sprite(W * k, H * k), c = cv.getContext('2d');
  at(c, k);
  const bars = [224, 396, 573, 752, 940, 1124, 1316, 1500, 1690, 1890], rowY = (i, x) => 42 + i * 118 - (x - 220) * 0.0105;
  // ---- window wall
  const up = ['#917350', '#ab8b62', '#cca06b', '#e9b271', '#dfae6f', '#f2b268', '#f9b557', '#f3ab58', '#e09a50'], low = ['#946946', '#a97f58', '#b98a5e', '#d59a60', '#e8ab69', '#ba814f', '#c98a4f', '#bd8049', '#a87040'];
  for (let i = 0; i < 9; i++) for (let j = -4; j < 4; j++) {
    const x0 = bars[i], x1 = bars[i + 1], p = poly([[x0, rowY(j - 1, x0)], [x1, rowY(j - 1, x1)], [x1, rowY(j, x1)], [x0, rowY(j, x0)]]);
    const col = j >= 2 ? low[i] : up[i];
    c.fillStyle = col; c.fill(p);
    c.fillStyle = `rgba(60,34,14,${Math.max(0, -j) * 0.055})`; c.fill(p);
    wash(c, p, [x0, rowY(j - 1, x0), x1 - x0, 120], ['#ffd58c', '#8a5c34', '#a5a079', '#f7b765'], 7, i * 31 + j * 7 + 90, 0.15, [0.25, 0.7]);
    if (i > 2) dapple(c, p, [x0, rowY(j - 1, x0), x1 - x0, 120], i * 13 + j + 50, 5, 0.2 + i * 0.02);
  }
  // window frames
  c.lineCap = 'butt';
  const bar = (a, w) => { c.strokeStyle = '#241a14'; c.lineWidth = w + 3; c.stroke(line(a)); c.strokeStyle = '#3b3029'; c.lineWidth = w; c.stroke(line(a)); c.strokeStyle = 'rgba(150,110,70,.35)'; c.lineWidth = 1.6; c.save(); c.translate(-w * 0.3, -w * 0.3); c.stroke(line(a)); c.restore(); };
  for (let j = -4; j < 4; j++) bar([[222, rowY(j, 222)], [1920, rowY(j, 1920)]], 7);
  bars.slice(0, 9).forEach(x => bar([[x, -440], [x + (x > 1200 ? -4 : 2), 326]], 9));
  // ---- ceiling
  c.fillStyle = vgrad(c, Y0, -410, [[0, '#3a2413'], [0.7, '#7d5530'], [1, '#9a6c3e']]); c.fillRect(X0, Y0, W, -410 - Y0);
  wash(c, poly([[X0, Y0], [X0 + W, Y0], [X0 + W, -410], [X0, -410]]), [X0, Y0, W, 850], ['#c98d4e', '#3b2411', '#a9743f'], 36, 5, 0.14);
  c.fillStyle = '#6b4625'; c.fillRect(X0, -440, W, 34); c.fillStyle = '#3b2716'; c.fillRect(X0, -410, W, 7);
  // ---- left wall
  const wall = poly([[X0, -1010], [222, -440], [222, 260], [X0, 340]]);
  c.fillStyle = hgrad(c, X0, 222, [[0, '#8f6236'], [0.55, '#d19352'], [0.9, '#c08a52'], [1, '#9d7248']]); c.fill(wall);
  wash(c, wall, [X0, -900, 640, 1240], ['#f2b266', '#8f6238', '#ffcf8c', '#b98148'], 44, 12, 0.16);
  dapple(c, wall, [-120, 60, 300, 220], 8, 13, 0.2);
  c.strokeStyle = 'rgba(80,48,24,.4)'; c.lineWidth = 2.5; c.stroke(line([[99, -520], [101, 262]])); c.stroke(line([[150, -490], [154, 262]]));
  c.strokeStyle = 'rgba(90,58,30,.6)'; c.lineWidth = 2; c.stroke(line([[X0, 176], [30, 174], [222, 176]]));
  inked(c, poly([[28, 64], [60, 66], [60, 122], [28, 121]]), '#d9b27b', 2); c.fillStyle = '#3b3a44'; c.fill(poly([[30, 66], [58, 68], [58, 86], [30, 85]]));
  c.fillStyle = 'rgba(120,60,30,.65)'; for (let i = 0; i < 4; i++) c.fillRect(33, 91 + i * 7, 22, 3);
  c.strokeStyle = 'rgba(70,44,24,.7)'; c.lineWidth = 2; c.stroke(line([[48, 122], [47, 174]])); inked(c, rrect(34, 174, 26, 18, 3), '#ead0a4', 2);
  // wall fan
  c.stroke(line([[197, 60], [199, 128]]));
  inked(c, oval(221, 34, 29, 26), 'rgba(90,66,44,.75)', 2.5); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.5; inked(c, oval(221 + Math.cos(a) * 12, 34 + Math.sin(a) * 11, 13, 7, a), '#5c4733', 1.4); } inked(c, oval(221, 34, 7, 7), '#8b6b4a', 2);
  // ---- floor
  const floor = poly([[X0, 258], [1310, 258], [1310, 326], [X0 + W, 326], [X0 + W, Y0 + H], [X0, Y0 + H]]);
  c.fillStyle = vgrad(c, 260, 1400, [[0, '#c48a4c'], [0.16, '#d2924c'], [0.45, '#c2803e'], [0.75, '#9d6330'], [1, '#6f431f']]); c.fill(floor);
  wash(c, floor, [X0, 300, W, 1100], ['#f2b163', '#8d5a2c', '#ffcd86', '#a66a34', '#d9974f'], 90, 33, 0.15, [0.05, 0.2]);
  { const r = rng(77); c.save(); c.clip(floor); for (let i = 0; i < 70; i++) { const x = X0 + r() * W, y = 340 + Math.pow(r(), 1.2) * 1000, s = lerp(0.6, 1.8, (y - 340) / 1000); c.fillStyle = rgba(r() > 0.35 ? '#ffc670' : '#7c4b22', 0.17); c.save(); c.translate(x, y); c.rotate(-0.12); c.fill(blob([[-70 * s, 0], [-30 * s, -12 * s * r() - 5], [20 * s, -10 * s], [80 * s, -3 * s], [40 * s, 11 * s], [-20 * s, 8 * s]])); c.restore(); }
    c.strokeStyle = 'rgba(110,66,30,.22)'; c.lineWidth = 2.5; for (const y of [430, 560, 760, 1060]) c.stroke(line([[X0, y], [700, y + 8], [X0 + W, y - 4]])); for (let i = -6; i <= 8; i++) c.stroke(line([[740 + i * 130, 330], [740 + i * 420, 1400]])); c.restore(); }
  c.fillStyle = '#4a3423'; c.fillRect(1314, 320, 600, 8);
  // ---- furniture along the back
  const chair = (x, y, w, h, col) => { c.strokeStyle = '#2a1e17'; c.lineWidth = 4; for (const s of [0.08, 0.92]) c.stroke(line([[x + w * s, y + h], [x + w * s + (s < 0.5 ? -4 : 4), y + h * 2.35]])); inked(c, rrect(x, y, w, h, 9), col, 2.6); c.fillStyle = 'rgba(255,200,130,.16)'; c.fill(rrect(x + 4, y + 3, w - 8, 6, 3)); };
  for (const [x, y, w] of [[246, 232, 58], [300, 238, 48], [357, 236, 66], [722, 240, 64], [1040, 233, 72]]) chair(x, y, w, 34, '#5b4a40');
  for (const [x, y, w, h] of [[1326, 239, 44, 66], [1364, 240, 48, 70], [1452, 229, 70, 64], [1560, 236, 60, 66], [1660, 240, 56, 66]]) { chair(x, y, w, h, '#54453c'); inked(c, poly([[x, y + h], [x + w, y + h], [x + w + 12, y + h + 14], [x + 6, y + h + 14]]), '#453830', 2.4); }
  // far tables
  inked(c, poly([[670, 264], [1112, 264], [1122, 284], [668, 284]]), '#ecc796', 2.5); c.fillStyle = '#7a4420'; c.fillRect(668, 284, 454, 7);
  inked(c, poly([[1402, 248], [1900, 246], [1900, 262], [1400, 260]]), '#e8c08c', 2.2); c.fillStyle = '#6d3c1c'; c.fillRect(1400, 260, 500, 5); c.strokeStyle = '#4d3a2b'; c.lineWidth = 6; c.stroke(line([[1450, 264], [1447, 370]]));
  for (const [x, w] of [[-330, 110], [-180, 110], [-30, 112], [154, 94], [326, 90]]) inked(c, rrect(x, x > 300 ? 247 : 244, w, 40, 10), '#55463d', 2.6);
  // left table
  leg(c, 120, 388, 900, 20); leg(c, 146, 388, 900, 22); leg(c, -240, 388, 900, 22);
  c.strokeStyle = '#2a1e17'; c.lineWidth = 15; c.stroke(line([[X0, 424], [96, 424], [118, 440]])); c.strokeStyle = '#8a6e52'; c.lineWidth = 11; c.stroke(line([[X0, 424], [96, 424], [118, 440]]));
  const lt = poly([[X0, 268], [430, 268], [338, 298], [171, 374], [X0, 376]]);
  inked(c, lt, hgrad(c, X0, 430, [[0, '#d9ab78'], [0.6, '#efcda2'], [1, '#f6dcb4']]), 2.6);
  wash(c, lt, [X0, 268, 850, 110], ['#fff0d2', '#d7a56c', '#ffdca6'], 18, 4, 0.22, [0.08, 0.22]);
  c.strokeStyle = 'rgba(90,60,38,.45)'; c.lineWidth = 2; c.stroke(line([[X0, 296], [340, 297]]));
  edge(c, [[X0, 375], [158, 374], [171, 371]], 15);
  return { cv, x: X0, y: Y0, w: W, h: H };
}
function leg(c, x, y0, y1, w) {
  c.lineCap = 'round'; c.strokeStyle = '#2b1f18'; c.lineWidth = w + 4; c.stroke(line([[x, y0], [x + 2, y1]]));
  c.strokeStyle = '#86694e'; c.lineWidth = w; c.stroke(line([[x, y0], [x + 2, y1]]));
  c.strokeStyle = 'rgba(240,205,160,.5)'; c.lineWidth = w * 0.22; c.stroke(line([[x - w * 0.2, y0 + 10], [x - w * 0.2 + 2, y1 - 8]]));
  inked(c, rrect(x - w * 0.5, y1 - 8, w * 1.15, 16, 6), '#3a2c23', 2.4);
}
function edge(c, pts, h) {
  const low = pts.map(p => [p[0], p[1] + h]).reverse();
  inked(c, poly([...pts, ...low]), '#6f3a1a', 2.6);
  c.strokeStyle = 'rgba(224,140,74,.55)'; c.lineWidth = 2.4; c.stroke(line(pts.map(p => [p[0], p[1] + 3.5])));
}
// the table they are leaning on
export function paintTable(k) {
  const x = 150, y = 280, w = 1260, h = 680, cv = sprite(w * k, h * k), c = cv.getContext('2d');
  c.scale(k, k); c.translate(-x, -y);
  leg(c, 1334, 392, 918, 24); leg(c, 1304, 392, 890, 17); leg(c, 206, 392, 905, 20);
  for (const [yy, t, col] of [[402, 8, '#4b3a2d'], [423, 14, '#9b8163']]) { c.strokeStyle = '#2a1e17'; c.lineWidth = t + 4; c.stroke(line([[214, yy], [1322, yy]])); c.strokeStyle = col; c.lineWidth = t; c.stroke(line([[214, yy], [1322, yy]])); }
  c.strokeStyle = 'rgba(245,215,170,.45)'; c.lineWidth = 3; c.stroke(line([[220, 419], [1316, 419]]));
  const t = poly([[338, 298], [1186, 298], [1370, 372], [1374, 381], [172, 374]]);
  inked(c, t, hgrad(c, 172, 1374, [[0, '#f0cfa5'], [0.45, '#f7e2c2'], [1, '#f1cda8']]), 2.6);
  wash(c, t, [172, 298, 1200, 84], ['#fff3dc', '#dcae7c', '#ffdfae', '#e7bd92'], 24, 9, 0.2, [0.05, 0.18]);
  // the two of them reflected, softly
  c.save(); c.clip(t); c.fillStyle = 'rgba(88,72,82,.17)'; c.fill(oval(770, 372, 80, 60)); c.fillStyle = 'rgba(108,92,54,.16)'; c.fill(oval(660, 376, 60, 50)); c.restore();
  edge(c, [[172, 374], [1360, 382], [1374, 378]], 15);
  return { cv, x, y, w, h };
}
// front chair; mirrored for the right-hand one
export function paintChair(k, side) {
  const x = 160, y = 390, w = 560, h = 700, cv = sprite(w * k, h * k), c = cv.getContext('2d');
  c.scale(k, k); if (side > 0) { c.translate(w, 0); c.scale(-1, 1); } c.translate(-x, -y);
  const tube = (pts, t, col = '#4a4039') => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#1c130e'; c.lineWidth = t + 5; c.stroke(line(pts)); c.strokeStyle = col; c.lineWidth = t; c.stroke(line(pts)); c.strokeStyle = 'rgba(240,200,150,.34)'; c.lineWidth = t * 0.2; c.save(); c.translate(-t * 0.2, -t * 0.16); c.stroke(line(pts)); c.restore(); };
  // legs, arm rest, seat
  tube([[238, 690], [232, 860], [226, 1066]], 15, '#3b312b'); tube([[588, 690], [594, 860], [600, 1066]], 15, '#3b312b');
  tube([[648, 520], [650, 700], [652, 1030]], 17); tube([[664, 540], [668, 1010]], 8, '#352b25');
  inked(c, blob([[628, 500], [636, 486], [652, 490], [664, 530], [664, 566], [650, 574], [632, 570], [626, 540]]), '#4a3c34', 3); c.fillStyle = 'rgba(210,160,120,.2)'; c.fill(oval(640, 510, 8, 18));
  tube([[204, 690], [400, 704], [640, 690]], 15, '#3b312b');
  inked(c, blob([[226, 668, 1], [612, 660, 1], [646, 712], [628, 736], [230, 742], [208, 720]]), '#43362f', 3);
  // back rest
  tube([[214, 1050], [206, 800], [196, 600], [184, 450], [196, 418], [230, 411], [400, 407], [570, 409], [602, 420], [618, 470], [634, 600], [650, 760], [656, 900]], 15);
  const pad = blob([[204, 428], [300, 419], [400, 417], [560, 418], [596, 432], [612, 520], [628, 650], [632, 668], [400, 676], [240, 668], [224, 560]]);
  inked(c, pad, vgrad(c, 415, 680, [[0, '#6d594c'], [0.2, '#5c4a40'], [1, '#4d3d34']]), 3);
  wash(c, pad, [196, 415, 440, 260], ['#7d6656', '#3d2f28', '#6a5547', '#8c6f58'], 32, 40 + side, 0.13, [0.1, 0.35]);
  for (const q of [[[210, 446], [222, 560], [238, 660]], [[590, 446], [606, 560], [622, 656]]]) { c.lineCap = 'round'; c.strokeStyle = 'rgba(22,14,10,.8)'; c.lineWidth = 13; c.stroke(line(q)); c.strokeStyle = '#40352e'; c.lineWidth = 9; c.stroke(line(q)); }
  c.strokeStyle = 'rgba(226,190,150,.5)'; c.lineWidth = 5; c.stroke(line([[206, 420], [300, 411], [560, 411], [592, 420]]));
  // the sweep of sun on its shoulder
  c.save(); c.clip(pad); glow(c, 540, 430, 210, '#ffb868', 0.22); c.restore();
  return { cv, x: side > 0 ? 1490 - x - w : x, y, w, h };
}
