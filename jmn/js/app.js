import { CHAPTERS, STEPS } from './steps.js';

const $ = id => document.getElementById(id);
const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

// ---------- math ----------
export function tex(html) {
  if (!window.katex) return html;
  const r = (s, display) => {
    try { return window.katex.renderToString(s, { displayMode: display, throwOnError: false, strict: 'ignore' }); }
    catch (e) { return s; }
  };
  return html
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, s) => r(s, true))
    .replace(/\$([^$]+?)\$/g, (_, s) => r(s, false));
}

// ---------- helpers handed to every visual ----------
function makeCtx(host, controls) {
  const cleanups = [];
  const ctx = {
    get reduced() { return reducedQuery.matches; },
    tex,
    onCleanup(f) { cleanups.push(f); },
    // Canvas sized to the host with device-pixel-ratio handling
    canvas(parent = host, { label = '' } = {}) {
      const c = document.createElement('canvas');
      c.setAttribute('role', 'img');
      if (label) c.setAttribute('aria-label', label);
      parent.appendChild(c);
      const g = c.getContext('2d');
      const obj = { c, g, w: 0, h: 0, onResize: null };
      const fit = () => {
        const r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
        if (!r.width) return;
        c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
        g.setTransform(d, 0, 0, d, 0, 0);
        obj.w = r.width; obj.h = r.height;
        obj.onResize && obj.onResize();
      };
      const ro = new ResizeObserver(fit); ro.observe(c);
      cleanups.push(() => ro.disconnect());
      fit();
      return obj;
    },
    // Animation loop; under reduced motion draws one representative frame
    loop(draw, staticT = 3) {
      if (reducedQuery.matches) { draw(staticT, 0); return () => draw(staticT, 0); }
      let id, t0 = performance.now(), last = t0;
      const frame = now => {
        try { draw((now - t0) / 1000, (now - last) / 1000); }
        catch (e) { console.error(e); return; }
        last = now;
        id = requestAnimationFrame(frame);
      };
      id = requestAnimationFrame(frame);
      cleanups.push(() => cancelAnimationFrame(id));
      return () => {};
    },
    slider({ label, min, max, step, value, fmt = v => v, onInput }) {
      const wrap = document.createElement('div'); wrap.className = 'ctl';
      const id = 's' + Math.random().toString(36).slice(2);
      wrap.innerHTML = `<label for="${id}"><span>${tex(label)}</span><output></output></label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">`;
      const input = wrap.querySelector('input'), out = wrap.querySelector('output');
      let pending = false;
      const update = () => { out.innerHTML = tex(String(fmt(+input.value))); onInput(+input.value); };
      input.addEventListener('input', () => {
        out.innerHTML = tex(String(fmt(+input.value)));
        if (pending) return; pending = true;
        requestAnimationFrame(() => { pending = false; onInput(+input.value); });
      });
      // keep arrow keys on the slider from changing steps
      input.addEventListener('keydown', e => e.stopPropagation());
      controls.appendChild(wrap);
      update();
      return input;
    },
    readout(items) {
      const d = document.createElement('div'); d.className = 'readout';
      d.innerHTML = items.map(([k, label]) => `<div><span class="lab">${tex(label)}</span><b data-k="${k}">–</b></div>`).join('');
      controls.appendChild(d);
      return (k, v) => { const b = d.querySelector(`[data-k="${k}"]`); if (b) b.innerHTML = v; };
    },
    goTo(id) { const k = STEPS.findIndex(s => s.id === id); if (k >= 0) go(k); },
    cleanup() { cleanups.splice(0).forEach(f => f()); },
  };
  return ctx;
}

// ---------- stepper ----------
let index = 0, ctx = null;
const visual = $('visual'), controls = $('controls');

function buildChapterNav() {
  const nav = document.querySelector('.chapters');
  CHAPTERS.forEach((c, i) => {
    const b = document.createElement('button');
    b.innerHTML = `<span class="num">${i}</span><span class="name">${c}</span>`;
    b.setAttribute('aria-label', `Chapter ${i}: ${c}`);
    b.addEventListener('click', () => go(STEPS.findIndex(s => s.ch === i)));
    nav.appendChild(b);
  });
}

function go(i, push = true) {
  index = Math.max(0, Math.min(STEPS.length - 1, i));
  const s = STEPS[index];
  if (ctx) ctx.cleanup();
  visual.innerHTML = ''; controls.innerHTML = '';
  visual.className = 'visual' + (s.dark ? ' dark' : '');
  $('eyebrow').textContent = `${s.ch}. ${CHAPTERS[s.ch]}`;
  $('title').innerHTML = tex(s.title);
  $('body').innerHTML = tex(s.body || '');
  $('body').classList.remove('fadein'); void $('body').offsetWidth; $('body').classList.add('fadein');
  ctx = makeCtx(visual, controls);
  try { s.visual && s.visual(visual, ctx); } catch (e) { console.error(e); }
  document.querySelectorAll('.chapters button').forEach((b, k) => b.setAttribute('aria-current', k === s.ch ? 'true' : 'false'));
  $('prev').disabled = index === 0;
  $('next').disabled = index === STEPS.length - 1;
  $('count').textContent = `${index + 1} / ${STEPS.length}`;
  $('bar').style.width = `${100 * (index + 1) / STEPS.length}%`;
  if (push) history.replaceState(null, '', '#' + s.id);
  document.title = `${s.title.replace(/\$[^$]*\$/g, '').replace(/<[^>]+>/g, '')} · ${document.querySelector('.brand').textContent}`;
}

function start() {
  buildChapterNav();
  $('prev').addEventListener('click', () => go(index - 1));
  $('next').addEventListener('click', () => go(index + 1));
  document.addEventListener('keydown', e => {
    if (e.target.matches('input, textarea')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(index + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(index - 1); }
  });
  // swipe on touch devices (ignore swipes that start on sliders)
  let sx = null, sy = null;
  document.addEventListener('touchstart', e => {
    if (e.target.closest('input')) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
    sx = null;
  });
  window.addEventListener('hashchange', () => {
    const k = STEPS.findIndex(s => s.id === location.hash.slice(1));
    if (k >= 0 && k !== index) go(k, false);
  });
  reducedQuery.addEventListener('change', () => go(index, false));
  const k = STEPS.findIndex(s => s.id === location.hash.slice(1));
  go(k >= 0 ? k : 0, false);
}

if (window.katex) start();
else window.addEventListener('load', start);
