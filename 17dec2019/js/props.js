// Painted things that stand in the world. Local units are centimetres: x from the middle, y up is negative, ground at 0.
import { TAU, clamp, lerp, rng, rgba, mix, line, poly, oval, rrect, blob, sprite, wash, vgrad, hgrad, glow, inked, volume, INK } from './paint.js';

function mk(w, h, ppm, draw, below = 0.15) { // metres, pixels per metre
  const cv = sprite(w * ppm, (h + below) * ppm), c = cv.getContext('2d');
  c.translate(w * ppm / 2, h * ppm); c.scale(ppm / 100, ppm / 100); c.lineJoin = c.lineCap = 'round';
  draw(c);
  return { cv, w, h, below };
}
const SH = 'rgba(40,26,20,.28)';
const shade = (c, x, w, y = 0, h = 9) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(40,26,20,.42)'); g.addColorStop(0.6, 'rgba(40,26,20,.22)'); g.addColorStop(1, 'rgba(40,26,20,0)'); c.save(); c.translate(x, y); c.scale(w, h); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
const ink = (c, pts, w = 2.4, a = 0.8) => { c.strokeStyle = rgba(INK, a); c.lineWidth = w; c.stroke(line(pts)); };

// leaves: merged lumps with painted dabs of light and shade
function foliage(c, lumps, base, light, dark, seed, lw = 3.2, dab = 1) {
  const r = rng(seed), ps = lumps.map(([x, y, R]) => blob(Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU, q = R * lerp(0.86, 1.12, r()); return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.9]; })));
  c.strokeStyle = '#1f1a10'; c.lineWidth = lw * 2; ps.forEach(p => c.stroke(p));
  lumps.forEach(([x, y, R], i) => { const g = c.createLinearGradient(x - R * 0.4, y - R, x + R * 0.3, y + R); g.addColorStop(0, light); g.addColorStop(0.42, base); g.addColorStop(1, dark); c.fillStyle = g; c.fill(ps[i]); });
  lumps.forEach(([x, y, R]) => { const n = Math.round(R * 0.5); for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R * 0.95, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.9, up = (py - y) / R + r() * 0.8 - 0.4; c.fillStyle = up < -0.1 ? rgba(light, 0.5) : up > 0.35 ? rgba(dark, 0.45) : rgba(base, 0.6); c.fill(oval(px, py, dab * lerp(3, 8, r()), dab * lerp(2, 4.5, r()), r() * 3)); } });
}
const trunk = (c, pts, col = '#6a4a30') => { const b = blob(pts); inked(c, b, col, 3); volume(c, b, '#2e1c10', [6, 14], 0.22); };

const tree = (s, cols, big) => mk(6.4, 7, 92, c => {
  shade(c, 0, 190, 0, 16);
  trunk(c, [[-26, 4, 1], [-15, -120], [-20, -250], [-70, -360], [-58, -372], [-6, -290], [4, -400], [20, -400], [16, -290], [70, -380], [82, -366], [26, -240], [18, -120], [30, 4, 1]]);
  const r = rng(s), L = []; for (let i = 0; i < big; i++) { const a = i / big * TAU; L.push([Math.cos(a) * lerp(120, 195, r()), -450 + Math.sin(a) * lerp(70, 130, r()), lerp(66, 92, r())]); }
  L.push([0, -490, 120], [-70, -430, 92], [80, -440, 90]); foliage(c, L, ...cols, s);
});
const palm = () => mk(5.2, 8, 80, c => {
  shade(c, 0, 90, 0, 10);
  trunk(c, [[-17, 4, 1], [-9, -200], [8, -420], [28, -610], [44, -612], [28, -420], [12, -200], [17, 4, 1]], '#8a6540');
  for (let y = -30; y > -600; y -= 26) { const x = lerp(0, 36, Math.pow(-y / 610, 1.4)); ink(c, [[x - 11, y], [x, y + 5], [x + 11, y]], 1.6, 0.4); }
  const r = rng(6); for (let i = 0; i < 12; i++) {
    const a = -Math.PI * (i / 11) * 1.16 + 0.25, l = lerp(170, 220, r()), x1 = 38 + Math.cos(a) * l, y1 = -610 + Math.sin(a) * l * 0.62 + 46, mx = 38 + Math.cos(a) * l * 0.5, my = -610 + Math.sin(a) * l * 0.72 - 24;
    const g = i % 2 ? '#5d7a3a' : '#7c9147'; inked(c, blob([[38, -614], [mx, my - 15], [x1, y1], [mx, my + 14]]), g, 2.4); ink(c, [[38, -612], [mx, my], [x1, y1]], 1.4, 0.5);
    for (let k = 2; k < 8; k++) { const u = k / 8, px = lerp(lerp(38, mx, u), lerp(mx, x1, u), u), py = lerp(lerp(-612, my, u), lerp(my, y1, u), u); ink(c, [[px, py], [px + Math.cos(a) * 12, py + 18]], 1.2, 0.35); }
  }
  for (const [x, y] of [[28, -598], [46, -596], [37, -588]]) inked(c, oval(x, y, 10, 12), '#8d6a2f', 2);
});
const tuft = (cols, flowers, seed) => mk(0.9, 0.62, 170, c => {
  const r = rng(seed); for (let i = 0; i < 17; i++) { const x = lerp(-26, 26, r()), h = lerp(16, 42, r()), b = (r() - 0.5) * 22; c.fillStyle = cols[(r() * cols.length) | 0]; const p = blob([[x - 3, 2], [x + b * 0.5 - 2, -h * 0.6], [x + b, -h, 1], [x + b * 0.5 + 2, -h * 0.5], [x + 3, 2]]); c.fill(p); c.strokeStyle = 'rgba(40,34,14,.5)'; c.lineWidth = 0.9; c.stroke(p); }
  if (flowers) for (let i = 0; i < 8; i++) { const x = lerp(-28, 28, r()), y = -lerp(22, 48, r()); ink(c, [[x * 0.7, 0], [x, y]], 1, 0.45); const f = flowers[(r() * flowers.length) | 0]; for (let k = 0; k < 5; k++) { c.fillStyle = f; c.fill(oval(x + Math.cos(k * TAU / 5) * 2.8, y + Math.sin(k * TAU / 5) * 2.6, 2.5, 2.2)); } c.fillStyle = '#8a4b1e'; c.fill(oval(x, y, 1.5, 1.5)); }
});
const bush = (seed, cols, fl) => mk(1.9, 1.15, 130, c => {
  shade(c, 0, 80, 0, 9); const r = rng(seed); foliage(c, [[-48, -32, 34], [48, -30, 33], [-18, -52, 40], [24, -50, 38], [0, -28, 38]], ...cols, seed, 2.4, 0.8);
  if (fl) for (let i = 0; i < 22; i++) { const x = lerp(-70, 70, r()), y = lerp(-84, -12, r()); c.fillStyle = fl[(r() * fl.length) | 0]; c.fill(oval(x, y, 4.2, 3.8)); c.fillStyle = 'rgba(255,240,200,.8)'; c.fill(oval(x - 0.8, y - 0.8, 1.4, 1.4)); }
});
const milestone = () => mk(0.7, 0.8, 200, c => {
  shade(c, 0, 30, 0, 5); const b = blob([[-20, 2, 1], [-20, -42], [-12, -60], [0, -65], [12, -60], [20, -42], [20, 2, 1]]); inked(c, b, '#efe2c8', 2.2); c.save(); c.clip(b); c.fillStyle = '#e3b23c'; c.fillRect(-30, -80, 60, 36); c.restore(); ink(c, [[-20, -44], [20, -44]], 1.6); volume(c, b, '#7a5a34', [4, 10], 0.2);
  // a small heart where the distance would be
  c.fillStyle = '#b23a34'; c.fill(blob([[0, -14, 1], [-11, -26], [-6, -34], [0, -29, 1], [6, -34], [11, -26]]));
});
const ropePost = () => mk(0.4, 1.15, 170, c => { inked(c, rrect(-6, -104, 12, 110, 3), '#8a6644', 2.2); inked(c, rrect(-8, -110, 16, 10, 3), '#a98258', 2); ink(c, [[-4, -84], [5, -86]], 3.4, 0.5); });
const picket = () => mk(3.04, 1.1, 130, c => {
  for (const y of [-72, -30]) inked(c, rrect(-152, y, 304, 10, 2), '#efe6d6', 1.8);
  for (let x = -142; x < 150; x += 19) { const b = poly([[x - 6, 3], [x - 6, -84], [x, -96], [x + 6, -84], [x + 6, 3]]); inked(c, b, vgrad(c, -96, 0, [[0, '#fff8ea'], [1, '#dccdb6']]), 1.8); }
});
const mailbox = () => mk(0.9, 1.35, 170, c => {
  shade(c, 0, 24, 0, 4); inked(c, rrect(-5, -90, 10, 93, 2), '#7a5636', 2.2); inked(c, blob([[-24, -88, 1], [-24, -112], [-14, -124], [10, -124], [20, -112], [20, -88, 1]]), '#4a5f86', 2.4); ink(c, [[-24, -90], [20, -90]], 2);
  inked(c, rrect(22, -118, 5, 22, 1), '#b23a34', 1.8); inked(c, rrect(20, -130, 18, 13, 1), '#c84a3e', 1.8); c.fillStyle = '#b23a34'; c.save(); c.translate(-2, -100); c.scale(0.5, 0.5); c.fill(blob([[0, 10, 1], [-13, -6], [-7, -15], [0, -9, 1], [7, -15], [13, -6]])); c.restore();
});

// ---- the house ---------------------------------------------------------
function siding(c, pts, col, line2) { const p = poly(pts); inked(c, p, col, 3); c.save(); c.clip(p); const ys = pts.map(q => q[1]), xs = pts.map(q => q[0]), y0 = Math.min(...ys), y1 = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs); c.strokeStyle = line2; c.lineWidth = 1.3; for (let y = y1 - 11; y > y0; y -= 11) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); } c.restore(); wash(c, p, [x0, y0, x1 - x0, y1 - y0], ['#ffe2b4', '#c79a70', '#fff4dc', '#d8a77a'], 18, 4, 0.16); }
function roof(c, pts, col) { const p = poly(pts); inked(c, p, col, 3.2); c.save(); c.clip(p); const r = rng(9), ys = pts.map(q => q[1]), xs = pts.map(q => q[0]), y0 = Math.min(...ys), y1 = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs); for (let y = y0, j = 0; y < y1; y += 13, j++) { ink(c, [[x0, y], [x1, y]], 1.2, 0.35); for (let x = x0 + (j % 2) * 9; x < x1; x += 18) { c.fillStyle = r() > 0.5 ? 'rgba(255,220,180,.07)' : 'rgba(20,16,30,.1)'; c.fillRect(x, y, 18, 13); ink(c, [[x, y], [x, y + 13]], 0.9, 0.22); } } c.restore(); wash(c, p, [x0, y0, x1 - x0, y1 - y0], ['#d89a74', '#2f3448', '#8a7488'], 16, 8, 0.16); }
const LIT = [];
function win(c, x, y, w, h, lit, shutters = true) {
  if (shutters) for (const s of [-1, 1]) { const X = s < 0 ? x - 17 : x + w + 2; inked(c, rrect(X, y - 2, 15, h + 4, 1), '#4a6076', 2); for (let k = y + 5; k < y + h; k += 7) ink(c, [[X + 3, k], [X + 12, k]], 1, 0.4); }
  inked(c, rrect(x - 4, y - 4, w + 8, h + 8, 2), '#fbf2e2', 2.4); c.fillStyle = vgrad(c, y, y + h, [[0, '#ffe7a6'], [0.6, '#ffc766'], [1, '#f2a04a']]); c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(255,250,232,.75)'; c.fill(poly([[x, y], [x + w * 0.36, y], [x + w * 0.16, y + h * 0.75], [x, y + h]])); c.fill(poly([[x + w, y], [x + w * 0.64, y], [x + w * 0.84, y + h * 0.75], [x + w, y + h]]));
  ink(c, [[x + w / 2, y], [x + w / 2, y + h]], 2.2); ink(c, [[x, y + h / 2], [x + w, y + h / 2]], 2.2); inked(c, rrect(x - 7, y + h + 4, w + 14, 7, 1), '#efe0c8', 1.8);
  lit?.push([x + w / 2, y + h / 2, Math.max(w, h)]);
}
const houseFront = () => { const lit = []; const s = mk(8.6, 7.4, 96, c => {
  shade(c, 0, 420, 2, 22);
  inked(c, rrect(44, -672, 50, 180, 2), '#a65f46', 3); for (let y = -660; y < -500; y += 12) ink(c, [[44, y], [94, y]], 1, 0.4); inked(c, rrect(38, -680, 62, 14, 2), '#8a4d3a', 2.6);
  // right wing with garage
  siding(c, [[120, 0], [120, -290], [392, -290], [392, 0]], '#efdcc0', 'rgba(140,100,70,.3)'); roof(c, [[96, -282], [160, -420], [366, -420], [414, -282]], '#5f5a70');
  inked(c, rrect(176, -168, 178, 168, 3), '#fbf2e2', 2.8); for (let y = -126; y < 0; y += 42) ink(c, [[176, y], [354, y]], 1.8, 0.6); for (let x = 220; x < 354; x += 44.5) ink(c, [[x, -126], [x, 0]], 1.2, 0.35); for (let i = 0; i < 4; i++) { c.fillStyle = '#ffd98a'; c.fill(rrect(184 + i * 43, -160, 34, 25, 2)); ink(c, [[184 + i * 43, -160], [218 + i * 43, -160], [218 + i * 43, -135], [184 + i * 43, -135], [184 + i * 43, -160]], 1.6); }
  win(c, 242, -262, 56, 58, lit);
  // main gable
  siding(c, [[-330, 0], [-330, -420], [-85, -640], [160, -420], [160, 0]], '#f7e8cd', 'rgba(150,110,76,.3)');
  roof(c, [[-372, -398], [-85, -668], [-85, -630], [-346, -384]], '#645d74'); roof(c, [[202, -398], [-85, -668], [-85, -630], [176, -384]], '#565066');
  ink(c, [[-346, -384], [-85, -630], [176, -384]], 3);
  win(c, -118, -560, 66, 66, lit, false); win(c, -262, -396, 74, 92, lit); win(c, 20, -396, 74, 92, lit); win(c, -122, -396, 74, 92, lit);
  // porch
  roof(c, [[-378, -226], [-336, -286], [166, -286], [206, -226]], '#6d667e'); inked(c, rrect(-366, -228, 560, 15, 2), '#fff6e6', 2.6);
  win(c, -292, -184, 92, 108, lit); win(c, 22, -184, 92, 108, lit);
  inked(c, rrect(-132, -196, 84, 190, 3), '#fff6e6', 2.8); inked(c, rrect(-122, -186, 64, 180, 3), '#a3473a', 2.8); c.fillStyle = '#ffd98a'; c.fill(rrect(-112, -176, 44, 44, 20)); ink(c, [[-112, -120], [-68, -120], [-68, -74], [-112, -74], [-112, -120]], 1.6, 0.5); ink(c, [[-112, -62], [-68, -62], [-68, -16], [-112, -16], [-112, -62]], 1.6, 0.5); c.fillStyle = '#e8c060'; c.fill(oval(-67, -92, 3.6, 3.6));
  lit.push([-90, -150, 60]);
  { const r = rng(2); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; c.fillStyle = r() > 0.4 ? '#5b7a3e' : '#7f9a4c'; c.fill(oval(-90 + Math.cos(a) * 15, -148 + Math.sin(a) * 15, 6, 4, a)); } c.fillStyle = '#c84a3e'; c.fill(oval(-90, -132, 5, 4)); }
  for (const x of [-356, -180, -16, 168]) { inked(c, rrect(x - 8, -214, 17, 212, 2), '#fffaf0', 2.6); inked(c, rrect(x - 12, -20, 25, 20, 2), '#efe0c8', 2.2); }
  for (const [a, b] of [[-346, -190], [0, 158]]) { inked(c, rrect(a, -66, b - a, 7, 2), '#fff6e6', 1.8); for (let x = a + 8; x < b; x += 13) inked(c, rrect(x, -60, 4, 48, 1), '#fff6e6', 1.2); inked(c, rrect(a, -14, b - a, 7, 2), '#fff6e6', 1.8); }
  for (let i = 0; i < 3; i++) inked(c, rrect(-176 - i * 6, -10 + i * 8, 152 + i * 12, 9, 1), ['#d9c4a6', '#cdb593', '#c1a783'][i], 2);
  // flag on the porch post
  c.save(); c.translate(168, -176); c.rotate(-0.66); inked(c, rrect(0, -2.5, 104, 5, 2), '#8a6644', 1.6); c.restore();
  c.save(); c.translate(204, -228); const F = blob([[0, 0, 1], [26, 6], [52, -3], [70, 3, 1], [66, 48, 1], [46, 43], [22, 51], [-3, 44, 1]]); inked(c, F, '#fbf4e6', 2); c.clip(F); c.strokeStyle = '#b23a34'; c.lineWidth = 4; for (let i = 0; i < 7; i++) c.stroke(line([[-4, 3 + i * 7.6], [24, 9 + i * 7.6], [50, 1 + i * 7.6], [72, 6 + i * 7.6]])); c.fillStyle = '#34416c'; c.fill(poly([[-3, -4], [30, 6], [29, 29], [-4, 24]])); c.fillStyle = '#fff'; for (let i = 0; i < 12; i++) c.fill(oval(3 + (i % 4) * 7, 5 + ((i / 4) | 0) * 7 + (i % 4) * 1.2, 1.3, 1.3)); c.restore();
  // planting
  foliage(c, [[-300, -22, 28], [-262, -26, 32], [-222, -20, 26]], '#6c8445', '#a3ad5e', '#37481f', 3, 2.6); foliage(c, [[40, -20, 26], [78, -24, 30], [116, -20, 26]], '#6c8445', '#a3ad5e', '#37481f', 5, 2.6);
  const r = rng(8); for (let i = 0; i < 40; i++) { const x = i % 2 ? lerp(-325, -198, r()) : lerp(16, 140, r()); c.fillStyle = ['#e0745a', '#f2c25a', '#f3e2e0', '#c65f89'][i % 4]; c.fill(oval(x, lerp(-44, -8, r()), 4, 3.6)); }
}); s.lit = lit; return s; };

const houseBack = () => { const lit = []; const s = mk(7.2, 6.6, 110, c => {
  shade(c, 0, 360, 0, 20);
  inked(c, rrect(-230, -640, 50, 150, 2), '#a65f46', 3); for (let y = -630; y < -500; y += 12) ink(c, [[-230, y], [-180, y]], 1, 0.4);
  siding(c, [[-300, 0], [-300, -400], [290, -400], [290, 0]], '#f5e5c9', 'rgba(150,110,76,.3)');
  roof(c, [[-340, -388], [-262, -548], [250, -548], [332, -388]], '#5f5a70'); inked(c, rrect(-342, -394, 676, 13, 2), '#fff6e6', 2.6);
  win(c, -246, -352, 78, 92, lit); win(c, -52, -352, 78, 92, lit); win(c, 150, -352, 78, 92, lit);
  // kitchen window and wide glass doors
  win(c, -262, -190, 116, 84, lit);
  inked(c, rrect(-92, -222, 290, 222, 3), '#fff6e6', 2.8); c.fillStyle = vgrad(c, -214, 0, [[0, '#ffedb8'], [0.6, '#ffcc74'], [1, '#e99a4c']]); c.fillRect(-84, -214, 274, 212);
  // a glimpse of the room: lamp, shelf, picture
  c.fillStyle = 'rgba(150,84,40,.45)'; c.fillRect(-62, -112, 70, 8); c.fillRect(-58, -104, 6, 100); c.fillRect(-4, -104, 6, 100); c.fill(rrect(-46, -140, 12, 28, 2)); c.fill(rrect(-30, -146, 9, 34, 2)); c.fill(rrect(-16, -136, 14, 24, 2)); c.strokeStyle = 'rgba(150,84,40,.5)'; c.lineWidth = 3; c.stroke(rrect(96, -178, 60, 46, 2)); c.fill(rrect(84, -74, 92, 74, 10)); c.fillStyle = 'rgba(255,255,240,.8)'; c.fill(poly([[34, -214], [26, -190], [58, -190], [50, -214]]));
  for (const x of [-84, 7, 99, 190]) ink(c, [[x, -214], [x, -2]], 3); ink(c, [[-84, -214], [190, -214]], 2.4); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(poly([[-70, -214], [-34, -214], [-74, -60], [-84, -60], [-84, -160]])); c.fill(poly([[112, -214], [150, -214], [104, -30], [99, -30], [99, -160]]));
  lit.push([50, -110, 170]);
  inked(c, rrect(218, -196, 16, 26, 3), '#ffdf94', 2); ink(c, [[226, -206], [226, -196]], 3); lit.push([226, -184, 40]);
  // wooden deck
  const d = poly([[-318, 0], [-300, -18], [300, -18], [318, 0], [318, 14], [-318, 14]]); inked(c, d, '#b88a5c', 2.6); ink(c, [[-318, 0], [318, 0]], 1.8, 0.6); for (let x = -290; x < 300; x += 24) ink(c, [[x, -18], [x * 1.05, 0]], 1, 0.4);
  foliage(c, [[-286, -20, 26], [-254, -26, 30], [-218, -20, 24]], '#68803f', '#9fab5a', '#33431d', 13, 2.6); const r = rng(8); for (let i = 0; i < 16; i++) { c.fillStyle = ['#e0745a', '#f2c25a', '#f3e2e0'][i % 3]; c.fill(oval(lerp(-304, -200, r()), lerp(-46, -10, r()), 3.8, 3.4)); }
  // potted tulsi by the door
  inked(c, poly([[238, -18], [232, -52], [272, -52], [266, -18]]), '#b9653f', 2.4); foliage(c, [[242, -70, 16], [262, -72, 17], [252, -86, 18]], '#5f7f3e', '#93a95a', '#2f4420', 21, 2.2, 0.6);
}); s.lit = lit; return s; };

// hedge with a flower arch, walked through into the garden
const arch = () => mk(9, 3.5, 110, c => {
  shade(c, 0, 440, 0, 14);
  const hedge = (x0, x1, s) => { const L = []; for (let x = x0; x <= x1; x += 42) { L.push([x, -44, 46], [x + 10, -104, 48], [x - 8, -158, 44]); } foliage(c, L, '#5e7740', '#93a358', '#2c3c1c', s, 3); };
  hedge(-440, -128, 31); hedge(128, 440, 32);
  for (const s of [-1, 1]) { inked(c, rrect(s * 98 - 7, -232, 14, 236, 3), '#f3e6d0', 2.6); inked(c, rrect(s * 72 - 5, -226, 10, 230, 3), '#dccab0', 2.2); for (let y = -210; y < 0; y += 30) ink(c, [[s * 72, y], [s * 98, y + 10]], 2, 0.5); }
  c.strokeStyle = INK; c.lineWidth = 17; c.beginPath(); c.arc(0, -226, 98, Math.PI, 0); c.stroke(); c.strokeStyle = '#f3e6d0'; c.lineWidth = 12; c.stroke(); c.strokeStyle = INK; c.lineWidth = 13; c.beginPath(); c.arc(0, -226, 72, Math.PI, 0); c.stroke(); c.strokeStyle = '#dccab0'; c.lineWidth = 8; c.stroke();
  const r = rng(17), L = []; for (let i = 0; i < 17; i++) { const a = Math.PI + (i / 16) * Math.PI; L.push([Math.cos(a) * 100, -226 + Math.sin(a) * 98, lerp(14, 25, r())]); } for (const s of [-1, 1]) for (let y = -200; y < -20; y += 34) if (r() > 0.2) L.push([s * 100 + (r() - 0.5) * 12, y, lerp(12, 20, r())]);
  foliage(c, L, '#66803f', '#9caf5c', '#33461f', 19, 2.2, 0.7);
  for (let i = 0; i < 95; i++) { const q = L[(r() * L.length) | 0], x = q[0] + (r() - 0.5) * q[2] * 1.9, y = q[1] + (r() - 0.5) * q[2] * 1.9, R = lerp(3.4, 6.4, r()), f = ['#e86f7a', '#f7c9c4', '#d8475f', '#fbe7d8'][(r() * 4) | 0]; c.fillStyle = f; c.fill(oval(x, y, R, R)); c.fillStyle = 'rgba(120,30,40,.35)'; c.fill(oval(x + 0.6, y + 0.6, R * 0.45, R * 0.4)); }
});

// ---- Shree's table ------------------------------------------------------
const dish = (c, x, y, rx, ry, col = '#d9dce0', rim = '#8e959c') => { shade(c, x, rx * 1.15, y + ry * 0.5, ry * 0.9); inked(c, oval(x, y, rx, ry), col, 2); c.strokeStyle = rim; c.lineWidth = 1.4; c.stroke(oval(x, y, rx * 0.84, ry * 0.8)); };
const bowl = (c, x, y, r, col, food, h = 0.62) => { const b = blob([[x - r, y, 1], [x - r * 0.72, y + r * h], [x, y + r * h * 1.2], [x + r * 0.72, y + r * h], [x + r, y, 1]]); inked(c, b, col, 2); inked(c, oval(x, y, r, r * 0.36), food, 1.8); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(oval(x - r * 0.3, y - r * 0.08, r * 0.3, r * 0.08)); };
const foodTable = () => mk(2.7, 1.75, 330, c => {
  shade(c, 0, 128, 2, 13);
  for (const x of [-106, 106]) inked(c, rrect(x - 5, -70, 10, 74, 2), '#7a5636', 2);
  // cloth with a bandhani-like border
  const top = poly([[-104, -112], [104, -112], [124, -72], [-124, -72]]), drop = blob([[-124, -72, 1], [124, -72, 1], [126, -34], [112, -28], [92, -34], [66, -27], [40, -34], [12, -27], [-16, -34], [-42, -27], [-70, -34], [-96, -28], [-116, -34], [-126, -32]]);
  inked(c, drop, '#b8402f', 2.4); volume(c, drop, '#5d1a14', [5, 12], 0.16); for (let x = -114; x < 120; x += 9.5) { c.fillStyle = '#f6d9a0'; c.fill(oval(x, -60, 1.8, 1.8)); c.fill(oval(x + 4, -52, 1.2, 1.2)); } c.strokeStyle = '#f2c25a'; c.lineWidth = 2.6; c.stroke(line([[-125, -42], [-60, -41], [0, -42], [60, -41], [125, -42]]));
  inked(c, top, '#f9ecd4', 2.4); wash(c, top, [-124, -112, 248, 40], ['#ffe9c0', '#e6c9a0'], 10, 3, 0.2); c.strokeStyle = '#b8402f'; c.lineWidth = 2; c.stroke(poly([[-100, -109], [100, -109], [117, -75], [-117, -75]]));
  // back row: samosas, chaas, flowers
  dish(c, -70, -101, 26, 7.4, '#e9e2d2', '#b59f7e'); for (const [x, y] of [[-84, -103], [-70, -104], [-56, -103], [-77, -112], [-63, -112], [-70, -121]]) { inked(c, blob([[x - 9, y + 4], [x, y - 9, 1], [x + 9, y + 4], [x, y + 6]]), '#d08f3e', 1.8); ink(c, [[x - 3, y + 3], [x, y - 5]], 1, 0.4); }
  for (const x of [-30, -15]) { inked(c, poly([[x - 6, -126], [x + 6, -126], [x + 4.5, -101], [x - 4.5, -101]]), '#f7f0dd', 1.8); inked(c, oval(x, -126, 6, 2), '#fffbef', 1.4); c.fillStyle = '#6f8b45'; c.fill(oval(x + 1, -126.4, 2, 1)); }
  inked(c, poly([[4, -118], [16, -118], [14, -102], [6, -102]]), '#5f88a0', 1.8); foliage(c, [[4, -126, 7], [16, -127, 7], [10, -133, 8]], '#6b8546', '#9fae62', '#3a4d24', 5, 1.5, 0.4); for (const [x, y, f] of [[3, -130, '#e86f7a'], [10, -138, '#f2c25a'], [17, -131, '#f7f0e4'], [11, -129, '#e0745a']]) { c.fillStyle = f; c.fill(oval(x, y, 4, 3.6)); c.fillStyle = '#8a4b1e'; c.fill(oval(x, y, 1.2, 1.2)); }
  bowl(c, 42, -109, 17, '#c98b4a', '#5f7f3a'); { const r = rng(6); for (let i = 0; i < 16; i++) { c.fillStyle = ['#d8473a', '#f2e2c0', '#8fae4d', '#e88a3c'][i % 4]; c.fill(oval(42 + (r() - 0.5) * 26, -110 + (r() - 0.5) * 7, 2.8, 2)); } } // salad
  dish(c, 84, -102, 22, 6.4, '#e9e2d2', '#b59f7e'); for (let i = 0; i < 4; i++) inked(c, oval(84 + (i % 2) * 1.6, -104 - i * 4, 17, 4.6), i % 2 ? '#e8c184' : '#dcae6c', 1.6); c.fillStyle = 'rgba(140,80,30,.5)'; for (const [x, y] of [[78, -117], [88, -116], [93, -118], [83, -119]]) c.fill(oval(x, y, 2.2, 1)); // rotis
  // front row
  dish(c, -88, -84, 25, 8, '#e9e2d2', '#b59f7e'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = -101 + i * 13 + j * 2, y = -88 + j * 6; inked(c, rrect(x - 6, y - 6, 12, 9, 2), '#f2cf52', 1.5); c.fillStyle = '#6f8b45'; c.fill(oval(x - 1, y - 4, 1.6, 1)); c.fillStyle = '#4a2c18'; c.fill(oval(x + 3, y - 3, 0.9, 0.9)); } // dhokla
  dish(c, -6, -85, 45, 11.5, '#dfe3e6', '#98a0a8'); // the thali
  bowl(c, -33, -89, 10.5, '#c9ced3', '#e0a63a'); bowl(c, -12, -94, 10.5, '#c9ced3', '#b9482c'); bowl(c, 11, -94, 10.5, '#c9ced3', '#f6ecd2'); bowl(c, 30, -88, 10.5, '#c9ced3', '#7c8f3c');
  inked(c, blob([[-21, -79], [-15, -88], [-6, -91], [3, -88], [9, -79], [-6, -76]]), '#fff9ea', 1.7); c.fillStyle = '#e0a63a'; c.fill(oval(-6, -88, 5, 1.8)); c.fillStyle = '#6f8b45'; c.fill(oval(-3, -86, 1.4, 0.9)); inked(c, blob([[12, -79], [20, -84], [30, -79], [20, -76]]), '#e6bb78', 1.5);
  bowl(c, 64, -86, 15, '#efe6d6', '#8a3d1c'); for (const [x, y] of [[56, -88], [64, -90], [72, -88], [60, -85], [69, -85]]) inked(c, oval(x, y, 4.6, 4), '#9a4a22', 1.3); // gulab jamun
  dish(c, 99, -83, 18, 6, '#e9e2d2', '#b59f7e'); c.lineWidth = 2.6; for (const [x, y] of [[92, -85], [104, -85], [98, -89]]) { c.strokeStyle = '#7a3c10'; c.lineWidth = 3.8; c.beginPath(); c.arc(x, y, 4.6, 0, TAU); c.moveTo(x + 2.2, y); c.arc(x, y, 2.2, 0, TAU); c.stroke(); c.strokeStyle = '#f08a24'; c.lineWidth = 2.2; c.stroke(); } // jalebi
  inked(c, poly([[-58, -96], [-46, -96], [-48, -80], [-56, -80]]), '#b7794a', 1.7); inked(c, oval(-52, -96, 6, 2), '#f5b93e', 1.4); // mango lassi in clay
});
// ---- the right-hand side ------------------------------------------------
const sofa = () => mk(2.8, 1.35, 230, c => {
  shade(c, 0, 134, 2, 14);
  for (const x of [-116, 116]) inked(c, rrect(x - 6, -14, 12, 17, 2), '#6b4a2e', 2);
  inked(c, blob([[-112, -20, 1], [-114, -82], [-104, -104], [-50, -110], [50, -110], [104, -104], [114, -82], [112, -20, 1]]), '#8fa39a', 2.8);
  for (let i = -1; i < 2; i++) { const b = rrect(i * 70 - 34, -100, 68, 58, 14); inked(c, b, '#a3b5aa', 2.4); volume(c, b, '#3f5550', [5, 12, 22], 0.1); }
  for (let i = -1; i < 2; i++) { const b = rrect(i * 70 - 35, -52, 70, 26, 10); inked(c, b, '#b3c3b6', 2.4); volume(c, b, '#3f5550', [5, 12], 0.12); }
  inked(c, rrect(-112, -30, 224, 20, 5), '#84978e', 2.4);
  for (const s of [-1, 1]) { const b = blob([[s * 106, -10, 1], [s * 104, -62], [s * 112, -76], [s * 128, -74], [s * 134, -60], [s * 132, -10, 1]]); inked(c, b, '#93a79d', 2.6); volume(c, b, '#3f5550', [5, 12], 0.14); }
  c.save(); c.translate(-72, -68); c.rotate(-0.2); inked(c, rrect(-20, -20, 40, 38, 8), '#d98b4a', 2.2); ink(c, [[-12, -12], [12, 12]], 1.4, 0.35); ink(c, [[12, -12], [-12, 12]], 1.4, 0.35); c.restore();
  c.save(); c.translate(66, -68); c.rotate(0.16); inked(c, rrect(-20, -20, 40, 38, 8), '#b8402f', 2.2); for (let i = 0; i < 9; i++) { c.fillStyle = '#f6d9a0'; c.fill(oval(-11 + (i % 3) * 11, -11 + ((i / 3) | 0) * 11, 2, 2)); } c.restore();
  // folded throw
  inked(c, blob([[84, -104, 1], [112, -100, 1], [116, -40], [112, -22, 1], [86, -24, 1], [88, -60]]), '#f1dfc0', 2.2); for (let y = -94; y < -26; y += 11) { c.strokeStyle = '#c65f49'; c.lineWidth = 2.4; c.stroke(line([[86, y], [113, y + 3]])); }
});
// screen rectangle of the laptop, in metres from the foot of the table (x centre, y centre, w, h)
export const SCREEN = { x: 0, y: 1.075, w: 0.66, h: 0.44 };
const laptopTable = () => mk(1.5, 1.4, 620, c => {
  const iq = (path, f, w) => inked(c, path, f, w * 0.6);
  shade(c, 0, 62, 2, 9);
  for (const [x, y] of [[-52, 2], [52, 2], [-44, -4], [44, -4]]) iq(poly([[x * 0.94 - 3, -72], [x * 0.94 + 3, -72], [x + 2.4, y], [x - 2.4, y]]), '#7a5636', 1.4);
  iq(rrect(-50, -40, 100, 3, 1), '#8a6240', 1.2);
  const top = poly([[-56, -86], [56, -86], [66, -70], [-66, -70]]); iq(top, '#b98a5a', 1.6); wash(c, top, [-66, -86, 132, 16], ['#e0b07a', '#7f5836', '#cf9e68'], 14, 5, 0.22); for (const y of [-82, -77.5, -73.5]) ink(c, [[-62, y], [-10, y + 0.7], [62, y]], 0.5, 0.35); iq(poly([[-66, -70], [66, -70], [66, -65], [-66, -65]]), '#8f6740', 1.4);
  // an indigo block-print runner hangs over the front
  const run = blob([[-58, -70.6, 1], [58, -70.6, 1], [58.6, -44], [44, -41.4], [29, -43.6], [14, -41.2], [-1, -43.6], [-16, -41.2], [-31, -43.6], [-45, -41.4], [-58.6, -44]]); iq(run, '#3d4f80', 1.5); wash(c, run, [-60, -71, 120, 31], ['#6d7fb4', '#26325c'], 16, 5, 0.18);
  c.save(); c.clip(run); for (let r = 0; r < 3; r++) for (let i = -8; i < 9; i++) { const x = i * 7.6 + (r % 2) * 3.8, y = -65 + r * 6.6; c.fillStyle = '#f0e2c4'; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; c.fill(oval(x + Math.cos(a) * 1.15, y + Math.sin(a) * 1.15, 0.85, 0.85)); } c.fillStyle = '#e0a04c'; c.fill(oval(x, y, 0.6, 0.6)); } c.strokeStyle = '#f0e2c4'; c.lineWidth = 0.8; c.stroke(line([[-60, -47.4], [60, -47.4]])); c.strokeStyle = '#e0a04c'; c.lineWidth = 0.6; c.stroke(line([[-60, -45.6], [60, -45.6]])); c.restore();
  // lid
  iq(rrect(-36, -132.6, 72, 50.4, 2.6), '#3b3d45', 1.5); c.fillStyle = '#14203c'; c.fillRect(-33, -129.5, 66, 44); c.fillStyle = '#8b8f99'; c.fill(oval(0, -131.1, 0.5, 0.5));
  // keyboard
  iq(poly([[-35, -82.4], [35, -82.4], [41, -73], [-41, -73]]), '#b9bcc4', 1.4); c.fillStyle = '#4a4d57'; c.fill(poly([[-32, -81.2], [32, -81.2], [35, -77], [-35, -77]])); for (let i = 1; i < 4; i++) { c.strokeStyle = 'rgba(200,205,215,.5)'; c.lineWidth = 0.35; c.stroke(line([[-33, -81.2 + i * 1.05], [33, -81.2 + i * 1.05]])); } for (let x = -30; x < 33; x += 4) c.stroke(line([[x, -81.2], [x * 1.08, -77]])); iq(poly([[-9, -76.2], [9, -76.2], [10, -73.8], [-10, -73.8]]), '#a6aab3', 0.6);
  // chai and a notebook
  iq(blob([[46, -88], [57, -88], [56, -78], [51.5, -76], [47, -78]]), '#c65f49', 1.2); iq(oval(51.5, -88, 5.5, 1.7), '#a5682f', 1); c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.arc(58, -83, 3, -1.4, 1.4); c.stroke(); c.strokeStyle = '#c65f49'; c.lineWidth = 1.3; c.stroke();
  iq(poly([[-61, -77], [-45, -79], [-43, -72.4], [-60, -71.2]]), '#f6ecd6', 1.1); for (let i = 0; i < 3; i++) ink(c, [[-58.6, -75.6 + i * 1.4], [-46.4, -77 + i * 1.45]], 0.4, 0.55); ink(c, [[-50, -79.6], [-42, -73.4]], 1.3, 0.9);
});
const fence = () => mk(4.04, 1.9, 90, c => { for (let x = -202; x < 200; x += 16.8) { const b = rrect(x, -176, 16, 180, 2); inked(c, b, (x / 16.8 | 0) % 2 ? '#a67c53' : '#9a7049', 1.6); } inked(c, rrect(-204, -182, 408, 9, 2), '#b68c60', 1.8); wash(c, null, [-202, -180, 404, 180], ['#e0b07a', '#6b4a2e'], 10, 3, 0.12); });
const bulbPole = () => mk(0.5, 3.3, 110, c => { shade(c, 0, 18, 0, 4); inked(c, rrect(-4.5, -318, 9, 322, 2), '#7a5636', 2); inked(c, rrect(-6.5, -324, 13, 9, 3), '#94704a', 1.8); });
const skyline = () => mk(40, 9.4, 18, c => { // far shore: towers and the statue, hazy
  c.fillStyle = '#8c6a86'; const r = rng(41); let x = -1900; while (x < 1500) { const w = lerp(60, 150, r()), e = Math.exp(-Math.pow((x + 500) / 620, 2)), h = lerp(90, 230, r()) + e * lerp(120, 420, r()); c.fillRect(x, -h, w, h); if (r() > 0.75) c.fillRect(x + w / 2 - 6, -h - 90, 12, 90); x += w * lerp(0.8, 1.25, r()); }
  c.fillStyle = 'rgba(255,220,150,.8)'; for (let i = 0; i < 110; i++) { const X = lerp(-1300, 300, r()); c.fillRect(X, -lerp(20, 200, r()), 9, 12); }
  c.save(); c.translate(1080, 0); c.fillStyle = '#6f7f86'; c.fill(poly([[-120, 0], [-100, -60], [100, -60], [120, 0]])); c.fill(poly([[-62, -60], [-48, -300], [48, -300], [62, -60]]));
  c.fill(blob([[-46, -296], [-40, -440], [-30, -540], [-34, -590], [0, -610], [34, -590], [32, -540], [44, -440], [52, -296]])); c.fill(oval(2, -640, 25, 33)); c.fill(poly([[-34, -652], [-60, -694], [-24, -672], [-18, -722], [0, -678], [18, -722], [26, -672], [62, -694], [36, -652]]));
  c.strokeStyle = '#6f7f86'; c.lineWidth = 26; c.stroke(line([[24, -570], [66, -660], [74, -800]])); c.fill(poly([[54, -800], [96, -800], [88, -830], [62, -830]])); c.fillStyle = '#ffd98a'; c.fill(blob([[60, -832], [66, -868], [76, -900], [86, -866], [90, -832]])); c.fillStyle = '#6f7f86'; c.save(); c.translate(-40, -480); c.rotate(0.3); c.fillRect(-24, -44, 40, 84); c.restore(); c.restore();
});

export const PALETTE = { india: ['#7b8a3f', '#b3b35a', '#3f4a1f'], maple: ['#c4692f', '#eaa14a', '#71341a'], gold: ['#c99335', '#f0c35c', '#75501a'], green: ['#5f7b42', '#96a95c', '#2c3f1f'] };
export const PAINT = { // painted one per tick while the page loads
  neem: () => tree(11, PALETTE.india, 9), neem2: () => tree(12, ['#6e8444', '#a9b060', '#39471f'], 8), maple: () => tree(13, PALETTE.maple, 9), gold: () => tree(14, PALETTE.gold, 8), oak: () => tree(15, PALETTE.green, 9),
  palm, tuftIN: () => tuft(['#8f9a45', '#b3ad55', '#6d7a33'], ['#f2c93e', '#f5d660'], 1), tuftUS: () => tuft(['#6f8d46', '#8da654', '#55713a'], null, 2), tuftFl: () => tuft(['#6f8d46', '#8da654', '#55713a'], ['#f3e6ee', '#e86f7a', '#f2c25a'], 3),
  bush: () => bush(5, ['#7c8a42', '#b1b15c', '#414d22'], ['#e86f4a', '#f2c25a']), bushUS: () => bush(6, ['#5f7b42', '#96a95c', '#2c3f1f'], ['#e58fa8', '#f7e2e4']),
  milestone, ropePost, picket, mailbox, houseFront, houseBack, arch, foodTable, sofa, laptopTable, fence, bulbPole, skyline,
};
