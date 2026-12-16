// 17 December 2019. One clock (T, in seconds) drives everything, so every moment flows into the next.
import { clamp, lerp, smooth, smoother, easeOut, seg, hold, rng, sprite, wash, glow, TAU } from './paint.js';
import { paintFoyer, paintTable, paintChair } from './foyer.js';
import { initSky, drawSky } from './sky.js';
import { POSE, KIDPOSE, mixPose } from './people.js';
import { jobs, drawWorld, dusk, screenRect, roadX, proj, YARD, END, D, EYE, drawCouple, drawKid, drawDog, drawCat } from './world.js';

const $ = id => document.getElementById(id), stage = $('stage'), skyC = $('sky'), landC = $('land'), sk = skyC.getContext('2d', { alpha: false }), ld = landC.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const LENGTH = 85;
let W = 0, H = 0, dpr = 1, quality = 1, G = {}, foyer, table, chairL, chairR, page, T = 0, playing = false, ready = false;
const img = new Image(); img.src = 'img/jay-and-shree.webp';

// ---- layout ------------------------------------------------------------
let stale = false;
function layout(light) { // light: only the canvas size changed, the opening page can wait until it is needed again
  W = stage.clientWidth; H = stage.clientHeight;
  dpr = Math.min(window.devicePixelRatio || 1, W * H > 1.2e6 ? 1.25 : W * H > 5e5 ? 1.5 : 2) * quality;
  for (const c of [skyC, landC]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
  const tall = H > W * 1.02;
  const z0 = tall ? Math.min(W / 900, H * 0.5 / 672) : Math.min(W * 0.94 / 1482, (H - (H < 480 ? 150 : Math.max(220, H * 0.33))) / 672);
  const cardY = tall ? H * 0.465 : H * 0.5 + (H < 480 ? 10 : 16);
  const z1 = tall ? Math.min(z0 * 0.9, H * 0.58 / 1200) : Math.max(H * 0.8 / 1200, W / 2230);
  const z1t = Math.max(z1, W / 2230);
  const headY = tall ? 0.345 * H : 0.29 * H;
  const Fb = (tall ? Math.min(0.36 * H, W * 0.86) : 0.5 * H) / 1.75 * D, hyJ = H * (tall ? 0.46 : 0.385);
  const Fy = Math.min(Fb, W * 0.88 / 2.4 * D), hyY = tall ? H * 0.5 : hyJ;
  G = {
    tall,
    open: { cx: 745, cy: 336 - (cardY - H / 2) / z0, z: z0 },
    stand: { cx: 745, cy: -290 + (H / 2 - headY) / z1t, z: z1t },
    walk: { F: Fb, hy: hyJ },
    home: { x: YARD.x + 0.02, F: Fy, hy: hyY },
    end: { x: YARD.x + 0.02, F: tall ? clamp(D * (H * 0.345 - 92) / EYE, Fy * 0.64, Fy * 0.86) : H * 0.76, hy: H * (tall ? 0.655 : 0.685) },
    band: tall ? [0.03, 0.395] : [0.035, 0.415],
  };
  const cardH = 672 * z0;
  const gap = H - cardY - cardH / 2, bh = $('begin').offsetHeight || 52;
  $('title').style.top = `${Math.max(8, tall ? cardY - cardH / 2 - Math.max(112, H * 0.15) : (cardY - cardH / 2 - $('title').offsetHeight) * 0.6)}px`;
  $('begin').style.top = `${tall ? cardY + cardH / 2 + H * 0.075 : H - gap / 2 - bh / 2}px`;
  stage.classList.toggle('wide', !tall);
  $('lines').style.top = `${tall ? H * 0.085 : H * 0.045}px`;
  $('end').style.top = `${H * (tall ? 0.508 : 0.545)}px`;
  $('scrim').style.height = tall ? '44%' : '48%';
  if (light) stale = true; else { stale = false; paintPage(z0, cardY); }
}
// the paper page the story opens on
function paintPage(z0, cardY) {
  page = sprite(W * dpr, H * dpr); const c = page.getContext('2d'); c.scale(dpr, dpr);
  c.fillStyle = '#f3e2c4'; c.fillRect(0, 0, W, H);
  wash(c, null, [0, 0, W, H], ['#fff4dd', '#e9cfa4', '#f7dcae', '#e6c592'], 34, 17, 0.2, [0.12, 0.42]);
  if (!img.naturalWidth) return;
  const w = 1482 * z0, h = 672 * z0, m = sprite(w * dpr, h * dpr), q = m.getContext('2d'); q.scale(dpr, dpr);
  q.drawImage(img, 0, 0, w, h);
  // feathered, brushed edges
  q.globalCompositeOperation = 'destination-out'; const r = rng(4), e = Math.min(26, h * 0.07), x0 = Math.max(0, (w - W) / 2), x1 = w - x0;
  const dab = (x, y, R) => { const g = q.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(0.5, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(x - R, y - R, 2 * R, 2 * R); };
  for (let x = -10; x < w + 10; x += e * 0.42) { dab(x, -e * 0.25 + (r() - 0.5) * e * 0.5, e * lerp(0.8, 1.35, r())); dab(x, h + e * 0.25 + (r() - 0.5) * e * 0.5, e * lerp(0.8, 1.35, r())); }
  if (w <= W) for (let y = 0; y < h; y += e * 0.42) { dab(-e * 0.25 + (r() - 0.5) * e * 0.5, y, e * lerp(0.8, 1.35, r())); dab(w + e * 0.25, y, e * lerp(0.8, 1.35, r())); }
  c.drawImage(m, W / 2 + (0 - 745) * z0, cardY - h / 2, w, h);
}
const showPage = () => { ld.setTransform(dpr, 0, 0, dpr, 0, 0); ld.globalAlpha = 1; ld.globalCompositeOperation = 'source-over'; ld.drawImage(page, 0, 0, W, H); };
function paintGrain() {
  const g = sprite(220, 220), c = g.getContext('2d'), d = c.createImageData(220, 220), r = rng(3);
  for (let i = 0; i < d.data.length; i += 4) { const v = r(), dark = v < 0.5; d.data[i] = dark ? 50 : 255; d.data[i + 1] = dark ? 28 : 240; d.data[i + 2] = dark ? 12 : 214; d.data[i + 3] = Math.pow(Math.abs(v - 0.5) * 2, 2) * 34; }
  c.putImageData(d, 0, 0); $('grain').style.backgroundImage = `url(${g.toDataURL()})`;
}

// ---- timeline ----------------------------------------------------------
const track = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], smooth((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))); return keys[keys.length - 1][1]; };
const line01 = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])); return keys[keys.length - 1][1]; };
const TOD = [[17, 0.05], [26, 0.36], [31, 0.6], [37, 0.665], [45, 0.69], [52, 0.715], [58, 0.775], [61.5, 0.85], [67.5, 1]];
const GO = 17.8, STOP = 47.4, RAMP = 0.14; // when the walk starts and ends
function walkAt(t) { // distance and speed with soft start and stop
  const u = clamp((t - GO) / (STOP - GO)), v = 1 / (1 - RAMP), a = RAMP;
  const d = u < a ? v * a * ((u / a) ** 3 - 0.5 * (u / a) ** 4) : u > 1 - a ? 1 - v * a * (((1 - u) / a) ** 3 - 0.5 * ((1 - u) / a) ** 4) : v * (u - a / 2);
  const s = u <= 0 || u >= 1 ? 0 : u < a ? smooth(u / a) : u > 1 - a ? smooth((1 - u) / a) : 1;
  return [D + (END - D) * d, s];
}
const mixCam = (a, b, w) => ({ x: lerp(a.x, b.x, w), F: a.F * Math.pow(b.F / a.F, w), hy: lerp(a.hy, b.hy, w) });
const BLINKS = [3.3, 5.6, 8.9, 11.4, 14.2];
const wavy = t => Math.sin(t * 1.55);

// Drawing a person takes hundreds of brush strokes, so each figure is painted onto its own small canvas, a dozen to thirty
// times a second as its movement needs, and only moved in between.
const BOX = { couple: [-500, -1270, 490, 70], girl: [-290, -900, 290, 60], boy: [-300, -830, 290, 60], tot: [-240, -690, 240, 60], dog: [-185, -490, 185, 50], cat: [-235, -385, 270, 45] }, figures = new Map();
let now = [0, 0], spent = 0;
function figure(c, key, S, fps, cost, paint) {
  const [x0, y0, x1, y1] = BOX[key], px = S * dpr, left = c.getTransform().e; if (left + x1 * px < 0 || left + x0 * px > landC.width) return;
  let f = figures.get(key); if (!f) { const cv = document.createElement('canvas'); figures.set(key, (f = { cv, g: cv.getContext('2d'), at: [-99, -99], px: 0 })); }
  const age = Math.max(Math.abs(now[0] - f.at[0]), Math.abs(now[1] - f.at[1])), due = age > 1 / fps - 0.005 || px > f.px * 1.1 || px < f.px * 0.85;
  if (due && (!playing || !f.px || spent + cost <= 3 || age > 2.5 / fps)) {
    const w = Math.ceil((x1 - x0) * px), h = Math.ceil((y1 - y0) * px), { cv, g } = f; spent += cost;
    if (cv.width < w || cv.height < h || cv.width > w * 1.7) { cv.width = Math.ceil(w * 1.05); cv.height = Math.ceil(h * 1.05); } else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); }
    g.setTransform(px, 0, 0, px, -x0 * px, -y0 * px); g.globalAlpha = 1; paint(g); Object.assign(f, { at: now, px, w, h });
  }
  c.drawImage(f.cv, 0, 0, f.w, f.h, x0, y0, f.w / f.px, f.h / f.px);
}

function frame(T, time) {
  now = [T, time]; spent = 0;
  const calm = still.matches, t = calm ? 2 : time;
  const c = ld; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
  sk.setTransform(dpr, 0, 0, dpr, 0, 0);

  const [zc, speed] = walkAt(T), out = seg(T, 18.6, 23.4, smoother), tod = line01(TOD, T);
  const breath = calm ? 0 : wavy(t);

  // camera: the walk, then the garden
  let cam = { x: roadX(zc - 0.35), F: G.walk.F, hy: G.walk.hy };
  cam = mixCam(cam, G.home, seg(T, 43.4, 48.6, smoother));
  cam = mixCam(cam, G.end, seg(T, 59.4, 66.2, smoother));
  const C = { ...cam, cz: zc - D, W, H };

  // ---- sky
  if (out > 0) {
    const set = seg(T, 19, 33.6, t2 => t2), sy = lerp(G.walk.hy * 0.34, G.walk.hy * 1.12, Math.pow(set, 1.15));
    const lines = [[66, 69], [68.4, 70.6], [70.2, 72.2], [71.8, 74], [73.6, 75.6]].map(([a, b]) => seg(T, a, b, x => x));
    const sun = [W * (G.tall ? 0.63 : 0.6) - (cam.x - 0) * W * 0.012, sy, Math.min(W, H) * lerp(0.05, 0.078, set), 1 - seg(T, 34, 36)];
    G.sun = sun;
    drawSky(sk, { W, H, hy: cam.hy, hyEnd: G.end.hy, tod, sun, drift: calm ? 0 : T * 0.16, plane: seg(T, 23.6, 32.4, x => x), stars: seg(T, 61.2, 67.2), lines, meteor: seg(T, 76, 78, x => x), t, band: G.band, still: calm });
  } else { sk.fillStyle = '#c98d4e'; sk.fillRect(0, 0, W, H); }

  // ---- the two of them
  let pose = T < 8.4 ? mixPose(mixPose(POSE.seat, POSE.rise, seg(T, 4.2, 6.9, smooth)), POSE.gaze, seg(T, 6.2, 8.4, smooth)) : T < 40 ? mixPose(POSE.gaze, POSE.stand, seg(T, 15.6, 17.7)) : mixPose(POSE.stand, POSE.embrace, seg(T, 46.6, 49.4, smoother));
  if (T > 27 && T < 34) pose = mixPose(pose, LOOKPLANE, hold(T, 27.4, 28.8, 31, 32.6));
  if (T > 37 && T < 42.5) pose = mixPose(pose, POSE.gazeWalk, hold(T, 37.6, 38.8, 40.4, 41.6));
  if (T > 60) pose = mixPose(pose, POSE.lookup, seg(T, 60.6, 63.8));
  pose = { ...pose, walk: speed };
  const blink = calm ? 0 : Math.max(0, ...BLINKS.concat([39.2]).map(b => 1 - Math.abs(T - b) / 0.11));
  const lively = T < 8.8 || (T > 15.4 && T < STOP + 2.4) || (T > 60.4 && T < 64) ? 30 : 15;
  const couple = (S, amb) => figure(c, 'couple', S, lively, 3, g => drawCouple(g, pose, { t, lw: Math.max(3, 1.25 / S), amb, breath, blink, phase: (zc - D) * TAU / 2.15, wind: speed * 0.8 + 0.35, sway: calm ? 0 : Math.sin(t * 0.9) * 0.25 }));
  const at = (x, z, fn, dy = 0) => ({ z, draw() { const p = proj(C, x, 0, z), S = p[2] / 690; c.save(); c.translate(p[0], p[1] + dy); c.scale(S, S); fn(S); c.restore(); } });

  // where the foyer camera is
  const f = seg(T, 4.6, 9.4, smoother), F = { cx: lerp(G.open.cx, G.stand.cx, f), cy: lerp(G.open.cy, G.stand.cy, f), z: G.open.z * Math.pow(G.stand.z / G.open.z, f) };
  const people = [];
  const blend = seg(T, 18, 23.2, smoother);
  if (out > 0) {
    people.push({ z: zc, draw() {
      const p = proj(C, roadX(zc), 0, zc), a = [W / 2 + (745 - F.cx) * F.z, H / 2 + (925 - F.cy) * F.z, F.z], S = a[2] * Math.pow(p[2] / 690 / a[2], blend), x = lerp(a[0], p[0], blend), y = lerp(a[1], p[1], blend);
      if (out < 1) return; // while the library fades they are drawn on top of it, below
      shadow(c, x, y, S); c.save(); c.translate(x, y); c.scale(S, S); couple(S, 1); c.restore();
    } });
    if (T > 45.5) yardPeople(people, at, c, t, calm, breath);
    const yard = seg(zc, 45, 51), v = { tod, t, sun: G.sun, zc, still: calm, people, yard };
    drawWorld(c, C, v);
    dusk(c, C, v, out);
  }

  // ---- the library, on top, until it melts away
  if (out < 1) {
    const go = seg(T, GO, 23.4, t2 => t2 * t2), X = x => W / 2 + (x - F.cx) * F.z, Y = y => H / 2 + (y - F.cy) * F.z;
    const put = (s, alpha, zoom, px, py, dy = 0) => { if (alpha <= 0) return; c.globalAlpha = alpha; const z = F.z * zoom, ox = X(px), oy = Y(py) + dy; c.drawImage(s.cv, ox + (s.x - px) * z, oy + (s.y - py) * z, s.w * z, s.h * z); c.globalAlpha = 1; };
    put(foyer, 1 - out, 1 + go * 0.3, 745, 120);
    put(table, (1 - out) * (1 - seg(T, 18, 20.4)), 1 + go * 0.5, 745, 120);
    if (out > 0) { // afternoon light pours in as the walls dissolve
      const b = Math.sin(out * Math.PI); c.globalCompositeOperation = 'source-atop'; glow(c, W / 2, Y(60), Math.max(W, H) * 0.75, '#ffe7ae', 0.8 * b); c.globalCompositeOperation = 'source-over';
    }
    const p = proj(C, roadX(zc), 0, zc), a = [X(745), Y(925), F.z], S = a[2] * Math.pow(p[2] / 690 / a[2], blend), x = lerp(a[0], p[0], blend), y = lerp(a[1], p[1], blend);
    shadow(c, x, y, S); c.save(); c.translate(x, y); c.scale(S, S); couple(S, out); c.restore();
    const push = seg(T, 5.2, 8.6, smoother), away = seg(T, 17.4, 20.2, t2 => t2 * t2); // chairs slide back, then pass us by
    for (const [s, d] of [[chairL, -1], [chairR, 1]]) if (away < 1) { const px = 745 + d * 330, z = (1 + push * 0.05) * (1 + away * 0.7); c.save(); c.translate(d * (push * 46 + away * 420) * F.z, (push * 26 + away * 360) * F.z); put(s, 1 - smooth(clamp(away * 1.35 - 0.2)), z, px, 700); c.restore(); }
  }
  const pa = 1 - seg(T, 0.1, 2.8);
  if (pa > 0) { c.globalAlpha = pa; c.drawImage(page, 0, 0, W, H); c.globalAlpha = 1; }
  overlays(T, C, zc);
}
const shadow = (c, x, y, S) => { c.save(); c.translate(x, y + 4 * S); c.scale(S * 330, S * 34); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(46,24,12,.42)'); g.addColorStop(0.6, 'rgba(46,24,12,.22)'); g.addColorStop(1, 'rgba(46,24,12,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };

// watching the plane go over; a glance at each other in front of the house
const LOOKPLANE = (() => { const p = JSON.parse(JSON.stringify(POSE.stand)); p.J.tilt = 0.55; p.S.tilt = 0.55; p.J.hd = [0, 0, 0.05]; p.S.hd = [4, 0, 0.06]; return p; })();
POSE.gazeWalk = (() => { const p = JSON.parse(JSON.stringify(POSE.stand)); p.J.turn = p.S.turn = 1; p.J.smile = p.S.smile = 1; p.J.hd = [-4, 4, -0.04]; p.S.hd = [4, 2, -0.06]; return p; })();

// the cat strolls in, sits by the children, then gets up and goes to sit with the dog
function catAt(t, T, calm) {
  const from = -W / 2 * 5.55 / G.home.F - 0.32, go = easeOut2(T, 52.4 - (-1.02 - from) / 0.6, 52.4), over = seg(T, 56.1, 60.3), x = lerp(from, -1.02, go) + 1.8 * over, up = Math.max(1 - seg(T, 52, 52.7), hold(T, 55.6, 56.2, 60, 60.7));
  return { x, z: END - 0.45 - 0.17 * over, k: { walk: up, phase: x * TAU / 0.42, side: T > 58 ? -1 : 1, swish: calm ? 0.3 : Math.sin(t * 1.15) * 0.8 + Math.sin(t * 2.6) * 0.2, look: seg(T, 62.4, 64.4), tilt: up > 0.02 || T > 62 ? 0 : 0.09 * Math.sin(t * 0.7) } };
}
const easeOut2 = (T, a, b) => seg(T, a, b, u => { const v = 1 - clamp(u); return 1 - v * v * 0.55 - v * 0.45; });
function yardPeople(list, at, c, t, calm, breath) {
  const X = YARD.x, cz = END - D;
  const kid = (kind, x, start, x0, dz) => {
    const run = seg(T, start, start + 3, easeOut), hug = seg(T, start + 2.35, start + 3.35, smoother), look = seg(T, 61.2, 64), z = lerp(cz + 1.25, END - dz, run), px = lerp(X + x0, X + x, smooth(run));
    if (T < start) return;
    const k = mixPose(KIDPOSE.run[kind], KIDPOSE.hug[kind], hug), sway = calm ? 0 : Math.sin(t * 1.1 + x * 5) * 0.012;
    list.push(at(px, z, S => { groundShade(c, 130); figure(c, kind, S, T < 52 ? 30 : 15, 1, g => drawKid(g, kind, { ...k, phase: (z - cz) * 7.4, look, tilt: k.tilt * (1 - look * 0.5) + sway }, { t: calm ? 0 : t, lw: Math.max(3, 1.15 / S), breath })); }));
  };
  kid('girl', -0.49, 46.8, -1.5, 0.17); kid('boy', 0.545, 47.3, 1.45, 0.17); kid('tot', 0.006, 48, 0.25, 0.3);
  const dr = seg(T, 47.7, 50.9, easeOut), sit = seg(T, 50.5, 51.5), dz = lerp(cz + 1.2, END - 0.5, dr), dx = lerp(X + 1.9, X + 1.03, smooth(dr));
  if (T > 47.7) list.push(at(dx, dz, S => { groundShade(c, 150); figure(c, 'dog', S, T < 52 ? 30 : 20, 0.6, g => drawDog(g, { sit, run: 1 - seg(T, 50.2, 50.9), phase: (dz - cz) * 8, wag: calm ? 0.4 : Math.sin(t * lerp(11, 5.4, seg(T, 51, 56))) * lerp(1, 0.75, seg(T, 51, 56)), look: seg(T, 62, 64), tilt: calm ? 0 : Math.sin(t * 0.6) * 0.07 }, { lw: Math.max(3, 1.15 / S) })); }));
  const cat = catAt(t, T, calm); if (T > 46.6) list.push(at(X + cat.x, cat.z, S => { groundShade(c, lerp(110, 150, cat.k.walk)); figure(c, 'cat', S, cat.k.walk > 0 ? 30 : 15, 0.6, g => drawCat(g, cat.k, { lw: Math.max(3, 1.15 / S) })); }));
}
const groundShade = (c, w) => { c.save(); c.scale(w, 17); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(30,26,12,.45)'); g.addColorStop(1, 'rgba(30,26,12,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };

// ---- words, laptop, buttons ---------------------------------------------
const lineEls = [...$('lines').querySelectorAll('p')], memo = new Map();
const css = (el, k, v) => { const key = el.id + k + (el.dataset.i || ''); if (memo.get(key) !== v) { memo.set(key, v); el.style[k] = v; } };
lineEls.forEach((p, i) => (p.dataset.i = i));
const endEls = [...$('end').querySelectorAll('p')]; endEls.forEach((p, i) => (p.dataset.i = `e${i}`));
function overlays(T, C, zc) {
  const o = v => v.toFixed(3);
  const intro = 1 - seg(T, 0, 0.8);
  css($('title'), 'opacity', o(intro)); css($('begin'), 'opacity', o(intro)); css($('begin'), 'visibility', T > 0.8 ? 'hidden' : 'visible');
  const gone = seg(T, 17.2, 18.8);
  lineEls.forEach((p, i) => { const a = seg(T, [8.8, 10.6, 12.6, 14.2][i], [10.2, 12, 14, 15.6][i]); css(p, 'opacity', o(a * (1 - gone))); css(p, 'transform', still.matches ? 'none' : `translateY(${((1 - a) * 9).toFixed(1)}px)`); });
  css($('scrim'), 'opacity', o(seg(T, 7.8, 10) * (1 - gone)));
  const lap = $('laptop'), on = zc > 55;
  css(lap, 'visibility', on ? 'visible' : 'hidden');
  if (on) { const r = screenRect(C), k = r.w / 660; css(lap, 'transform', `translate(${r.x.toFixed(2)}px,${r.y.toFixed(2)}px) scale(${k.toFixed(5)})`); css(lap, 'opacity', o(seg(zc, 55, 57) * lerp(1, 0.72, seg(T, 62, 67)))); }
  css($('end'), 'visibility', T > 78 ? 'visible' : 'hidden'); endEls.forEach((p, i) => { const a = seg(T, [78.2, 80.2, 81.5][i], [80, 81.7, 83][i]); css(p, 'opacity', o(a)); css(p, 'transform', still.matches ? 'none' : `translateY(${((1 - a) * 9).toFixed(1)}px)`); });
  const r = seg(T, 83.4, LENGTH); css($('replay'), 'opacity', o(r)); css($('replay'), 'visibility', r > 0 ? 'visible' : 'hidden');
}

// h₊(t) for a slow quadrupole inspiral: Schwarzschild outside the matching radius, JMN-1 inside it (M = 1, M₀ = 0.3)
function waveform() {
  const M0 = 0.3, Rb = 2 / M0, n = M0 / (1 - M0), cycles = 21; let mu = 0.02;
  const om2 = r => r > Rb ? 1 / r ** 3 : M0 / (2 * r * r) * (r / Rb) ** n;
  let first = 0; const E = r => { if (r > Rb) return (1 - 2 / r) / Math.sqrt(1 - 3 / r); return Math.sqrt((1 - M0) * (r / Rb) ** n / (1 - n / 2)); };
  let r, ph, t, P;
  for (let pass = 0; pass < 2; pass++) { r = 11.5; ph = 0; t = 0; P = []; if (pass) mu *= first / (Math.PI * cycles);
  while (r > 0.9 && P.length < 60000) {
    const w2 = om2(r), dE = (E(r * 1.0005) - E(r * 0.9995)) / (r * 0.001), dr = -(32 / 5) * mu * r ** 4 * w2 ** 3 / dE, dt = Math.min(0.1 / Math.sqrt(w2), 0.01 * r / Math.abs(dr));
    P.push([t, r * r * w2 * Math.cos(2 * ph)]); ph += Math.sqrt(w2) * dt; r += dr * dt; t += dt;
  } first = ph; }
  const A = Math.max(...P.map(p => Math.abs(p[1]))); let d = '', last = -1;
  for (const [a, b] of P) { const x = a / t * 616; if (x - last > 0.35) { d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + (39 - b / A * 35).toFixed(1); last = x; } }
  $('wavePath').setAttribute('d', d);
}

// ---- playing -----------------------------------------------------------
let prev = 0, clock = 0, slow = 0, seen = 0, before = 0, tries = 0, settled = false, lock;
function tick(now) {
  if (!playing) return;
  const dt = Math.min(0.1, (now - prev) / 1000 || 0); prev = now; clock += dt; T = Math.min(LENGTH, T + dt);
  frame(T, clock);
  // if a phone struggles, paint slightly fewer pixels rather than stutter
  if (!settled && ++seen > 20) {
    slow = slow ? lerp(slow, dt, 0.05) : dt;
    if (seen > 90) {
      if (slow > 0.024 && quality > 0.65) { before ||= slow; quality *= 0.8; tries++; layout(true); }
      else if (tries > 1 && slow > before * 0.88) { quality = 1; settled = true; layout(true); } // it made no difference (a battery-saver frame cap, say): go back to sharp
      seen = slow = 0;
    }
  }
  if (T >= LENGTH) finish();
  requestAnimationFrame(tick);
}
function finish() { if (lock) { lock.release?.().catch(() => {}); lock = null; } }

// reduced motion: the same story as a set of still pictures that fade into one another
const STILLS = [[3.2, 3.2], [15.6, 8], [25.4, 4], [30, 4], [36.5, 4], [39.4, 4], [55, 6], [62, 4], [66.5, 3], [LENGTH, 0]];
let stillRun = 0;
async function playStills() {
  const run = ++stillRun, shot = document.createElement('canvas'); shot.setAttribute('aria-hidden', 'true'); shot.style.cssText = 'transition:opacity 1.4s ease;pointer-events:none;opacity:0';
  stage.insertBefore(shot, $('grain'));
  for (const [at, rest] of STILLS) {
    shot.width = landC.width; shot.height = landC.height; const c = shot.getContext('2d'); c.drawImage(skyC, 0, 0); c.drawImage(landC, 0, 0);
    shot.style.transition = 'none'; shot.style.opacity = 1; shot.offsetWidth; T = at; frame(T, 2); shot.style.transition = ''; shot.style.transition = 'opacity 1.4s ease'; shot.style.opacity = 0;
    await new Promise(r => setTimeout(r, 1400 + rest * 1000)); if (run !== stillRun) return shot.remove();
  }
  shot.remove(); finish();
}

const music = new Audio(); music.preload = 'none'; music.loop = true; let muted = false;
function startMusic() { // plays only if music.mp3 has been added next to this page
  if (music.error) return;
  if (!music.src) { music.src = 'music.mp3'; music.addEventListener('playing', () => { $('mute').style.display = 'block'; }); }
  music.currentTime && (music.currentTime = 0); music.volume = 0.8; music.play().catch(() => {});
}
function begin() {
  if (!ready) return;
  startMusic(); navigator.wakeLock?.request('screen').then(l => (lock = l)).catch(() => {});
  $('begin').blur(); T = 0; memo.clear();
  if (still.matches) { playing = false; playStills(); return; }
  stillRun++; playing = true; prev = performance.now(); seen = 0; requestAnimationFrame(tick);
}
async function replay() { // fade to the page, then start again
  const b = $('replay'); b.disabled = true; playing = false; stillRun++;
  stage.style.transition = 'opacity .8s ease'; stage.style.opacity = 0; await new Promise(r => setTimeout(r, 820));
  if (stale) layout();
  T = 0; memo.clear(); frame(0, clock); stage.style.opacity = 1; await new Promise(r => setTimeout(r, 700)); stage.style.transition = ''; b.disabled = false; begin();
}
$('begin').addEventListener('click', begin); $('replay').addEventListener('click', replay);
$('mute').addEventListener('click', () => { muted = !muted; music.muted = muted; $('mute').setAttribute('aria-pressed', muted); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { music.pause(); } else { prev = performance.now(); if (music.src && !music.error && T > 0) music.play().catch(() => {}); } });
let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { layout(); if (ready) frame(T, clock); else showPage(); }, 120); });

// ---- loading: the picture first, then paint everything a little at a time
(async () => {
  await img.decode().catch(() => {});
  layout(); paintGrain(); showPage();
  await Promise.all([document.fonts.load('italic 20px Garamond17', 'aΩℓ'), document.fonts.load('20px Garamond17', 'aΩℓ')]).catch(() => {});
  const breathe = () => new Promise(r => setTimeout(r, 0));
  const all = [() => (foyer = paintFoyer(0.75)), () => (table = paintTable(1)), () => (chairL = paintChair(1, -1)), () => (chairR = paintChair(1, 1)), initSky, waveform, ...jobs];
  for (const job of all) { job(); await breathe(); }
  // run a few moments through once, so nothing is decoded for the first time mid-story
  for (const t of [6, 12, 21, 28, 36, 43, 50, 55, 63, 76]) { frame(t, 0); showPage(); overlays(0, null, 0); await breathe(); }
  memo.clear(); frame(0, 0); ready = true;
  const b = $('begin'); b.disabled = false; b.firstElementChild.textContent = 'Tap to begin';
  // a moment can be opened directly with #t=52 (handy for checking)
  const m = location.hash.match(/t=([\d.]+)/); if (m) { T = +m[1]; frame(T, T); }
})();
window.story = { async seek(t) { while (!ready) await new Promise(r => setTimeout(r, 50)); playing = false; T = t; memo.clear(); frame(t, t); }, get T() { return T; }, get ready() { return ready; }, get quality() { return quality; } };
