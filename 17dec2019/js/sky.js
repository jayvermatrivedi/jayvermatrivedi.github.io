// The sky: afternoon → sunset → a real winter night.
// Star positions are J2000 right ascension (hours) / declination (degrees), turned into altitude and azimuth
// for 17 December, 10:30 pm, latitude 40° N, then projected looking south-east.
import { TAU, clamp, lerp, smooth, seg, rng, rgba, ramp, sprite, vgrad, glow, line, blob } from './paint.js';

const LAT = 40, YEAR = 2019, CLOCK = 22.5, LOOK = { az: 140, alt: 46 };

const S = { // name: [RA h, Dec °, magnitude, tint]
  Betelgeuse: [5.9195, 7.407, 0.5, 'o'], Rigel: [5.2423, -8.202, 0.13, 'b'], Bellatrix: [5.4189, 6.35, 1.64, 'b'], Mintaka: [5.5334, -0.299, 2.23, 'b'],
  Alnilam: [5.6036, -1.202, 1.69, 'b'], Alnitak: [5.6793, -1.943, 1.77, 'b'], Saiph: [5.7959, -9.67, 2.06, 'b'], Meissa: [5.5856, 9.934, 3.33, 'b'],
  Hatysa: [5.5905, -5.91, 2.77, 'b'], Nebula: [5.588, -5.39, 4, 'p'], muOri: [6.0397, 9.647, 4.12, 'w'], xiOri: [6.1989, 14.209, 4.48, 'b'], nuOri: [6.1262, 14.768, 4.42, 'b'],
  chi1Ori: [5.9064, 20.276, 4.41, 'y'], chi2Ori: [6.0654, 20.138, 4.63, 'b'], pi1Ori: [4.9149, 10.151, 4.65, 'w'], pi2Ori: [4.8435, 8.9, 4.36, 'w'], pi3Ori: [4.8307, 6.961, 3.19, 'y'],
  pi4Ori: [4.8532, 5.605, 3.69, 'b'], pi5Ori: [4.9042, 2.441, 3.72, 'b'], pi6Ori: [4.9758, 1.714, 4.47, 'o'],
  Aldebaran: [4.5987, 16.509, 0.85, 'o'], Elnath: [5.4382, 28.608, 1.65, 'b'], Tianguan: [5.6274, 21.143, 3.0, 'b'], thetaTau: [4.4777, 15.871, 3.4, 'w'],
  gammaTau: [4.3299, 15.628, 3.65, 'y'], deltaTau: [4.3823, 17.543, 3.76, 'y'], Ain: [4.4769, 19.18, 3.53, 'y'], lambdaTau: [4.0113, 12.49, 3.47, 'b'], xiTau: [3.4527, 9.733, 3.74, 'b'],
  Alcyone: [3.7914, 24.105, 2.87, 'b'], Atlas: [3.8194, 24.053, 3.63, 'b'], Electra: [3.7479, 24.113, 3.7, 'b'], Maia: [3.7638, 24.368, 3.87, 'b'], Merope: [3.7721, 23.948, 4.18, 'b'],
  Taygeta: [3.7535, 24.467, 4.3, 'b'], Pleione: [3.8198, 24.137, 5.05, 'b'],
  Sirius: [6.7525, -16.716, -1.46, 'b'], Mirzam: [6.3783, -17.956, 1.98, 'b'], Adhara: [6.9771, -28.972, 1.5, 'b'], Wezen: [7.1399, -26.393, 1.83, 'y'], Aludra: [7.4016, -29.303, 2.45, 'b'],
  Furud: [6.3386, -30.063, 3.02, 'b'], omi2CMa: [7.0504, -23.833, 3.02, 'b'], Muliphein: [7.0626, -15.633, 4.11, 'b'], iotaCMa: [6.9356, -17.054, 4.36, 'b'], thetaCMa: [6.9032, -12.039, 4.08, 'o'],
  Pollux: [7.7553, 28.026, 1.14, 'o'], Castor: [7.5766, 31.888, 1.58, 'w'], Alhena: [6.6285, 16.399, 1.93, 'w'], Mebsuta: [6.7322, 25.131, 3.06, 'y'], Tejat: [6.3827, 22.514, 2.87, 'o'], Propus: [6.248, 22.507, 3.31, 'o'],
  Wasat: [7.3354, 21.982, 3.53, 'w'], Mekbuda: [7.0685, 20.57, 4.01, 'y'], lambdaGem: [7.3015, 16.54, 3.58, 'w'], kappaGem: [7.7408, 24.398, 3.57, 'y'], tauGem: [7.1857, 30.245, 4.41, 'o'],
  iotaGem: [7.4288, 27.798, 3.79, 'y'], upsGem: [7.5987, 26.896, 4.06, 'o'], thetaGem: [6.8798, 33.961, 3.6, 'w'], nuGem: [6.4827, 20.212, 4.14, 'b'], xiGem: [6.7548, 12.896, 3.35, 'w'],
  Capella: [5.2782, 45.998, 0.08, 'y'], Menkalinan: [5.9921, 44.947, 1.9, 'w'], Mahasim: [5.9954, 37.213, 2.65, 'w'], Hassaleh: [4.9499, 33.166, 2.69, 'o'], Almaaz: [5.0328, 43.823, 3.0, 'w'],
  Haedus: [5.1086, 41.234, 3.18, 'b'], Saclateni: [5.0413, 41.076, 3.75, 'o'], deltaAur: [5.9921, 54.285, 3.72, 'o'],
  Procyon: [7.655, 5.225, 0.34, 'w'], Gomeisa: [7.4525, 8.289, 2.9, 'b'], Arneb: [5.5455, -17.822, 2.58, 'w'], Nihal: [5.4707, -20.759, 2.84, 'y'], epsLep: [5.091, -22.371, 3.19, 'o'], muLep: [5.2155, -16.206, 3.31, 'b'],
  Mirfak: [3.4054, 49.861, 1.79, 'w'], Algol: [3.1361, 40.956, 2.12, 'b'], epsPer: [3.9642, 40.01, 2.89, 'b'], zetaPer: [3.9022, 31.884, 2.85, 'b'], Menkar: [3.038, 4.09, 2.53, 'o'], Cursa: [5.1308, -5.086, 2.79, 'w'], Zaurak: [3.9672, -13.509, 2.95, 'o'],
};
const FIG = [
  { name: 'Orion', at: 'Alnilam', off: [0.12, 0.02], lines: [['Betelgeuse', 'Meissa'], ['Meissa', 'Bellatrix'], ['Bellatrix', 'Mintaka'], ['Mintaka', 'Alnilam'], ['Alnilam', 'Alnitak'], ['Alnitak', 'Betelgeuse'], ['Alnitak', 'Saiph'], ['Saiph', 'Rigel'], ['Rigel', 'Mintaka'],
    ['Betelgeuse', 'muOri'], ['muOri', 'xiOri'], ['xiOri', 'chi2Ori'], ['xiOri', 'nuOri'], ['nuOri', 'chi1Ori'], ['Bellatrix', 'pi3Ori'], ['pi3Ori', 'pi2Ori'], ['pi2Ori', 'pi1Ori'], ['pi3Ori', 'pi4Ori'], ['pi4Ori', 'pi5Ori'], ['pi5Ori', 'pi6Ori']] },
  { name: 'Taurus', at: 'Aldebaran', lines: [['Elnath', 'Ain'], ['Ain', 'deltaTau'], ['deltaTau', 'gammaTau'], ['gammaTau', 'thetaTau'], ['thetaTau', 'Aldebaran'], ['Aldebaran', 'Tianguan'], ['gammaTau', 'lambdaTau'], ['lambdaTau', 'xiTau']] },
  { name: 'Canis Major', at: 'Sirius', lines: [['Mirzam', 'Sirius'], ['Sirius', 'omi2CMa'], ['omi2CMa', 'Wezen'], ['Wezen', 'Aludra'], ['Wezen', 'Adhara'], ['Adhara', 'Furud'], ['Sirius', 'iotaCMa'], ['iotaCMa', 'Muliphein'], ['Muliphein', 'thetaCMa'], ['thetaCMa', 'iotaCMa']] },
  { name: 'Gemini', at: 'Mekbuda', lines: [['Pollux', 'upsGem'], ['upsGem', 'Wasat'], ['Wasat', 'Mekbuda'], ['Mekbuda', 'Alhena'], ['Wasat', 'lambdaGem'], ['lambdaGem', 'xiGem'], ['upsGem', 'kappaGem'], ['upsGem', 'iotaGem'], ['iotaGem', 'tauGem'], ['tauGem', 'Castor'], ['tauGem', 'thetaGem'], ['tauGem', 'Mebsuta'], ['Mebsuta', 'Tejat'], ['Tejat', 'Propus'], ['Mebsuta', 'nuGem']] },
  { name: 'Auriga', at: 'Mahasim', lines: [['Capella', 'Menkalinan'], ['Menkalinan', 'Mahasim'], ['Mahasim', 'Elnath'], ['Elnath', 'Hassaleh'], ['Hassaleh', 'Haedus'], ['Haedus', 'Almaaz'], ['Almaaz', 'Capella'], ['Capella', 'deltaAur'], ['deltaAur', 'Menkalinan']] },
];

const D2R = Math.PI / 180;
function lst() { // local sidereal time in hours, for an observer on a zone meridian
  const d = Date.UTC(YEAR, 11, 17) / 86400000 - Date.UTC(2000, 0, 1, 12) / 86400000; // days from J2000 to 0h UT
  return ((6.697374558 + 0.06570982441908 * d + 1.00273791 * CLOCK) % 24 + 24) % 24;
}
function altaz(ra, dec, T) {
  const H = (T - ra) * 15 * D2R, d = dec * D2R, f = LAT * D2R;
  const alt = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H));
  const az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.sin(f) * Math.cos(H));
  return [alt, az];
}
function project(alt, az) { // stereographic, x to the right = towards the west, y up
  const a0 = LOOK.alt * D2R, dz = az - LOOK.az * D2R;
  const cosc = Math.sin(a0) * Math.sin(alt) + Math.cos(a0) * Math.cos(alt) * Math.cos(dz), k = 2 / (1 + cosc);
  return [k * Math.cos(alt) * Math.sin(dz), k * (Math.cos(a0) * Math.sin(alt) - Math.sin(a0) * Math.cos(alt) * Math.cos(dz)), cosc];
}
const TINT = { b: '#cfe0ff', w: '#f4f4ff', y: '#fff0cc', o: '#ffc489', p: '#f2b7d8' };

let milky, stars, field, dots, clouds, box;
export function initSky() {
  const T = lst();
  stars = {};
  for (const k in S) { const [ra, de, m, t] = S[k], aa = altaz(ra, de, T), p = project(aa[0], aa[1]); stars[k] = { x: p[0], y: p[1], alt: aa[0] / D2R, az: ((aa[1] / D2R) + 360) % 360, m, t }; }
  const used = new Set(FIG.flatMap(f => f.lines.flat()).concat(['Alcyone', 'Atlas', 'Electra']));
  const xs = [...used].map(k => stars[k].x), ys = [...used].map(k => stars[k].y);
  box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const r = rng(1712);
  field = Array.from({ length: 1000 }, () => ({ x: lerp(-2.4, 2.4, r()), y: lerp(-1.3, 2.2, r()), s: Math.pow(r(), 2.6), p: r() * TAU, f: lerp(0.6, 2.2, r()), t: 'bwyo'[(r() * 4) | 0] }));
  dots = {};
  for (const t in TINT) { const s = sprite(64, 64), c = s.getContext('2d'); const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#ffffff'); g.addColorStop(0.1, TINT[t]); g.addColorStop(0.24, rgba(TINT[t], 0.34)); g.addColorStop(0.55, rgba(TINT[t], 0.08)); g.addColorStop(1, rgba(TINT[t], 0)); c.fillStyle = g; c.fillRect(0, 0, 64, 64); dots[t] = s; }
  // the Milky Way: points along galactic latitude 0, turned into RA/Dec and then onto this sky
  const gp = [192.8595 * D2R, 27.1283 * D2R], l0 = 122.932 * D2R, q = rng(5);
  haze = sprite(64, 64); { const c = haze.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(176,186,226,.5)'); g.addColorStop(0.5, 'rgba(150,160,214,.2)'); g.addColorStop(1, 'rgba(140,150,210,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }
  milky = [];
  for (let l = 110; l < 262; l += 2.2) for (let j = 0; j < 2; j++) {
    const b = (q() - 0.5) * 17 * D2R, dl = l0 - (l + q() * 2) * D2R;
    const de = Math.asin(Math.sin(gp[1]) * Math.sin(b) + Math.cos(gp[1]) * Math.cos(b) * Math.cos(dl));
    const ra = gp[0] + Math.atan2(Math.cos(b) * Math.sin(dl), Math.cos(gp[1]) * Math.sin(b) - Math.sin(gp[1]) * Math.cos(b) * Math.cos(dl));
    const aa = altaz(ra / D2R / 15, de / D2R, T), m = project(aa[0], aa[1]);
    if (m[2] > -0.2) milky.push([m[0], m[1], lerp(0.08, 0.26, q()), q()]);
  }
  clouds = [0, 1, 2].map(i => paintCloud(i));
  return { stars, T };
}

function paintCloud(i) {
  const cv = sprite(520, 200), c = cv.getContext('2d'), r = rng(40 + i * 9), lumps = [];
  const n = 9 + i * 2;
  for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, e = Math.sin(u * Math.PI); lumps.push([50 + u * 420, 140 - e * 46 * r() - e * 14, 26 + e * 40 * lerp(0.6, 1, r())]); }
  const g = vgrad(c, 30, 175, [[0, 'rgba(255,250,236,.95)'], [0.55, 'rgba(255,232,200,.85)'], [1, 'rgba(236,178,140,.0)']]);
  c.filter = 'none';
  for (const [x, y, R] of lumps) { const q = c.createRadialGradient(x, y - R * 0.2, R * 0.2, x, y, R); q.addColorStop(0, 'rgba(255,246,228,.9)'); q.addColorStop(0.7, 'rgba(255,228,196,.55)'); q.addColorStop(1, 'rgba(255,214,176,0)'); c.fillStyle = q; c.fillRect(x - R, y - R, R * 2, R * 2); }
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.globalAlpha = 0.35; c.fillRect(0, 0, 520, 200);
  return cv;
}

// sky colour by time of day: 0 = four o'clock, .5 = low sun, .68 = sunset, .84 = dusk, 1 = night
const R0 = [[0, '#9fb8bd'], [0.3, '#8fa9ba'], [0.5, '#6f7fa3'], [0.68, '#474679'], [0.84, '#1f2350'], [1, '#060a1d']];
const R1 = [[0, '#cfd2bd'], [0.3, '#d5c8ac'], [0.5, '#d3a493'], [0.68, '#a65f7f'], [0.84, '#46386f'], [1, '#0b1330']];
const R2 = [[0, '#f3deb0'], [0.3, '#f7d391'], [0.5, '#f9b878'], [0.68, '#ee8560'], [0.84, '#9b5577'], [1, '#141f45']];
const R3 = [[0, '#fbe8bd'], [0.3, '#ffe09a'], [0.5, '#ffd185'], [0.68, '#ffb867'], [0.84, '#e68b6c'], [1, '#2a3765']];
export const horizonColour = tod => ramp(R3, tod);

export function paintPlane() { // airliner climbing to the right, seen from below
  const cv = sprite(420, 210), c = cv.getContext('2d');
  c.translate(30, 128); c.rotate(-0.2); c.lineJoin = c.lineCap = 'round';
  const P = (pts, f, lw = 3) => { const b = blob(pts); c.fillStyle = f; c.fill(b); c.strokeStyle = '#2a211d'; c.lineWidth = lw; c.stroke(b); };
  P([[196, -2, 1], [132, -62, 1], [150, -64, 1], [236, -4, 1]], '#d8c7b2');                                    // far wing
  P([[34, -8, 1], [2, -56, 1], [22, -58, 1], [72, -12, 1]], '#34416c');                                        // fin
  P([[14, 2], [40, -10], [120, -15], [260, -17], [318, -12], [344, 0], [322, 10], [250, 15], [110, 15], [44, 10]], '#f6ecdb'); // body
  c.strokeStyle = '#c65f49'; c.lineWidth = 4; c.stroke(line([[36, 4], [140, 7], [316, 3]]));
  c.fillStyle = '#4a5672'; for (let i = 0; i < 15; i++) c.fillRect(82 + i * 14.5, -8, 6, 6.5);
  c.fill(blob([[318, -8], [332, -5], [330, -1], [316, -2]]));
  P([[40, 4, 1], [4, 22, 1], [20, 24, 1], [72, 8, 1]], '#e6d7c1', 2.6);
  P([[178, 8, 1], [96, 66, 1], [120, 68, 1], [232, 10, 1]], '#eadbc6');                                        // near wing
  P([[158, 32], [172, 26], [188, 30], [186, 40], [170, 42]], '#b9a68e', 2.6);
  return cv;
}

let plane, haze;
// v: { W, H, hy horizon, hyEnd horizon once looking up, tod, sun:[x,y,r,a], cloud drift, plane 0-1, stars 0-1, lines [0-1 ×5], meteor 0-1, t }
export function drawSky(c, v) {
  const { W, H, hy, tod, t } = v;
  const top = Math.min(0, hy - H * 1.02), g = c.createLinearGradient(0, top, 0, Math.max(hy, 1));
  g.addColorStop(0, ramp(R0, tod)); g.addColorStop(0.42, ramp(R1, tod)); g.addColorStop(0.8, ramp(R2, tod)); g.addColorStop(1, ramp(R3, tod));
  c.fillStyle = g; c.fillRect(0, 0, W, Math.min(H, hy + 6)); // the land covers the rest
  if (v.sun[3] > 0.01) {
    const [sx, sy, R, a] = v.sun;
    c.save(); c.beginPath(); c.rect(0, 0, W, hy + 2); c.clip();
    glow(c, sx, sy, R * 9, '#ffdf9a', 0.5 * a); glow(c, sx, sy, R * 3.4, '#fff0c0', 0.65 * a);
    c.globalAlpha = a; c.fillStyle = ramp([[0, '#fff6d8'], [0.5, '#ffe9ae'], [0.68, '#ffc36e']], tod); c.beginPath(); c.arc(sx, sy, R, 0, TAU); c.fill(); c.restore();
  }
  const ca = clamp(1.12 - tod * 1.2) * 0.9;
  if (ca > 0.02) {
    const U = Math.max(W, H * 0.62);
    [[0.1, 0.30, 0.62, 0], [0.72, 0.44, 0.5, 1], [0.42, 0.62, 0.42, 2], [0.95, 0.7, 0.46, 0], [0.02, 0.8, 0.34, 1]].forEach(([x, y, s, i], k) => {
      const w = U * s, X = ((x + v.drift * (0.05 + k * 0.012)) % 1.4 - 0.2) * W - w * 0.3, Y = hy * y - w * 0.19;
      c.globalAlpha = ca * (0.95 - k * 0.1); c.drawImage(clouds[i], X, Y, w, w * 200 / 520);
    });
    c.globalAlpha = 1;
  }
  if (v.plane > 0 && v.plane < 1) {
    plane ||= paintPlane();
    const p = v.plane, w = Math.min(W * 0.5, H * 0.26) * lerp(0.5, 1.15, p), x = lerp(-0.3, 1.25, p) * W, y = hy * lerp(0.86, 0.1, Math.pow(p, 0.82)), x0 = lerp(-0.3, 1.25, Math.max(0, p - 0.42)) * W, y0 = hy * lerp(0.86, 0.1, Math.pow(Math.max(0, p - 0.42), 0.82));
    const q = c.createLinearGradient(x0, y0, x, y); q.addColorStop(0, 'rgba(255,248,232,0)'); q.addColorStop(1, 'rgba(255,248,232,.75)');
    c.strokeStyle = q; c.lineCap = 'round';
    for (const d of [-0.012, 0.02]) { c.lineWidth = w * 0.022; c.beginPath(); for (let i = 0; i <= 14; i++) { const u = Math.max(0, p - 0.42 * (1 - i / 14)), X = lerp(-0.3, 1.25, u) * W, Y = hy * lerp(0.86, 0.1, Math.pow(u, 0.82)) + d * w; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); }
    c.save(); c.translate(x, y); c.rotate(-0.1 + p * 0.06); c.drawImage(plane, -w * 0.32, -w * 0.3, w, w * 0.5); c.restore();
  }
  if (v.stars > 0.003) drawStars(c, v);
}

let way = {};
function drawStars(c, v) {
  const { W, H, t, hy, hyEnd } = v, A = v.stars, tw = v.still ? 0 : 1;
  const bw = box[2] - box[0], bh = box[3] - box[1];
  const k = Math.min(W * 0.86 / bw, v.band[1] * H / bh), ox = W / 2 - (box[0] + bw / 2) * k, oy = H * v.band[0] + box[3] * k + (H * v.band[1] - bh * k) / 2 + (hy - hyEnd);
  const X = s => ox + s.x * k, Y = s => oy - s.y * k, floor = y => clamp((hy - H * 0.015 - y) / (H * 0.1));
  const U = Math.min(Math.min(W, H) / 390, v.band[1] * H / 330), size = clamp(Math.min(W, H) / 390, 0.88, 1.3);
  // the Milky Way is painted once, then slides up with the stars
  const id = `${W},${H}`, dy = hy - hyEnd;
  if (way.id !== id) {
    const s = 0.5, cv = sprite(W * s, hyEnd * s), q = cv.getContext('2d'); q.scale(s, s); way = { id, cv };
    for (const m of milky) {
      const x = ox + m[0] * k, y = oy - dy - m[1] * k, R = m[2] * k * 1.5; if (x < -R || x > W + R || y < -R || y > hyEnd + R) continue;
      q.globalAlpha = 0.07 * (0.5 + 0.5 * m[3]) * clamp((hyEnd - H * 0.015 - y) / (H * 0.1)); q.drawImage(haze, x - R, y - R, 2 * R, 2 * R);
    }
  }
  c.globalAlpha = A; c.drawImage(way.cv, 0, dy, W, hyEnd);
  for (const s of field) {
    const x = X(s), y = Y(s); if (x < 0 || x > W || y < 0 || y > hy) continue;
    c.globalAlpha = A * floor(y) * (0.3 + s.s * 0.5) * (1 - 0.35 * tw * (0.5 + 0.5 * Math.sin(t * s.f + s.p)));
    const R = (0.7 + s.s * 1.1) * Math.min(U, 1.35); c.fillStyle = TINT[s.t]; c.fillRect(x - R / 2, y - R / 2, R, R);
  }
  // lines first, then stars over them
  c.lineCap = 'round';
  FIG.forEach((f, i) => {
    const p = v.lines[i] * f.lines.length; if (p <= 0) return;
    c.beginPath(); let hx, hy2;
    f.lines.forEach(([a, b], j) => {
      const q = smooth(clamp(p - j)); if (q <= 0) return;
      const s = stars[a], e = stars[b], x0 = X(s), y0 = Y(s), x1 = X(e), y1 = Y(e), l = Math.hypot(x1 - x0, y1 - y0) || 1, gap = Math.min(5 * U, l * 0.2), ux = (x1 - x0) / l, uy = (y1 - y0) / l;
      c.moveTo(x0 + ux * gap, y0 + uy * gap); hx = x0 + ux * (gap + (l - 2 * gap) * q); hy2 = y0 + uy * (gap + (l - 2 * gap) * q); c.lineTo(hx, hy2);
    });
    c.globalAlpha = A * 0.16; c.strokeStyle = '#9fc0ff'; c.lineWidth = 4.5 * U; c.stroke();
    c.globalAlpha = A * 0.62; c.strokeStyle = '#dbe7ff'; c.lineWidth = 1 * U; c.stroke();
    if (v.lines[i] < 1 && hx !== undefined) { c.globalAlpha = A; const R = 15 * U; c.drawImage(dots.w, hx - R, hy2 - R, 2 * R, 2 * R); }
  });
  let n = 0;
  for (const key in stars) {
    const s = stars[key], x = X(s), y = Y(s); n++;
    if (x < -20 || x > W + 20 || y < -20) continue;
    const f = tw * (0.5 + 0.5 * Math.sin(t * (1.1 + (n % 7) * 0.33) + n * 1.7)) * (0.5 + 0.5 * Math.sin(t * 2.7 + n));
    const R = (4.2 + Math.pow(Math.max(0, 5.2 - s.m), 1.35) * 1.75) * U * (1 + 0.16 * f);
    c.globalAlpha = A * Math.max(0.35, floor(y)) * clamp(1.15 - s.m * 0.11) * (1 - 0.22 * f);
    c.drawImage(dots[s.t], x - R, y - R, 2 * R, 2 * R);
    if (s.m < 1.2) { c.globalAlpha *= 0.4 + 0.3 * f; c.strokeStyle = TINT[s.t]; c.lineWidth = 0.7 * U; const q = R * 0.62; c.beginPath(); c.moveTo(x - q, y); c.lineTo(x + q, y); c.moveTo(x, y - q); c.lineTo(x, y + q); c.stroke(); }
  }
  // quiet names
  c.font = `italic ${Math.round(12.5 * size)}px Garamond17, "EB Garamond", Georgia, serif`; c.fillStyle = '#c9d8ff';
  const LAB = { Orion: ['Rigel', 13, 13, 'left'], Taurus: ['lambdaTau', -14, 18, 'left'], 'Canis Major': ['Adhara', -19, 8, 'right'], Gemini: ['xiGem', -4, 16, 'center'], Auriga: ['Mahasim', -12, 14, 'right'] };
  FIG.forEach((f, i) => { const a = seg(v.lines[i], 0.75, 1); if (a <= 0) return; const [k2, dx, dy, al] = LAB[f.name]; c.textAlign = al; c.globalAlpha = A * 0.72 * a; c.fillText(f.name, X(stars[k2]) + dx * U, Y(stars[k2]) + (dy > 12 ? dy * Math.max(U, size * 0.85) : dy * U)); });
  if (v.lines[1] > 0) { c.globalAlpha = A * 0.72 * seg(v.lines[1], 0.75, 1); c.textAlign = 'left'; c.fillText('Pleiades', X(stars.Alcyone) + 11 * U, Y(stars.Alcyone) + 4 * size); }
  // the shooting star
  const m = v.meteor;
  if (m > 0 && m < 1) {
    const e = 1 - Math.pow(1 - m, 1.6), x0 = W * 0.94, y0 = H * 0.06, x1 = W * 0.1, y1 = Math.min(hy * 0.74, H * 0.5), hx = lerp(x0, x1, e), hy3 = lerp(y0, y1, e), b = Math.max(0, e - 0.34 * Math.sin(m * Math.PI)), tx = lerp(x0, x1, b), ty = lerp(y0, y1, b), a = Math.sin(Math.pow(m, 0.6) * Math.PI);
    const q = c.createLinearGradient(tx, ty, hx, hy3); q.addColorStop(0, 'rgba(200,220,255,0)'); q.addColorStop(1, 'rgba(255,255,255,1)');
    c.globalAlpha = a; c.strokeStyle = q; c.lineWidth = 2.4 * U; c.beginPath(); c.moveTo(tx, ty); c.lineTo(hx, hy3); c.stroke();
    c.globalAlpha = a * 0.35; c.lineWidth = 7 * U; c.stroke(); c.globalAlpha = a; const R = 26 * U; c.drawImage(dots.w, hx - R, hy3 - R, 2 * R, 2 * R);
  }
  c.globalAlpha = 1;
}
export const skyInfo = () => ({ stars, box });
