// Jay & Shree, always seen from behind. One rig, posed by numbers, so every scene blends into the next.
// Units: 690 = one metre. Origin: the ground midway between them. Seated outlines are traced from the picture.
import { all, TAU, clamp, lerp, smooth, mix, rgba, rng, curve, blob, line, oval, resample, limb, inked, volume, vgrad, INK } from './paint.js';

const OX = 745, OY = 925; // where that origin sits in the picture
const T = (...p) => p.map(([x, y]) => [x - OX, y - OY]);
const K = 6;
const chain = segs => segs.flatMap(s => resample(s, K).slice(0, -1));

const SHAPE = {
  jLean: chain([
    T([850, 230], [885, 212], [920, 206]), T([920, 206], [962, 209], [1012, 218], [1058, 240]),
    T([1058, 240], [1092, 274], [1112, 322], [1124, 362]), T([1124, 362], [1142, 406], [1162, 480], [1172, 690]),
    T([1170, 690], [1000, 705], [862, 690]), T([862, 690], [866, 620], [850, 560], [836, 500]),
    T([836, 500], [822, 450], [806, 400], [800, 372]), T([800, 372], [790, 330], [792, 285]), T([792, 285], [812, 255], [850, 230])]),
  jUp: chain([
    [[-50, -1002], [0, -994], [50, -1002]], [[50, -1002], [86, -984], [126, -962], [154, -925]],
    [[154, -925], [160, -880], [154, -820], [149, -760]], [[149, -760], [146, -680], [146, -600], [142, -548]],
    [[142, -548], [0, -537], [-142, -548]], [[-142, -548], [-146, -600], [-146, -680], [-147, -720]],
    [[-147, -720], [-150, -780], [-152, -840]], [[-152, -840], [-159, -890], [-152, -930]], [[-152, -930], [-120, -964], [-50, -1002]]]),
  sLean: chain([
    T([560, 250], [585, 254], [607, 262]), T([607, 262], [622, 280], [630, 310]), T([630, 310], [634, 350], [632, 400]),
    T([632, 400], [626, 470], [632, 540], [630, 690]), T([630, 690], [480, 700], [325, 690]), T([325, 690], [312, 600], [306, 480]),
    T([306, 480], [312, 420], [320, 385]), T([320, 385], [335, 345], [370, 315]), T([370, 315], [460, 270], [560, 250])]),
  sUp: chain([
    [[-40, -905], [0, -898], [40, -905]], [[40, -905], [78, -891], [110, -873], [128, -842]], [[128, -842], [131, -790], [121, -730]],
    [[121, -730], [112, -660], [120, -580], [134, -500]], [[134, -500], [0, -489], [-134, -500]], [[-134, -500], [-120, -580], [-112, -650]],
    [[-112, -650], [-116, -700], [-124, -770]], [[-124, -770], [-132, -810], [-128, -842]], [[-128, -842], [-100, -880], [-40, -905]]]),
};
// the forearm each of them is resting on: traced, then tucked back inside the body as they rise
const PIL = {
  jA: T([836, 236], [806, 250], [768, 266], [736, 273], [716, 292], [707, 318], [711, 344], [734, 361], [768, 371], [800, 383], [830, 384], [850, 330]),
  jB: [[160, -900], [130, -905], [110, -890], [95, -870], [90, -840], [95, -810], [105, -790], [120, -770], [140, -760], [170, -760], [200, -780], [200, -860]],
  sA: T([600, 262], [630, 259], [658, 272], [681, 285], [699, 308], [704, 336], [694, 362], [664, 384], [632, 400], [600, 400], [585, 330]),
  sB: [[-210, -800], [-190, -805], [-170, -800], [-155, -785], [-150, -760], [-152, -735], [-160, -715], [-180, -700], [-200, -695], [-220, -700], [-225, -760]],
};
// Shree's hair: outer edge → crown → front → right edge → V tip → left edge
const hairChain = segs => segs.flatMap(([n, pts]) => resample(pts, n).slice(0, -1));
const HAIR = {
  lean: hairChain([
    [11, T([345, 297], [365, 285], [395, 250], [445, 227], [480, 215], [515, 195], [540, 170], [570, 152], [600, 149])],
    [6, T([600, 149], [643, 156], [676, 174], [694, 200])],
    [12, T([694, 200], [691, 217], [676, 220], [660, 232], [650, 246], [640, 258], [626, 266], [614, 274], [607, 290], [600, 318], [597, 340])],
    [9, T([597, 340], [583, 360], [560, 369], [540, 387], [500, 397], [470, 396], [420, 407])],
    [8, T([420, 407], [400, 400], [372, 372], [347, 352], [343, 325], [345, 297])]]),
  back: hairChain([
    [11, [[-124, -735], [-123, -800], [-115, -868], [-100, -930], [-89, -985], [-85, -1040], [-67, -1085], [-36, -1106], [0, -1112]]],
    [6, [[0, -1112], [36, -1106], [67, -1085], [85, -1040]]],
    [12, [[85, -1040], [89, -985], [100, -930], [115, -868], [123, -800], [124, -735]]],
    [9, [[124, -735], [108, -686], [80, -636], [44, -588], [0, -548]]],
    [8, [[0, -548], [-44, -588], [-80, -636], [-108, -686], [-124, -735]]]]),
  side: hairChain([
    [11, [[-124, -735], [-121, -820], [-112, -895], [-101, -960], [-97, -1030], [-77, -1082], [-40, -1108], [0, -1112]]],
    [6, [[0, -1112], [40, -1106], [72, -1086], [87, -1054]]],
    [12, [[87, -1054], [84, -1036], [64, -1030], [46, -1012], [40, -980], [50, -945], [78, -890], [104, -830], [118, -780], [121, -735]]],
    [9, [[121, -735], [106, -686], [80, -636], [44, -588], [0, -548]]],
    [8, [[0, -548], [-44, -588], [-80, -636], [-108, -686], [-124, -735]]]]),
};
// heads, local to the skull centre
const JH = {
  side: [[-90, -6], [-97, -36], [-84, -70], [-50, -97], [-8, -108], [38, -101], [74, -73], [92, -32], [90, 12], [76, 44], [52, 64], [33, 50], [27, 18], [10, -14], [-7, -5], [-10, 24], [-25, 19], [-29, -14], [-50, -28], [-72, -18]],
  back: [[-84, -10], [-89, -38], [-79, -70], [-48, -98], [0, -109], [48, -99], [79, -70], [89, -38], [84, 0], [73, 34], [46, 64], [15, 72], [-15, 72], [-46, 64], [-64, 46], [-73, 32], [-79, 18], [-82, 6], [-84, 0], [-84, -5]],
};
const FACE = { // Shree's profile; Jay's is mirrored and a touch squarer
  side: [[20, -60], [46, -50], [70, -30], [76, -8], [77, 4], [95, 27], [84, 34], [87, 45], [86, 55], [79, 62], [75, 79], [52, 89], [16, 74], [-12, 48], [-12, -44]],
  back: [[30, -60], [50, -50], [60, -28], [62, -8], [62, 4], [60, 20], [58, 30], [54, 42], [50, 50], [46, 56], [40, 64], [26, 72], [-20, 70], [-40, 48], [-30, -44]],
};
const C = {
  navy: ['#3d3c4b', '#34416c'], navyHi: ['#564e5c', '#5c6a98'], navyLo: ['#26252d', '#1d2545'],
  olive: ['#79673f', '#7b7f49'], oliveHi: ['#967a4b', '#a4a566'], oliveLo: ['#4b3f27', '#4c5230'],
  skinJ: ['#b2682f', '#b87748'], skinS: ['#bd7437', '#c98a58'], skinLo: ['#7d431c', '#8a5232'],
  hair: ['#33231a', '#33231b'], hairHi: ['#5b3f2a', '#6b4a31'], hairLo: ['#1b110b', '#1a1110'],
  jean: ['#5f5750', '#6f7076'], denim: ['#4b4a4c', '#4a5672'], shoeJ: ['#4a3226', '#5b3c2b'], shoeS: ['#7c6a58', '#d8c7ae'],
};

const L2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const morph = (A, B, t) => A.map((p, i) => L2(p, B[i], t));
const shift = (A, x, y) => A.map(p => [p[0] + x, p[1] + y]);
export function mixPose(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  if (typeof a === 'number') return lerp(a, b, t);
  if (Array.isArray(a)) return a.map((v, i) => mixPose(v, b[i], t));
  const o = {};
  for (const k in a) o[k] = mixPose(a[k], b[k], t);
  return o;
}

// ---- poses -------------------------------------------------------------
const base = {
  clasp: 1, claspAt: [0, -430, 0], walk: 0,
  J: { x: 185, lean: 0, turn: 0, tilt: 0, smile: 0, hd: [0, 0, 0], hip: [0, -552], aL: [[54, -914], [16, -690], [8, -474]], aR: [[316, -914], [348, -690], [344, -478]] },
  S: { x: -185, lean: 0, turn: 0, tilt: 0, smile: 0, hd: [0, 0, 0], hip: [0, -505], aR: [[-65, -838], [-40, -640], [-14, -474]], aL: [[-305, -838], [-330, -635], [-322, -440]] },
};
const pose = (o) => {
  const p = JSON.parse(JSON.stringify(base));
  for (const k in o) if (k !== 'J' && k !== 'S') p[k] = o[k];
  Object.assign(p.J, o.J || {}); Object.assign(p.S, o.S || {});
  return p;
};
export const POSE = {
  seat: pose({
    claspAt: [-17, -353, 0],
    J: { lean: 1, turn: 1, hd: [0, 21, 0], hip: [50, -235], aL: [[72, -548], [52, -468], [21, -394]], aR: [[300, -610], [330, -500], [320, -360]] },
    S: { lean: 1, turn: 1, hip: [-50, -235], aR: [[-108, -522], [-76, -452], [-42, -388]], aL: [[-330, -520], [-370, -440], [-360, -330]] },
  }),
  rise: pose({ // half way up, heads lifted, still looking at each other
    claspAt: [-8, -385, 0],
    J: { lean: 0.42, turn: 1, hip: [14, -420], hd: [0, 0, -0.02], aL: [[58, -760], [34, -590], [12, -428]], aR: [[318, -800], [350, -590], [345, -420]] },
    S: { lean: 0.42, turn: 1, hip: [-14, -400], hd: [0, 0, 0.02], aR: [[-84, -705], [-58, -560], [-26, -428]], aL: [[-318, -700], [-350, -540], [-342, -380]] },
  }),
  gaze: pose({ J: { turn: 1, smile: 1, hd: [-6, 6, -0.06] }, S: { turn: 1, smile: 1, hd: [4, 2, -0.08] } }),
  stand: pose({}),
  embrace: pose({
    clasp: 0,
    J: { x: 118, hd: [-12, 4, -0.1], aL: [[-18, -918], [-120, -842], [-212, -836]], aR: [[258, -922], [318, -740], [322, -560]] },
    S: { x: -112, hd: [18, 2, 0.13], aR: [[8, -834], [96, -716], [196, -664]], aL: [[-232, -838], [-292, -680], [-306, -520]] },
  }),
};
POSE.lookup = mixPose(POSE.embrace, POSE.embrace, 0.5);
POSE.lookup = JSON.parse(JSON.stringify(POSE.embrace));
Object.assign(POSE.lookup.J, { tilt: 1, hd: [-10, 0, -0.06] });
Object.assign(POSE.lookup.S, { tilt: 1, hd: [14, 0, 0.1] });

// ---- pieces ------------------------------------------------------------
const tone = (k, amb, a = 1) => mix(C[k][0], C[k][1], amb, a);

function legs(c, who, p, o, phase) {
  const { amb, lw } = o, w = p.walk, P = p[who], jay = who === 'J';
  const hx = P.x + P.hip[0], hy = P.hip[1], s = jay ? 1 : 0.9;
  const cloth = tone(jay ? 'jean' : 'denim', amb), feet = tone(jay ? 'shoeJ' : 'shoeS', amb);
  const limbs = [-1, 1].map(side => {
    const a = phase + (side > 0 ? Math.PI : 0) + (jay ? 0 : 0.25);
    const fwd = Math.cos(a) * w;                 // +1 = that foot is ahead (further up the screen)
    const lift = Math.max(0, -Math.sin(a)) * w;  // swinging through
    const ax = P.x + side * 54 * s, ay = -44 - fwd * 20 - lift * 46;
    return { side, fwd, lift, h: [hx + side * 62 * s, hy + 12], k: [P.x + side * 60 * s + lift * side * 5, lerp(-300, -150, P.lean) * s - fwd * 10 - lift * 14], a: [ax, ay] };
  }).sort((a, b) => b.fwd - a.fwd);
  for (const g of limbs) {
    // shoe from behind; the sole shows a little as the heel lifts
    const sx = g.a[0], sy = g.a[1], sc = 1 - g.fwd * 0.06;
    const shoe = blob([[sx - 33 * sc, sy + 20], [sx - 27 * sc, sy - 14], [sx + 27 * sc, sy - 14], [sx + 33 * sc, sy + 20], [sx + 30 * sc + g.side * 5, sy + 43], [sx, sy + 48], [sx - 30 * sc + g.side * 5, sy + 43]]);
    inked(c, shoe, feet, lw);
    c.strokeStyle = rgba(INK, 0.45); c.lineWidth = lw * 0.8;
    c.stroke(line([[sx - 29 * sc, sy + 31 - g.lift * 10], [sx, sy + 36 - g.lift * 12], [sx + 29 * sc, sy + 31 - g.lift * 10]]));
    const leg = blob(limb(g.h, g.k, g.a, 128 * s, 96 * s, 76 * s, false));
    inked(c, leg, cloth, lw);
    volume(c, leg, tone('hairLo', amb), [10, 22, 36, 52, 70], 0.055);
    c.strokeStyle = rgba(INK, 0.35); c.lineWidth = lw * 0.7;
    c.stroke(line([[g.k[0] - 28 * s, g.k[1] + 6], [g.k[0] - 4, g.k[1] + 16], [g.k[0] + 26 * s, g.k[1] + 4]]));
    c.stroke(line([[g.a[0] - 26 * s, g.a[1] - 24], [g.a[0], g.a[1] - 14], [g.a[0] + 26 * s, g.a[1] - 22]]));
  }
}

function headAt(who, P) {
  const jay = who === 'J', L = P.lean;
  const up = jay ? [P.x, -1096] : [P.x, -1012];
  const dn = jay ? [94, -722] : [-128, -712];
  const l = smooth(L);
  return {
    x: lerp(up[0], dn[0], l) + P.hd[0], y: lerp(up[1], dn[1], l) + P.hd[1] + P.tilt * 26,
    r: lerp(0, jay ? -0.22 : 0.3, l) + P.hd[2], s: lerp(1, jay ? 0.9 : 0.86, l), sy: lerp(1, jay ? 0.9 : 1, l), // his head is tucked down on the table
  };
}

function face(c, who, P, o, H) {
  const { amb, lw } = o, jay = who === 'J', m = jay ? -1 : 1, t = P.turn;
  const skin = tone(jay ? 'skinJ' : 'skinS', amb);
  c.save();
  c.translate(H.x, H.y); c.rotate(H.r); c.scale(H.s, H.s * H.sy);
  const f = morph(FACE.back, FACE.side, smooth(t)).map(([x, y]) => [x * m * (jay ? 1.06 : 1), y * (jay ? 1.06 : 1)]);
  const F = blob(f);
  inked(c, F, skin, lw);
  volume(c, F, tone('skinLo', amb), [8, 18, 30, 44], 0.06);
  const e = clamp((t - 0.62) / 0.3);
  if (e > 0) {
    c.globalAlpha *= e;
    const ex = 58 * m, ey = 6, open = 1 - o.blink;
    c.fillStyle = rgba('#e08a5a', 0.28); c.fill(oval(50 * m, 34, 17, 11));
    if (open > 0.15) {
      c.fillStyle = '#fbf3e6'; c.fill(oval(ex, ey, 10.5, 8.6 * open));
      c.fillStyle = '#23140d'; c.fill(oval(ex + 3 * m, ey, 6.4, 8.2 * open));
      c.fillStyle = '#fff'; c.fill(oval(ex + 5 * m, ey - 3, 2, 2));
    }
    c.strokeStyle = '#1b0f0a'; c.lineWidth = lw * 1.15; c.lineCap = 'round';
    c.stroke(line([[ex - 13 * m, ey + 1 - 4 * open], [ex - 1 * m, ey - 9.4 * open], [ex + 12 * m, ey - 5 * open]]));
    if (!jay) c.stroke(line([[ex + 9 * m, ey - 5 * open], [ex + 17 * m, ey - 8 * open]]));
    c.lineWidth = lw * (jay ? 2.4 : 1.7);
    c.stroke(line([[ex - 16 * m, ey - 15], [ex - 2 * m, ey - 23], [ex + 14 * m, ey - 22]]));
    c.lineWidth = lw * 0.9;
    c.stroke(line([[86 * m, 47], [76 * m, 48 - P.smile * 1], [68 * m, 46 - P.smile * 7]]));
  }
  c.restore();
}

function ear(c, x, y, rx, ry, rot, o, skin) {
  const E = oval(x, y, rx, ry, rot);
  inked(c, E, skin, o.lw);
  c.strokeStyle = rgba('#6b3517', 0.6); c.lineWidth = o.lw * 0.7;
  c.beginPath(); c.ellipse(x, y, rx * 0.5, ry * 0.58, rot, -2.4, 1.9); c.stroke();
}

function jayHair(c, P, o, H) {
  const { amb, lw } = o, t = smooth(P.turn), tl = P.tilt, skin = tone('skinJ', amb);
  c.save();
  c.translate(H.x, H.y); c.rotate(H.r); c.scale(H.s, H.s * H.sy);
  // far ear slides out of sight as he turns; the near one comes round to the side of the head
  const back = 1 - t;
  if (back > 0.02) ear(c, lerp(60, 87, back), 10 + tl * 14, 13, 25, 0.12, o, skin);
  if (t < 0.5) ear(c, lerp(-87, -30, t), 10 + tl * 14, 13 + t * 10, 25, -0.12, o, skin);
  const pts = morph(JH.back, JH.side, t).map(([x, y]) => [x, y > 0 ? y * (1 - tl * 0.18) : y * (1 - tl * 0.06) ]);
  const G = blob(pts);
  // little tufts break the outline
  const r = rng(7), tufts = [];
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI * (0.16 + 0.7 * (i / 12)), R = 93 + r() * 4, b = a + 0.2 + r() * 0.12;
    const q = [Math.cos(a) * R * 0.9, Math.sin(a) * R * 1.06 + 1];
    tufts.push(blob([[q[0] * 0.9, q[1] * 0.9], [q[0], q[1]], [Math.cos(b) * (R + 10) * 0.9, Math.sin(b) * (R + 10) * 1.05], [Math.cos(b) * R * 0.82, Math.sin(b) * R * 0.95]]));
  }
  c.strokeStyle = INK; c.lineWidth = lw * 2; c.lineJoin = 'round';
  const tuft = all(tufts); c.stroke(all([G, tuft]));
  c.fillStyle = tone('hair', amb); c.fill(G); c.fill(tuft);
  c.save(); c.clip(G);
  volume(c, G, tone('hairLo', amb), [16, 36, 60], 0.15);
  // locks falling away from the whorl of the crown
  const q = rng(21), wx = lerp(8, 22, t), wy = lerp(-52, -60, t) - tl * -22;
  const strands = [[], []];
  for (let i = 0; i < 46; i++) {
    const a = q() * TAU, d0 = 8 + q() * 46, d1 = d0 + 22 + q() * 30, b = a + 0.34;
    strands[q() > 0.62 ? 1 : 0].push(line([[wx + Math.cos(a) * d0, wy + Math.sin(a) * d0 * 1.1], [wx + Math.cos(a + 0.2) * (d0 + d1) / 2, wy + Math.sin(a + 0.2) * (d0 + d1) / 1.8], [wx + Math.cos(b) * d1, wy + Math.sin(b) * d1 * 1.12]]));
  }
  c.strokeStyle = tone('hairLo', amb, 0.55); c.lineWidth = 2.4; c.stroke(all(strands[0])); c.strokeStyle = tone('hairHi', amb, 0.5); c.lineWidth = 5.5; c.stroke(all(strands[1]));
  c.restore();
  if (t >= 0.5) ear(c, lerp(-30, 9, (t - 0.5) * 2), 13, 19, 29, -0.1, o, skin);
  if (P.tilt < 0.6 && back > 0.4) { // soft hairline at the nape
    c.strokeStyle = tone('hair', amb, 0.5 * back); c.lineWidth = 3;
    for (let i = -4; i <= 4; i++) c.stroke(line([[i * 10, 62], [i * 9.2, 80 - Math.abs(i)]]));
  }
  c.restore();
}

function neck(c, who, P, o, H) {
  const jay = who === 'J', l = P.lean;
  if (l > 0.75) return;
  const a = [H.x + Math.sin(-H.r) * 40, H.y + 40], b = [lerp(P.x, H.x, l * 0.7), lerp(jay ? -985 : -888, jay ? -640 : -640, l)];
  const N = blob(limb(a, L2(a, b, 0.5), b, jay ? 92 : 72, jay ? 88 : 66, jay ? 104 : 88, false));
  inked(c, N, tone(jay ? 'skinJ' : 'skinS', o.amb), o.lw);
  volume(c, N, tone('skinLo', o.amb), [20, 44], 0.14);
}

function hand(c, w, e, size, o, skin, curl = 0) { // loose hand hanging from a wrist
  const a = Math.atan2(w[1] - e[1], w[0] - e[0]) - Math.PI / 2;
  c.save(); c.translate(w[0], w[1]); c.rotate(a); c.scale(size, size);
  const h = blob([[-20, -10], [20, -10], [25, 18], [22, 44], [12, 66 - curl * 14], [-6, 68 - curl * 14], [-20, 48], [-25, 20]]);
  inked(c, h, skin, o.lw);
  volume(c, h, tone('skinLo', o.amb), [12], 0.14);
  c.strokeStyle = rgba('#5e2f16', 0.6); c.lineWidth = o.lw * 0.7;
  for (const x of [-9, 2, 12]) c.stroke(line([[x, 36], [x - 1, 60 - curl * 12]]));
  c.restore();
}

// hand resting flat, fingers spread a little
function restHand(c, x, y, rot, flip, o, skin, size = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(size * flip, size);
  const fingers = [[-40, -13, 0.1], [-46, -1, 0], [-43, 11, -0.08], [-34, 21, -0.2]].map(([fx, fy, r]) => oval(fx + 8, fy, 23, 7.6, r));
  const palm = blob([[-30, -18], [0, -23], [22, -20], [24, 16], [0, 24], [-26, 24]]);
  const thumb = oval(-12, -25, 20, 7.5, 0.5);
  c.strokeStyle = INK; c.lineWidth = o.lw * 2; [thumb, ...fingers, palm].forEach(p => c.stroke(p));
  c.fillStyle = skin; [thumb, ...fingers, palm].forEach(p => c.fill(p));
  c.strokeStyle = rgba('#5e2f16', 0.6); c.lineWidth = o.lw * 0.7;
  c.stroke(line([[-52, -7], [-26, -6]])); c.stroke(line([[-54, 5], [-26, 5]])); c.stroke(line([[-46, 16], [-24, 14]]));
  c.restore();
}

const R0 = [728, 572], H_ = (...p) => p.map(([x, y]) => [x - R0[0], y - R0[1]]);
const CL = {
  his: H_([742, 526], [729, 534], [744, 552], [764, 575], [771, 557], [778, 546], [768, 530]),
  hers: H_([724, 530], [741, 541], [756, 555], [767, 575], [761, 592], [750, 602], [742, 613], [729, 615], [716, 609], [700, 607], [692, 590], [686, 572], [692, 555], [700, 543]),
  fingers: H_([706, 586], [719, 591], [730, 598], [741, 605]),
  knuckle: H_([748, 563], [754, 578], [746, 590]),
};
function clasp(c, p, o) {
  const [x, y, r] = p.claspAt;
  c.save(); c.globalAlpha *= p.clasp; c.translate(x, y); c.rotate(r); c.scale(1.06, 1.06);
  inked(c, blob(CL.his), tone('skinJ', o.amb), o.lw);
  const h = blob(CL.hers);
  inked(c, h, tone('skinS', o.amb), o.lw);
  volume(c, h, tone('skinLo', o.amb), [10, 22], 0.13);
  c.strokeStyle = rgba('#6b3517', 0.6); c.lineWidth = o.lw * 0.7;
  c.stroke(line(H_([738, 560], [748, 572], [750, 586]))); c.stroke(line(H_([727, 564], [738, 577], [741, 590])));
  CL.fingers.forEach(([fx, fy], i) => {
    const f = oval(fx, fy, 7.6, 12.5, -0.75 + i * 0.14);
    inked(c, f, tone('skinJ', o.amb), o.lw * 0.9);
    c.fillStyle = rgba('#f0b98c', 0.75); c.fill(oval(fx - 3.4, fy - 5, 3.2, 4.2, -0.7));
  });
  c.restore();
}

function cuff(c, e, w, width, o) {
  const dx = w[0] - e[0], dy = w[1] - e[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const q = k => [w[0] - dx / l * k, w[1] - dy / l * k], a = q(22), b = width / 2 + 1;
  c.strokeStyle = rgba(INK, 0.6); c.lineWidth = o.lw * 0.8;
  c.stroke(line([[a[0] + nx * b, a[1] + ny * b], [a[0] - dx / l * -3, a[1] - dy / l * -3], [a[0] - nx * b, a[1] - ny * b]]));
}

function cloth(c, who, P, o, arms, pil) {
  const { amb, lw } = o, jay = who === 'J';
  const body = jay ? morph(shift(SHAPE.jUp, P.x, 0), SHAPE.jLean, P.lean) : morph(shift(SHAPE.sUp, P.x, 0), SHAPE.sLean, P.lean);
  const breathe = o.breath * 2.2;
  const B = blob(body.map(([x, y]) => [x + (x > P.x ? 1 : -1) * breathe * 0.5, y - breathe * clamp((-y - 300) / 500)]));
  const parts = [...arms, B];
  if (pil) parts.unshift(pil);
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK; c.lineWidth = lw * 2; c.stroke(all(parts));
  const k = jay ? 'navy' : 'olive';
  const top = lerp(-1000, -720, P.lean);
  c.fillStyle = vgrad(c, top, top + 520, [[0, tone(k + 'Hi', amb)], [0.28, tone(k, amb)], [1, tone(k, amb)]]);
  parts.forEach(p => c.fill(p));
  const soft = [14, 30, 50, 76], V = tone(k + 'Lo', amb), u = 1 - P.lean;
  if (pil && P.lean > 0.5) volume(c, pil, V, soft, 0.1 * P.lean);
  if (u > 0.2) arms.forEach(p => volume(c, p, V, soft, 0.105 * u));
  volume(c, B, V, soft, 0.105 * (1 - 0.6 * P.lean));
  return B;
}
const ink2 = (c, o, a, w, ...ls) => { c.strokeStyle = rgba(INK, a); c.lineWidth = o.lw * w; c.stroke(all(ls.map(line))); };
const RIBS = Array.from({ length: 17 }, (_, i) => i - 8);

function jacketDetail(c, P, o, B) {
  const x = P.x, u = 1 - P.lean, g = c.globalAlpha;
  c.save(); c.clip(B);
  if (u > 0.4) {
    c.globalAlpha = g * clamp((u - 0.4) / 0.5);
    // painted folds, back seam, ribbed hem
    c.strokeStyle = tone('navyLo', o.amb, 0.4); c.lineWidth = 13;
    c.stroke(line([[x - 118, -860], [x - 74, -800], [x - 66, -720]])); c.stroke(line([[x + 118, -860], [x + 76, -796], [x + 70, -700]]));
    c.stroke(line([[x - 100, -640], [x - 30, -612], [x + 40, -622]]));
    c.strokeStyle = tone('navyHi', o.amb, 0.34); c.lineWidth = 16;
    c.stroke(line([[x + 30, -950], [x + 60, -860], [x + 46, -740]])); c.stroke(line([[x - 90, -920], [x - 40, -900], [x + 8, -906]]));
    ink2(c, o, 0.5, 0.75, [[x - 128, -880], [x - 60, -872], [x, -876], [x + 60, -872], [x + 128, -880]], [[x - 104, -850], [x - 84, -800], [x - 82, -750]], [[x + 104, -850], [x + 86, -806], [x + 84, -760]], [[x + 20, -660], [x + 64, -640], [x + 100, -648]]);
    c.fillStyle = tone('navyLo', o.amb, 0.55); c.fill(blob([[x - 150, -584], [x, -572], [x + 150, -584], [x + 150, -536], [x, -524], [x - 150, -536]]));
    ink2(c, o, 0.6, 0.8, [[x - 150, -584], [x, -572], [x + 150, -584]]);
    ink2(c, o, 0.28, 0.6, ...RIBS.map(i => [[x + i * 17, -576 - Math.abs(i)], [x + i * 16.8, -542]]));
  }
  if (P.lean > 0.4) {
    c.globalAlpha = g * clamp((P.lean - 0.4) / 0.5);
    c.strokeStyle = tone('navyLo', o.amb, 0.4); c.lineWidth = 12;
    c.stroke(line(T([1060, 300], [1092, 340], [1112, 390]))); c.stroke(line(T([1010, 330], [1060, 352], [1100, 400]))); c.stroke(line(T([980, 366], [1040, 380], [1090, 408])));
    c.strokeStyle = tone('navyHi', o.amb, 0.4); c.lineWidth = 18;
    c.stroke(line(T([930, 228], [1000, 240], [1060, 280]))); c.stroke(line(T([1030, 270], [1075, 310], [1100, 350])));
    ink2(c, o, 0.5, 0.75, T([870, 236], [920, 224], [960, 226]), T([806, 290], [800, 330], [812, 372]), T([1076, 330], [1096, 356], [1110, 392]), T([826, 430], [842, 480], [852, 540]));
  }
  c.restore();
  if (u > 0.3) { // stand-up collar
    const a = clamp((u - 0.3) / 0.5), y = lerp(-640, -1004, smooth(u));
    c.globalAlpha = g * a;
    const cx = lerp(130, x, smooth(u));
    const col = blob([[cx - 58, y + 14], [cx - 52, y - 20], [cx, y - 11], [cx + 52, y - 20], [cx + 58, y + 14], [cx, y + 24]]);
    inked(c, col, tone('navy', o.amb), o.lw); volume(c, col, tone('navyLo', o.amb), [12], 0.3);
    c.globalAlpha = g;
  }
}
function sweaterDetail(c, P, o, B) {
  const x = P.x, u = 1 - P.lean, g = c.globalAlpha;
  c.save(); c.clip(B);
  if (u > 0.4) {
    c.globalAlpha = g * clamp((u - 0.4) / 0.5);
    c.strokeStyle = tone('oliveLo', o.amb, 0.34); c.lineWidth = 12;
    c.stroke(line([[x - 96, -640], [x - 50, -600], [x - 40, -540]])); c.stroke(line([[x + 98, -650], [x + 60, -600], [x + 52, -540]]));
    c.fillStyle = tone('oliveLo', o.amb, 0.4); c.fill(blob([[x - 150, -536], [x, -524], [x + 150, -536], [x + 150, -486], [x, -474], [x - 150, -486]]));
    ink2(c, o, 0.55, 0.8, [[x - 150, -536], [x, -524], [x + 150, -536]]);
    ink2(c, o, 0.28, 0.6, ...RIBS.map(i => [[x + i * 16, -528 - Math.abs(i)], [x + i * 16, -496]]));
  }
  if (P.lean > 0.4) {
    c.globalAlpha = g * clamp((P.lean - 0.4) / 0.5);
    ink2(c, o, 0.45, 0.75, T([626, 420], [620, 450], [600, 470]), T([612, 405], [590, 420], [560, 424]), T([340, 350], [330, 380], [328, 410]));
    c.strokeStyle = tone('oliveLo', o.amb, 0.3); c.lineWidth = 16; c.stroke(line(T([560, 410], [600, 440], [612, 520])));
  }
  c.restore();
}

function shreeHair(c, P, o, H) {
  const { amb, lw, t } = o, hd = P.hd, up = morph(HAIR.back, HAIR.side, smooth(P.turn));
  const piv = [0, -900];
  const cs = Math.cos(hd[2]), sn = Math.sin(hd[2]), tl = P.tilt;
  const upW = up.map(([x, y]) => {
    const k = smooth(clamp((-y - 780) / 240));             // the crown follows her head, the ends lag behind
    const f = smooth(clamp((-y - 560) / 300));             // and the tips sway
    const rx = piv[0] + (x - piv[0]) * cs - (y - piv[1]) * sn, ry = piv[1] + (x - piv[0]) * sn + (y - piv[1]) * cs;
    let X = lerp(x, rx + hd[0], k), Y = lerp(y, ry + hd[1], k);
    X += (1 - f) * (o.sway * 14 + Math.sin(t * 1.3 + y * 0.012) * 4 * o.wind);
    Y += tl * (26 * k + 22 * (1 - k)) + tl * k * clamp((-y - 1010) / 100) * 10;
    return [X + P.x, Y];
  });
  const L = HAIR.lean.map(([x, y]) => [x, y - o.breath * 1.6]);
  let pts = morph(upW, L, P.lean);
  // wavy edge
  const n = pts.length;
  const free = i => { const u = i / n; return u > 0.5 ? 1 : u < 0.17 ? 0.8 : 0.12; };
  const amp = 5.4;
  pts = pts.map((p, i) => {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const w = Math.sin(i * 1.9 + 0.6) * amp * free(i);
    return [p[0] - dy / l * w, p[1] + dx / l * w];
  });
  const N = [10, 5, 11, 8, 7], i1 = 10, i2 = 15, i3 = 26, i4 = 34; // segment starts: crown, front, right-low, tip
  const G = blob(pts);
  // curling locks along the lower edge
  const locks = [];
  const bottom = pts.slice(i3 - 1).concat([pts[0]]);
  const r = rng(5), m = bottom.length;
  for (let i = 1; i < m - 1; i++) {
    const p = bottom[i], a = bottom[i - 1], b = bottom[i + 1];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const cx = pts[i1][0], cy = pts[i1][1];
    if ((p[0] - cx) * nx + (p[1] - cy) * ny < 0) { nx = -nx; ny = -ny; }
    const fx = nx * 0.3 + lerp(0, -0.4, P.lean), fy = ny * 0.3 + 0.9, fl = Math.hypot(fx, fy), dx = fx / fl, dy = fy / fl;
    const len = 22 + r() * 30, w = 15 + r() * 6, s = (r() > 0.5 ? 1 : -1) * (3 + r() * 7), live = Math.sin(t * 1.4 + i * 1.7) * 3 * o.wind;
    const at = (f, side) => [p[0] + dx * len * f - dy * (side + Math.sin(f * 4.2) * s + live * f), p[1] + dy * len * f + dx * (side + Math.sin(f * 4.2) * s + live * f)];
    locks.push(blob([at(-0.8, w), at(0, w * 0.95), at(0.45, w * 0.62), at(0.85, w * 0.28), at(1.12, 0), at(0.85, -w * 0.2), at(0.45, -w * 0.55), at(0, -w * 0.95), at(-0.8, -w)]));
  }
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK; c.lineWidth = lw * 2; const lock = all(locks); c.stroke(all([lock, G]));
  c.fillStyle = tone('hair', amb); c.fill(lock); c.fill(G);
  c.save(); c.clip(G);
  volume(c, G, tone('hairLo', amb), [18, 42, 74], 0.15);
  // strands: from the crown line to the hem, wave by wave
  const topL = resample(pts.slice(5, i2 + 1 + 3), 26), botL = resample(pts.slice(i3).concat([pts[0]]), 26).reverse();
  const left = resample(pts.slice(0, 8).reverse(), 5), right = resample(pts.slice(i2 + 2, i3 + 1), 5);
  const q = rng(11), strands = [[], []];
  for (let i = 0; i < 34; i++) {
    const u = (i + 0.5) / 34, j = Math.min(25, (u * 25) | 0), a = topL[j], b = botL[j];
    const ph = q() * 6, hi = q() > 0.66, st = 0.06 + q() * 0.16, en = 0.8 + q() * 0.2, M = [];
    for (let k = 0; k <= 10; k++) {
      const v = lerp(st, en, k / 10);
      const mx = lerp(L2(left[0], left[4], v)[0], L2(right[0], right[4], v)[0], u), my = lerp(L2(left[0], left[4], v)[1], L2(right[0], right[4], v)[1], u);
      const sx = lerp(a[0], b[0], v), sy = lerp(a[1], b[1], v), bl = Math.sin(v * Math.PI) * 0.45;
      const w = Math.sin(v * 15 + ph) * lerp(1, 7.5, v);
      M.push([lerp(sx, mx, bl) + w, lerp(sy, my, bl) + w * 0.4 * P.lean]);
    }
    strands[hi ? 1 : 0].push(line(M));
  }
  c.strokeStyle = tone('hairLo', amb, 0.5); c.lineWidth = 2.2; c.stroke(all(strands[0])); c.strokeStyle = tone('hairHi', amb, 0.42); c.lineWidth = 6.5; c.stroke(all(strands[1]));
  // sheen across the crown
  c.strokeStyle = tone('hairHi', amb, 0.22); c.lineWidth = 15;
  const s0 = pts[i1 - 2], s1 = pts[i1], s2 = pts[i2 - 2], ctr = [H.x, H.y];
  c.stroke(line([L2(s0, ctr, 0.34), L2(s1, ctr, 0.4), L2(s2, ctr, 0.34)]));
  c.restore();
}

// ---- the two of them ---------------------------------------------------
// o: { t seconds, lw line width, amb 0 = library light … 1 = outdoors, breath, sway, wind, blink, phase }
export function drawCouple(c, pose0, opt) {
  const o = { t: 0, lw: 3, amb: 0, breath: 0, sway: 0, wind: 0.5, blink: 0, phase: 0, ...opt };
  let p = pose0;
  const w = p.walk;
  if (w > 0.001) { // walking: bob, sway and arm swing
    p = JSON.parse(JSON.stringify(p));
    const a = o.phase;
    for (const k of ['J', 'S']) {
      const P = p[k], b = a + (k === 'J' ? 0 : 0.25);
      const bob = -Math.abs(Math.sin(b)) * 13 * w, sw = Math.sin(b) * 7 * w;
      P.bob = bob; P.sw = sw;
    }
    const arm = Math.cos(a) * w;
    p.claspAt[0] += Math.sin(a) * 5 * w; p.claspAt[1] += -8 * Math.abs(Math.sin(a)) * w - 12 * arm; p.claspAt[2] += arm * 0.06;
    p.J.aL[2][1] += -8 * Math.abs(Math.sin(a)) * w - 12 * arm; p.S.aR[2][1] += -8 * Math.abs(Math.sin(a)) * w - 12 * arm;
    p.J.aR[2][1] += -26 * arm; p.J.aR[1][0] += 8 * arm; p.S.aL[2][1] += 24 * arm; p.S.aL[1][0] += 7 * arm;
    o.sway = Math.sin(a - 0.7) * w;
  }
  const J = p.J, S = p.S, jb = [J.sw || 0, J.bob || 0], sb = [S.sw || 0, S.bob || 0];
  const mv = (A, b, k = [1, 1, 0]) => A.map((q, i) => [q[0] + b[0] * k[i], q[1] + b[1] * k[i]]);
  const around = 1 - p.clasp;
  const hJ = headAt('J', J), hS = headAt('S', S);
  const armsJ = { L: mv(J.aL, jb), R: mv(J.aR, jb) }, armsS = { L: mv(S.aL, sb), R: mv(S.aR, sb) };
  const JL = blob(limb(...armsJ.L, 96, 84, 68)), JR = blob(limb(...armsJ.R, 96, 84, 68));
  const SL = blob(limb(...armsS.L, 90, 78, 62)), SR = blob(limb(...armsS.R, 90, 78, 62));
  const skJ = tone('skinJ', o.amb), skS = tone('skinS', o.amb);
  const g0 = c.globalAlpha;
  const jf = Math.min(1, J.lean * 1.15), sf = Math.min(1, S.lean * 1.15);
  const pilJ = J.lean > 0.03 ? blob(morph(PIL.jB, PIL.jA, jf)) : null, pilS = S.lean > 0.03 ? blob(morph(PIL.sB, PIL.sA, sf)) : null;

  // --- Jay
  legs(c, 'J', p, o, o.phase);
  c.save(); c.translate(jb[0], jb[1]);
  neck(c, 'J', J, o, hJ);
  if (J.tilt < 0.02) { face(c, 'J', J, o, hJ); jayHair(c, J, o, hJ); }
  c.restore();
  hand(c, armsJ.R[2], armsJ.R[1], 1, o, skJ);
  if (p.clasp < 0.98 && around < 0.5) hand(c, armsJ.L[2], armsJ.L[1], 1, o, skJ);
  c.save();
  const shiftJ = { ...J };
  c.translate(0, 0);
  const jArms = around > 0.5 ? [JR] : [JR, JL];
  const BJ = cloth(c, 'J', { ...shiftJ, x: J.x + jb[0] * (1 - J.lean) }, { ...o, breath: o.breath - jb[1] / 2.2 }, jArms, pilJ);
  jacketDetail(c, J, o, BJ);
  cuff(c, armsJ.R[1], armsJ.R[2], 70, o); if (around <= 0.5) cuff(c, armsJ.L[1], armsJ.L[2], 70, o);
  armLine(c, armsJ.R, 1, o, J); if (around <= 0.5) armLine(c, armsJ.L, -1, o, J);
  c.restore();
  if (J.tilt >= 0.02) { c.save(); c.translate(jb[0], jb[1]); face(c, 'J', J, o, hJ); jayHair(c, J, o, hJ); c.restore(); }

  // --- Shree
  legs(c, 'S', p, o, o.phase);
  c.save(); c.translate(sb[0], sb[1]);
  neck(c, 'S', S, o, hS);
  face(c, 'S', S, o, hS);
  c.restore();
  hand(c, armsS.L[2], armsS.L[1], 0.88, o, skS);
  if (p.clasp < 0.98 && around < 0.5) hand(c, armsS.R[2], armsS.R[1], 0.88, o, skS);
  const sArms = [SL, SR];
  if (around > 0.5) { // her hand on his waist
    const e = armsS.R[1], w2 = armsS.R[2];
    c.globalAlpha = g0 * clamp(around * 2 - 1);
    restHand(c, w2[0] + 12, w2[1] + 4, Math.atan2(w2[1] - e[1], w2[0] - e[0]), -1, o, skS, 0.92);
    c.globalAlpha = g0;
  }
  const BS = cloth(c, 'S', { ...S, x: S.x + sb[0] * (1 - S.lean) }, { ...o, breath: o.breath * 0.9 - sb[1] / 2.2 }, sArms, pilS);
  sweaterDetail(c, S, o, BS);
  cuff(c, armsS.L[1], armsS.L[2], 62, o); cuff(c, armsS.R[1], armsS.R[2], 62, o);
  armLine(c, armsS.L, -1, o, S); if (around < 0.5) armLine(c, armsS.R, 1, o, S);
  c.save(); c.translate(sb[0], sb[1]);
  shreeHair(c, S, o, hS);
  c.restore();
  if (p.clasp > 0.02) clasp(c, p, o);

  if (around > 0.5) { // his arm round her shoulders, over her hair
    const e = armsJ.L[1], w2 = armsJ.L[2];
    c.globalAlpha = g0 * clamp(around * 2 - 1);
    restHand(c, w2[0] - 10, w2[1] + 2, Math.atan2(w2[1] - e[1], w2[0] - e[0]) + Math.PI, 1, o, skJ, 1.02);
    const Lp = limb(...armsJ.L, 108, 90, 70);
    const A = blob(Lp);
    c.save(); // open at the shoulder so it flows into the jacket
    const k = new Path2D(); k.rect(-2000, -2000, 2000 + J.x - 108, 4000);
    c.save(); c.clip(k); c.strokeStyle = INK; c.lineWidth = o.lw * 2; c.stroke(A); c.restore();
    c.fillStyle = tone('navy', o.amb); c.fill(A);
    c.save(); c.clip(k); volume(c, A, tone('navyLo', o.amb), [14, 34], 0.14); c.restore();
    ink2(c, o, 0.5, 0.75, [[e[0] + 30, e[1] - 20], [e[0] + 12, e[1] + 4], [e[0] + 16, e[1] + 26]], [[e[0] + 58, e[1] - 30], [e[0] + 44, e[1] - 6], [e[0] + 46, e[1] + 10]]);
    cuff(c, e, w2, 70, o);
    c.restore();
    c.globalAlpha = g0;
  }
}
// the inner edge of a hanging sleeve, so the arm reads against the body
function armLine(c, A, side, o, P) {
  const a = (1 - P.lean);
  if (a < 0.2) return;
  const [s, e, w] = A, g = c.globalAlpha, k = P === undefined ? 1 : clamp((a - 0.2) / 0.5);
  c.globalAlpha = g * k;
  ink2(c, o, 0.75, 0.9, [[s[0] - side * 22, s[1] + 92], [lerp(s[0], e[0], 0.72) - side * 44, lerp(s[1], e[1], 0.72)], [e[0] - side * 43, e[1] + 10]]);
  ink2(c, o, 0.4, 0.7, [[e[0] - side * 30, e[1] - 12], [e[0] - side * 4, e[1] - 4], [e[0] + side * 22, e[1] - 14]], [[e[0] - side * 26, e[1] + 16], [e[0] - side * 2, e[1] + 20]]);
  c.globalAlpha = g;
}

// ---- the children ------------------------------------------------------
const KID = {
  girl: { h: 800, R: 78, w: 92, top: '#c65f49', topLo: '#7c2f2a', leg: 'bare', shoe: '#f0e2cb', skin: '#c48552', stride: 1 },
  boy: { h: 715, R: 80, w: 94, top: '#d99d3c', topLo: '#8a5518', leg: '#4c5c78', shoe: '#b9533f', skin: '#b87a4a', stride: 1.08 },
  tot: { h: 560, R: 80, w: 88, top: '#55958d', topLo: '#24524f', leg: '#55958d', shoe: '#e9c9a0', skin: '#c88c5a', stride: 1.25 },
};
// k: { run 0-1, phase, tilt, look, aL:[E,W], aR:[E,W], lean }
export function drawKid(c, kind, k, opt) {
  const o = { lw: 3, amb: 1, breath: 0, ...opt }, K = KID[kind], { h, R } = K, lw = o.lw, w = K.w, skin = K.skin, sLo = C.skinLo[1];
  const hip = h * 0.43, sh = h - R * 2.0, run = k.run || 0, a = (k.phase || 0) * K.stride, bob = -Math.abs(Math.sin(a)) * 26 * run - o.breath * 2;
  const gx = kind === 'tot' ? 34 : 40;
  for (const g of [-1, 1].map(s => ({ s, f: Math.cos(a + (s > 0 ? Math.PI : 0)) * run, l: Math.max(0, -Math.sin(a + (s > 0 ? Math.PI : 0))) * run })).sort((p, q) => q.f - p.f)) {
    const ax = g.s * gx, ay = -30 - g.f * 16 - g.l * 92, kx = g.s * (gx + 4), ky = -hip * 0.52 - g.l * 26;
    const shoe = blob([[ax - 24, ay + 12], [ax - 20, ay - 12], [ax + 20, ay - 12], [ax + 24, ay + 12], [ax + 22 + g.s * 4, ay + 29], [ax, ay + 33], [ax - 22 + g.s * 4, ay + 29]]);
    inked(c, shoe, K.shoe, lw);
    if (g.l > 0.35) { c.fillStyle = rgba('#8c6a4a', 0.5 * g.l); c.fill(oval(ax, ay + 12, 17, 13)); }
    const leg = blob(limb([g.s * gx * 0.95, -hip], [kx, ky], [ax, ay], kind === 'tot' ? 74 : 62, 52, 40, false));
    inked(c, leg, K.leg === 'bare' || kind === 'boy' ? skin : K.leg, lw); volume(c, leg, sLo, [10, 24, 40], 0.08);
    if (kind === 'boy') { const s = blob(limb([g.s * gx * 0.95, -hip], [g.s * (gx + 2), -hip * 0.72 - g.l * 10], [kx, ky - 4], 84, 82, 78, false)); inked(c, s, K.leg, lw); volume(c, s, '#1f2740', [10, 24, 40], 0.1); }
  }
  c.save(); c.translate(0, bob); c.translate(0, -hip); c.rotate(k.lean || 0); c.translate(0, hip);
  const sx = w - 16, S = { L: [-sx, -sh + 22], R: [sx, -sh + 22] };
  const pump = Math.cos(a) * run;
  const arm = (side, E, W, under) => {
    const s = S[side], f = side === 'L' ? 1 : -1, e = [E[0], E[1] - pump * f * 34], q = [W[0], W[1] - pump * f * 74];
    const A = blob(limb(s, e, q, 52, 44, 34)); inked(c, A, skin, lw); volume(c, A, sLo, [8, 20, 34], 0.09);
    const an = Math.atan2(q[1] - e[1], q[0] - e[0]);
    const H = oval(q[0] + Math.cos(an) * 13, q[1] + Math.sin(an) * 13, 21, 16, an); inked(c, H, skin, lw);
    c.fillStyle = skin; c.fill(oval(q[0], q[1], 14, 14));
    c.strokeStyle = rgba('#5e2f16', 0.55); c.lineWidth = lw * 0.7;
    for (const d of [-5, 3]) c.stroke(line([[q[0] + Math.cos(an) * 16 - Math.sin(an) * d, q[1] + Math.sin(an) * 16 + Math.cos(an) * d], [q[0] + Math.cos(an) * 32 - Math.sin(an) * d, q[1] + Math.sin(an) * 32 + Math.cos(an) * d]]));
    const M = [lerp(s[0], e[0], 0.62), lerp(s[1], e[1], 0.62)];
    const sl = blob(limb(s, [(s[0] + M[0]) / 2, (s[1] + M[1]) / 2], M, 66, 66, 66)); inked(c, sl, K.top, lw); volume(c, sl, K.topLo, [10, 24], 0.12);
  };
  const N = blob(limb([0, -sh - 30], [0, -sh - 8], [0, -sh + 16], 46, 46, 58, false)); inked(c, N, skin, lw);
  let B;
  if (kind === 'girl') B = blob([[-34, -sh], [0, -sh + 5], [34, -sh], [w - 8, -sh + 20], [w - 16, -hip - 150], [w - 22, -hip - 110], [w + 12, -hip - 20], [w + 34, -hip + 74], [0, -hip + 90], [-w - 34, -hip + 74], [-w - 12, -hip - 20], [-w + 22, -hip - 110], [-w + 16, -hip - 150], [-w + 8, -sh + 20]]);
  else B = blob([[-34, -sh], [0, -sh + 5], [34, -sh], [w - 8, -sh + 20], [w - 10, -hip - 90], [w - 8, -hip + (kind === 'tot' ? 10 : 24)], [0, -hip + (kind === 'tot' ? 34 : 32)], [-w + 8, -hip + (kind === 'tot' ? 10 : 24)], [-w + 10, -hip - 90], [-w + 8, -sh + 20]]);
  inked(c, B, K.top, lw);
  c.save(); c.clip(B);
  if (kind === 'boy') { c.strokeStyle = rgba('#fbf0da', 0.75); c.lineWidth = 13; for (let y = -sh + 44; y < -hip + 20; y += 44) c.stroke(line([[-w, y], [0, y + 7], [w, y]])); }
  if (kind === 'girl') {
    c.strokeStyle = rgba('#f4c9a6', 0.8); c.lineWidth = 12; c.stroke(line([[-w - 40, -hip + 56], [0, -hip + 72], [w + 40, -hip + 56]]));
    c.fillStyle = rgba('#fbe6cf', 0.75); const r = rng(3), dots = []; for (let i = 0; i < 26; i++) dots.push(oval(lerp(-w - 20, w + 20, r()), lerp(-sh + 30, -hip + 46, r()), 4.6, 4.6)); c.fill(all(dots));
    ink2(c, o, 0.4, 0.7, [[-30, -hip - 96], [-44, -hip - 20], [-52, -hip + 60]], [[28, -hip - 96], [38, -hip - 20], [44, -hip + 60]]);
    c.fillStyle = '#f0dcc0'; c.fill(blob([[-w, -hip - 122], [0, -hip - 114], [w, -hip - 122], [w, -hip - 98], [0, -hip - 90], [-w, -hip - 98]]));
  }
  if (kind === 'tot') { c.strokeStyle = '#f2d9b4'; c.lineWidth = 15; c.stroke(line([[-44, -sh - 4], [0, -sh + 110], [40, -hip]])); c.stroke(line([[44, -sh - 4], [0, -sh + 110], [-40, -hip]])); }
  c.restore();
  volume(c, B, K.topLo, [10, 22, 36, 54, 76], 0.07);
  arm('L', ...k.aL); arm('R', ...k.aR);
  // head
  c.save(); c.translate(0, -h + R); c.translate(0, R * 1.1); c.rotate(k.tilt || 0); c.translate(0, -R * 1.1 + (k.look || 0) * 16);
  ear(c, -R * 0.97, 12 + (k.look || 0) * 10, 12, 20, -0.12, o, skin); ear(c, R * 0.97, 12 + (k.look || 0) * 10, 12, 20, 0.12, o, skin);
  const hair = '#3a271d', swing = Math.sin(a - 0.8) * 16 * run + Math.sin(o.t * 1.2) * 2;
  if (kind === 'girl') for (const s of [-1, 1]) { // two braids
    for (let i = 5; i >= 0; i--) { const q = oval(s * (R * 0.72 + i * 2) + swing * (i / 5), R * 0.62 + i * 27, 19 - i * 1.6, 18, s * 0.35); inked(c, q, hair, lw); }
    const bx = s * (R * 0.72 + 11) + swing, by = R * 0.62 + 146;
    inked(c, blob([[bx, by], [bx - 22, by - 10], [bx - 20, by + 12]]), '#e6b04a', lw * 0.9); inked(c, blob([[bx, by], [bx + 22, by - 10], [bx + 20, by + 12]]), '#e6b04a', lw * 0.9);
    inked(c, oval(bx, by + 24, 8, 15), hair, lw * 0.9);
  }
  if (kind === 'tot') for (const s of [-1, 1]) {
    const T2 = blob([[s * R * 0.5, -R * 0.75], [s * R * 0.78, -R * 1.32 + swing * 0.2], [s * R * 1.22, -R * 1.2], [s * R * 1.16, -R * 0.8], [s * R * 0.8, -R * 0.52]]);
    inked(c, T2, hair, lw); inked(c, oval(s * R * 0.68, -R * 0.74, 10, 8), '#e0745a', lw * 0.8);
  }
  const G = kind === 'boy'
    ? blob([[-R * 0.98, 4], [-R * 0.96, -R * 0.5], [-R * 0.5, -R * 1.0], [-R * 0.1, -R * 1.1], [R * 0.16, -R * 1.02], [R * 0.6, -R * 0.94], [R * 0.97, -R * 0.45], [R * 0.97, 6], [R * 0.74, R * 0.5], [R * 0.36, R * 0.8], [0, R * 0.74], [-R * 0.36, R * 0.8], [-R * 0.74, R * 0.5]])
    : blob([[-R, 2], [-R * 0.94, -R * 0.52], [-R * 0.5, -R * 0.96], [0, -R * 1.06], [R * 0.5, -R * 0.96], [R * 0.94, -R * 0.52], [R, 2], [R * 0.84, R * 0.52], [R * 0.5, R * 0.78], [0, R * 0.72], [-R * 0.5, R * 0.78], [-R * 0.84, R * 0.52]]);
  inked(c, G, hair, lw);
  c.save(); c.clip(G); volume(c, G, '#1a100b', [12, 28, 46], 0.1);
  const q = rng(kind.length * 7 + R);
  const hairs = [[], []];
  if (kind === 'girl') { ink2(c, o, 0.7, 0.9, [[0, -R * 1.1], [-3, 0], [0, R]]); for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, v = q(); hairs[i % 5 ? 0 : 1].push(line([[s * 4, lerp(-R, R * 0.5, v)], [s * R * 0.4, lerp(-R, R * 0.6, v) + 12], [s * R * 0.8, R * 0.6]])); } }
  else for (let i = 0; i < 26; i++) { const b = q() * TAU, d = 8 + q() * 40; hairs[i % 4 ? 0 : 1].push(line([[Math.cos(b) * d + 6, -R * 0.4 + Math.sin(b) * d], [Math.cos(b + 0.2) * (d + 18) + 6, -R * 0.4 + Math.sin(b + 0.2) * (d + 18)], [Math.cos(b + 0.4) * (d + 34) + 6, -R * 0.4 + Math.sin(b + 0.4) * (d + 36)]])); }
  c.strokeStyle = rgba('#1a100b', 0.5); c.lineWidth = 2.2; c.stroke(all(hairs[0])); c.strokeStyle = rgba('#73523a', 0.5); c.lineWidth = 5; c.stroke(all(hairs[1]));
  c.restore(); c.restore(); c.restore();
}
export const KIDPOSE = {
  run: { girl: { run: 1, tilt: 0, lean: 0, look: 0, aL: [[-128, -510], [-122, -410]], aR: [[128, -510], [122, -410]] },
    boy: { run: 1, tilt: 0, lean: 0, look: 0, aL: [[-130, -450], [-124, -350]], aR: [[130, -450], [124, -350]] },
    tot: { run: 1, tilt: 0, lean: 0, look: 0, aL: [[-136, -400], [-168, -500]], aR: [[136, -400], [168, -500]] } },
  // girl hugs Shree from the left, boy hugs Jay from the right, the little one holds on to both
  hug: { girl: { run: 0, tilt: 0.17, lean: 0.06, look: 0, aL: [[-112, -520], [-76, -446]], aR: [[118, -570], [204, -540]] },
    boy: { run: 0, tilt: -0.17, lean: -0.06, look: 0, aL: [[-120, -520], [-214, -520]], aR: [[112, -450], [84, -380]] },
    tot: { run: 0, tilt: -0.05, lean: 0, look: 0, aL: [[-116, -330], [-124, -420]], aR: [[116, -330], [126, -424]] } },
};

// ---- pets --------------------------------------------------------------
export function drawDog(c, k, opt) { // k: { sit 0-1, phase, run, wag, look }
  const o = { lw: 3, ...opt }, { sit, run } = k, lw = o.lw, fur = '#c48a4a', lo = '#7a4a1e', cream = '#e8c893', a = k.phase;
  const bob = -Math.abs(Math.sin(a)) * 18 * run;
  c.save(); c.translate(0, bob);
  const tail = (by, up) => {
    const w = k.wag, L = line([[0, by], [w * 46, by - up * 40], [w * 92, by - up * 96], [w * 112, by - up * 150]]);
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 34 + lw * 2; c.stroke(L); c.strokeStyle = fur; c.lineWidth = 34; c.stroke(L);
    c.strokeStyle = rgba(cream, 0.6); c.lineWidth = 12; c.stroke(L);
  };
  const by = lerp(-210, -130, sit);
  // head first: it is the far end of him
  const hy = lerp(-330, -372, sit) + (k.look || 0) * 12, tilt = (k.tilt || 0);
  c.save(); c.translate(0, hy); c.rotate(tilt);
  for (const s of [-1, 1]) { const E = blob([[s * 40, -42], [s * 74, -38], [s * 92, 4], [s * 80, 44 + run * Math.sin(a * 2) * 10], [s * 58, 34], [s * 48, 0]]); inked(c, E, '#8a5526', lw); volume(c, E, lo, [10, 24], 0.14); }
  const H = blob([[-58, 8], [-52, -38], [0, -60], [52, -38], [58, 8], [40, 48], [0, 60], [-40, 48]]); inked(c, H, fur, lw); volume(c, H, lo, [10, 26, 44], 0.09);
  c.restore();
  const top = lerp(-318, -318, sit);
  const B = blob([[-44, top], [0, top - 12], [44, top], [lerp(70, 72, sit), lerp(-260, -220, sit)], [lerp(76, 112, sit), lerp(-180, -100, sit)], [lerp(62, 108, sit), lerp(-120, -24, sit)], [0, lerp(-108, -2, sit)], [-lerp(62, 108, sit), lerp(-120, -24, sit)], [-lerp(76, 112, sit), lerp(-180, -100, sit)], [-lerp(70, 72, sit), lerp(-260, -220, sit)]]);
  if (sit < 0.95) for (const s of [-1, 1]) { const f = Math.cos(a + (s > 0 ? Math.PI : 0)) * run, l = Math.max(0, -Math.sin(a + (s > 0 ? Math.PI : 0))) * run; const G = blob(limb([s * 42, -170], [s * 50, -90 - l * 20], [s * 42, -16 - f * 10 - l * 46], 66, 42, 34)); inked(c, G, fur, lw); volume(c, G, lo, [10, 22], 0.12); }
  inked(c, B, fur, lw); volume(c, B, lo, [12, 28, 48, 72], 0.085);
  c.strokeStyle = rgba(INK, 0.5 * sit); c.lineWidth = lw * 0.8;
  for (const s of [-1, 1]) c.stroke(line([[s * 60, -150], [s * 34, -100], [s * 42, -34]]));
  c.strokeStyle = '#b23a34'; c.lineWidth = 15; c.stroke(line([[-46, top + 8], [0, top + 18], [46, top + 8]]));
  if (sit > 0.5) for (const s of [-1, 1]) inked(c, oval(s * 74, -10, 34, 15), cream, lw);
  tail(lerp(-196, -34, sit), lerp(1, 0.34, sit));
  c.restore();
}
const CAT = {
  body: [[[-34, -190], [0, -200], [34, -190], [54, -140], [76, -70], [72, -18], [0, -2], [-72, -18], [-76, -70], [-54, -140]], [[-70, -192], [0, -186], [66, -196], [112, -184], [124, -144], [92, -104], [0, -94], [-88, -102], [-120, -138], [-110, -178]]],
  head: [[[-58, 4], [-48, -36], [0, -50], [48, -36], [58, 4], [38, 38], [0, 46], [-38, 38]], [[-48, 6], [-42, -32], [-2, -47], [36, -34], [58, -4], [63, 20], [26, 40], [-30, 36]]],
  ears: [[[[-14, -38], [-46, -82, 1], [-56, -22]], [[-34, -24], [-30, -84, 1], [2, -42]]], [[[14, -38], [46, -82, 1], [56, -22]], [[4, -42], [26, -86, 1], [40, -28]]]],
};
export function drawCat(c, k, opt) { // k: { swish -1..1, look, tilt, walk 0-1, phase, side (where the tail lies when sitting) }
  const o = { lw: 3, ...opt }, lw = o.lw, fur = '#9a938c', lo = '#4e4a4a', w = '#efe6da', q = k.walk || 0, a = k.phase || 0, sd = k.side || 1;
  const s = k.swish, mo = (A, B) => A.map((p, i) => [lerp(p[0], B[i][0], q), lerp(p[1], B[i][1], q), p[2]]);
  c.save(); c.translate(0, -Math.abs(Math.sin(a)) * 5 * q);
  const L = line(mo([[34 * sd, -16], [96 * sd, -8], [142 * sd, -18 - s * 6], [166 * sd, -52 - s * 10], [(158 + s * 22) * sd, -92]], [[-104, -162], [-142, -186], [-166, -236], [-168 + s * 8, -288], [-146 + s * 20, -326]])), tip = mo([[(159 + s * 20) * sd, -84], [(158 + s * 22) * sd, -92]], [[-149 + s * 19, -319], [-146 + s * 20, -326]]);
  c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 25 + lw * 2; c.stroke(L); c.strokeStyle = fur; c.lineWidth = 25; c.stroke(L);
  c.save(); c.setLineDash([9, 22]); c.lineCap = 'butt'; c.strokeStyle = rgba(lo, 0.7); c.lineWidth = 25; c.stroke(L); c.restore(); c.lineCap = 'round';
  c.strokeStyle = w; c.lineWidth = 22; c.stroke(line(tip));
  if (q > 0.04) for (const [x0, ph, far] of [[-84, 0.5, 1], [86, 0.75, 1], [-78, 0, 0], [80, 0.25, 0]]) { // four paws, in a cat's own order
    const x = x0 * lerp(0.35, 1, q);
    const b = a + ph * TAU, f = Math.cos(b), up = Math.max(0, -Math.sin(b)), fx = x + f * 34, fy = lerp(-40, -8, q) - up * 24, back = x < 0 ? -1 : 1;
    const G = blob(limb([x * 0.95, -136], [x + f * 12 + back * (back < 0 ? 12 : 4) + up * 10, -72 - up * 8], [fx, fy], back < 0 ? 58 : 44, 28, 24));
    inked(c, G, far ? '#7d7671' : fur, lw); inked(c, oval(fx + 7, fy + 3, 17, 10), far ? '#b9b0a6' : w, lw);
  }
  const B = blob(mo(CAT.body[0], CAT.body[1])); inked(c, B, fur, lw);
  c.save(); c.clip(B); c.strokeStyle = rgba(lo, 0.55 * (1 - q)); c.lineWidth = 9;
  if (q < 0.98) { for (let y = -170; y < -40; y += 30) { c.stroke(line([[-80, y + 24], [-44, y + 6], [-20, y + 10]])); c.stroke(line([[80, y + 24], [44, y + 6], [20, y + 10]])); } c.lineWidth = 12; c.stroke(line([[0, -200], [0, -50]])); }
  if (q > 0.02) { c.strokeStyle = rgba(lo, 0.55 * q); c.lineWidth = 10; for (const x of [-92, -58, -24, 10, 44]) c.stroke(line([[x, -204], [x + 5, -168], [x - 3, -136]])); c.fillStyle = rgba(w, 0.5 * q); c.fill(oval(10, -94, 92, 14)); }
  c.restore();
  volume(c, B, lo, [10, 24, 42], 0.1);
  c.save(); c.translate(lerp(0, 142, q), lerp(-226, -222, q) + (k.look || 0) * 8 + Math.sin(a * 2) * 3 * q); c.rotate(k.tilt || 0); c.scale(lerp(1, 0.94, q), lerp(1, 0.94, q));
  for (const [A, Z] of CAT.ears) inked(c, blob(mo(A, Z)), fur, lw);
  const H = blob(mo(CAT.head[0], CAT.head[1])); inked(c, H, fur, lw);
  c.save(); c.clip(H); c.strokeStyle = rgba(lo, 0.6); c.lineWidth = 8; for (const x of [-18, 0, 18]) c.stroke(line([[x * 1.3 - 12 * q, -50], [x - 14 * q, -20], [x * 0.9 - 16 * q, lerp(6, -12, q)]]));
  if (q > 0.3) { c.fillStyle = rgba(w, 0.9 * q); c.fill(oval(50, 22, 22, 17)); } c.restore();
  volume(c, H, lo, [10, 24], 0.1);
  if (q > 0.4) { const e = clamp((q - 0.4) / 0.5); c.fillStyle = rgba('#b8c46a', e); c.fill(oval(31, -4, 8, 8.5)); c.fillStyle = rgba('#1a100b', e); c.fill(oval(33, -4, 3.4, 7.5)); c.fillStyle = rgba('#b5625a', e); c.fill(oval(61, 7, 5, 4)); c.strokeStyle = rgba(INK, 0.55 * e); c.lineWidth = lw * 0.55; c.stroke(all([line([[50, 20], [76, 14], [98, 16]]), line([[50, 25], [76, 26], [96, 32]]), line([[60, 12], [55, 22], [46, 24]])])); }
  c.restore(); c.restore();
}
