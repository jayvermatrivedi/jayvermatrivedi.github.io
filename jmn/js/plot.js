// Minimal SVG line-chart helper (no dependencies).
const NS = 'http://www.w3.org/2000/svg';
export function el(name, attrs = {}, parent) {
  const e = document.createElementNS(NS, name);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

function niceTicks(lo, hi, n = 5) {
  const span = hi - lo, step0 = span / n;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const step = [1, 2, 2.5, 5, 10].map(s => s * mag).find(s => span / s <= n) || mag * 10;
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(10));
  return out;
}

// opts: {xlim, ylim, xlabel, ylabel, w, h, xfmt, yfmt}
export function chart(container, opts) {
  const w = opts.w || 520, h = opts.h || 340, m = { l: 58, r: 16, t: 14, b: 46 };
  container.innerHTML = '';
  const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, class: 'chart', role: 'img' }, container);
  if (opts.label) svg.setAttribute('aria-label', opts.label);
  const pw = w - m.l - m.r, ph = h - m.t - m.b;
  const [x0, x1] = opts.xlim, [y0, y1] = opts.ylim;
  const X = x => m.l + (x - x0) / (x1 - x0) * pw;
  const Y = y => m.t + (1 - (y - y0) / (y1 - y0)) * ph;
  const axes = el('g', { class: 'axes' }, svg);
  for (const t of niceTicks(x0, x1, opts.xticks || 6)) {
    el('line', { x1: X(t), x2: X(t), y1: m.t, y2: m.t + ph, class: 'grid' }, axes);
    const tx = el('text', { x: X(t), y: m.t + ph + 18, 'text-anchor': 'middle', class: 'tick' }, axes);
    tx.textContent = opts.xfmt ? opts.xfmt(t) : t;
  }
  for (const t of niceTicks(y0, y1, opts.yticks || 5)) {
    el('line', { x1: m.l, x2: m.l + pw, y1: Y(t), y2: Y(t), class: 'grid' }, axes);
    const ty = el('text', { x: m.l - 8, y: Y(t) + 4, 'text-anchor': 'end', class: 'tick' }, axes);
    ty.textContent = opts.yfmt ? opts.yfmt(t) : t;
  }
  el('rect', { x: m.l, y: m.t, width: pw, height: ph, class: 'frame' }, axes);
  const xl = el('text', { x: m.l + pw / 2, y: h - 8, 'text-anchor': 'middle', class: 'axlabel' }, axes);
  xl.textContent = opts.xlabel || '';
  const yl = el('text', { x: 14, y: m.t + ph / 2, 'text-anchor': 'middle', class: 'axlabel', transform: `rotate(-90 14 ${m.t + ph / 2})` }, axes);
  yl.textContent = opts.ylabel || '';
  const clipId = 'c' + Math.random().toString(36).slice(2);
  const defs = el('defs', {}, svg);
  const cp = el('clipPath', { id: clipId }, defs);
  el('rect', { x: m.l, y: m.t, width: pw, height: ph }, cp);
  const layer = el('g', { 'clip-path': `url(#${clipId})` }, svg);
  const over = el('g', {}, svg);

  const api = {
    svg, X, Y, layer, over,
    line(pts, cls = 'l1', existing) {
      const d = pts.filter(p => isFinite(p[0]) && isFinite(p[1]))
        .map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join('');
      const path = existing || el('path', { class: 'line ' + cls }, layer);
      path.setAttribute('d', d);
      return path;
    },
    vline(x, cls = 'vref', label) {
      const g = el('g', {}, layer);
      el('line', { x1: X(x), x2: X(x), y1: m.t, y2: m.t + ph, class: cls }, g);
      if (label) { const t = el('text', { x: X(x) + 4, y: m.t + 14, class: 'reflabel' }, g); t.textContent = label; }
      return g;
    },
    dot(x, y, cls = 'dot') { return el('circle', { cx: X(x), cy: Y(y), r: 4.5, class: cls }, over); },
    legend(items, pos = 'tr') {
      const g = el('g', { class: 'legend' }, over);
      const tw = Math.max(...items.map(([l]) => l.length)) * 6.9 + 40, th = items.length * 18 + 10;
      const left = pos[1] === 'l' ? m.l + 10 : m.l + pw - tw - 8;
      const top = pos[0] === 't' ? m.t + 8 : m.t + ph - th - 8;
      el('rect', { x: left - 6, y: top - 4, width: tw + 6, height: th, rx: 6, class: 'legbg' }, g);
      items.forEach(([label, cls], i) => {
        const y = top + 10 + i * 18;
        el('line', { x1: left, x2: left + 24, y1: y, y2: y, class: 'line ' + cls }, g);
        const t = el('text', { x: left + 32, y: y + 4, class: 'legtext' }, g);
        t.textContent = label;
      });
      return g;
    },
  };
  return api;
}
