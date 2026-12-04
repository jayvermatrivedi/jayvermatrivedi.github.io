// JMN-1 physics, computed live in the browser.
// Units: G = c = 1, total (Schwarzschild) mass M = 1.  Boundary R_b = 2M/M0.
// Ported from Jay Verma Trivedi's Python code:
//   github.com/jayvermatrivedi/jmn-accretion-disk  (src/spectrum.py)
//   github.com/jayvermatrivedi/JMN-shadow          (src/*.py)

export const M = 1;

// ---------- metric ----------
// ds^2 = -A(R) dt^2 + B(R) dR^2 + R^2 dΩ^2
export function jmn(M0) {
  const Rb = 2 * M / M0;
  const q = M0 / (1 - M0);               // lapse exponent
  const a0 = (1 - M0) / Math.pow(Rb, q); // so that A(R_b) = 1 - M0
  return {
    M0, Rb, q,
    interior: {
      A: r => a0 * Math.pow(r, q),
      dA: r => q * a0 * Math.pow(r, q - 1),
      d2A: r => q * (q - 1) * a0 * Math.pow(r, q - 2),
      B: () => 1 / (1 - M0),
    },
    exterior: schwarzschild(),
  };
}

export function schwarzschild() {
  return {
    A: r => 1 - 2 * M / r,
    dA: r => 2 * M / (r * r),
    d2A: r => -4 * M / (r * r * r),
    B: r => 1 / (1 - 2 * M / r),
  };
}

// Matter in the interior (α = 2 toy model, notes eqs. 18–20)
export const kEOS = M0 => M0 / (4 * (1 - M0));          // p_θ = k ρ
export const rhoE = (M0, R) => M0 / (R * R);            // ρ_e = M0 / R^2
export const soundSpeed2 = M0 => kEOS(M0);              // c_θ^2 = k

// Regime boundaries, all derived rather than typed in
export const thresholds = {
  photonSphere: 2 / 3,   // R_b = 3M  ⇔ M0 = 2M/3M
  continuousDisc: 1 / 3, // R_b = 6M  ⇔ M0 = 2M/6M
  causal: 4 / 5,         // k < 1
  horizon: 1,            // A(R_b) = 1 - M0 > 0
};
export const rbOf = M0 => 2 * M / M0;
export const m0OfRb = Rb => 2 * M / Rb;

// ---------- circular orbits for a static metric ----------
// E = sqrt(2A^2/(2A - rA')), L = sqrt(r^3 A'/(2A - rA')), Ω = sqrt(A'/(2r))
export function orbit(g, r) {
  const A = g.A(r), Ap = g.dA(r), App = g.d2A(r);
  const D = 2 * A - r * Ap;
  const E = Math.sqrt(2 * A * A / D);
  const L2 = r * r * r * Ap / D;
  const L = Math.sqrt(L2);
  const W = Math.sqrt(Ap / (2 * r));
  const dW = (App / (2 * r) - Ap / (2 * r * r)) / (2 * W);
  const dD = Ap - r * App;
  const dL2 = ((3 * r * r * Ap + r * r * r * App) * D - r * r * r * Ap * dD) / (D * D);
  const dL = dL2 / (2 * L);
  return { A, E, L, W, dW, dL };
}

// Energy of the circular orbit at radius r in the matched spacetime
export function energyAt(M0, r) {
  const s = jmn(M0);
  return orbit(r < s.Rb ? s.interior : s.exterior, r).E;
}
// Radiative efficiency for a disc whose inner edge is at r_in
export const efficiency = (M0, rin) => 1 - energyAt(M0, rin);

export const schwarzschildISCO = 6 * M;
export const effSchwarzschild = () => 1 - orbit(schwarzschild(), schwarzschildISCO).E;

// Kerr (prograde) ISCO efficiency, Bardeen–Press–Teukolsky 1972
export function effKerr(a) {
  const z1 = 1 + Math.cbrt(1 - a * a) * (Math.cbrt(1 + a) + Math.cbrt(1 - a));
  const z2 = Math.sqrt(3 * a * a + z1 * z1);
  const r = 3 + z2 - Math.sqrt((3 - z1) * (3 + z1 + 2 * z2));
  return 1 - Math.sqrt(1 - 2 / (3 * r));
}

// ---------- thin-disc flux and spectrum (port of spectrum.py) ----------
export function logGrid(a, b, n) {
  const la = Math.log(a), lb = Math.log(b), out = new Float64Array(n);
  for (let i = 0; i < n; i++) out[i] = Math.exp(la + (lb - la) * i / (n - 1));
  return out;
}

// Novikov–Thorne flux on a grid, zero torque at grid[0]:
// F(r) = -Ṁ/(4π sqrt(-g)) Ω'/(E-ΩL)^2 ∫_{rin}^{r} (E-ΩL) L' dr
export function discSegment(g, rin, rout, n, mdot = 1, grid = null) {
  const r = grid || logGrid(rin, rout, n);
  n = r.length;
  const F = new Float64Array(n), z1 = new Float64Array(n), dLinf = new Float64Array(n);
  let integral = 0, prev = null;
  for (let i = 0; i < n; i++) {
    const o = orbit(g, r[i]);
    const integrand = (o.E - o.W * o.L) * o.dL;
    if (prev !== null) integral += 0.5 * (integrand + prev) * (r[i] - r[i - 1]);
    prev = integrand;
    const sqrtg = r[i] * Math.sqrt(o.A * g.B(r[i]));
    const denom = (o.E - o.W * o.L) ** 2;
    const f = -(mdot / (4 * Math.PI * sqrtg)) * (o.dW / denom) * integral;
    F[i] = f > 0 && isFinite(f) ? f : 0;
    z1[i] = 1 / Math.sqrt(o.A - o.W * o.W * r[i] * r[i]);      // 1 + z
    dLinf[i] = 4 * Math.PI * r[i] * sqrtg * o.E * F[i];
  }
  return { r, F, z1, dLinf };
}

export function segmentLuminosity(seg, x) {
  // ∫ (15/π^4) dL∞ ((1+z)^4 x^4 / F) / (exp((1+z)x/F^{1/4}) - 1) (1/r) dr
  const { r, F, z1, dLinf } = seg;
  let sum = 0, prev = 0;
  for (let i = 0; i < r.length; i++) {
    let v = 0;
    if (F[i] > 0) {
      const arg = z1[i] * x / Math.pow(F[i], 0.25);
      if (arg < 700) v = (15 / Math.PI ** 4) * dLinf[i] * (z1[i] ** 4 * x ** 4 / F[i]) / Math.expm1(arg) / r[i];
    }
    if (i > 0) sum += 0.5 * (v + prev) * (r[i] - r[i - 1]);
    prev = v;
  }
  return sum;
}

export const ROUT = 1e4;
export function spectrumGrid(n = 90) {
  const xs = [];
  for (let i = 0; i < n; i++) xs.push(Math.pow(10, -6 + 8 * i / (n - 1)));
  return xs;
}

export function schwarzschildSpectrum(xs = spectrumGrid(), n = 2500) {
  const seg = discSegment(schwarzschild(), schwarzschildISCO, ROUT, n);
  return xs.map(x => [Math.log10(x), Math.log10(Math.max(segmentLuminosity(seg, x), 1e-300))]);
}

// The matched spacetime as one metric: JMN-1 for r < R_b, Schwarzschild outside.
// A and A' are continuous at R_b, so E, L, Ω are continuous there.
export function matched(M0) {
  const s = jmn(M0), I = s.interior, X = s.exterior, pick = r => (r < s.Rb ? I : X);
  return { Rb: s.Rb, A: r => pick(r).A(r), dA: r => pick(r).dA(r), d2A: r => pick(r).d2A(r), B: r => pick(r).B(r) };
}
// Grid with a node exactly at R_b, where A'' jumps
export function matchedGrid(rin, Rb, rout, n) {
  const a = logGrid(rin, Rb * (1 - 1e-12), n), b = logGrid(Rb, rout, Math.round(n / 2));
  const g = new Float64Array(a.length + b.length); g.set(a); g.set(b, a.length); return g;
}

// One continuous disc (R_b >= 6M, so every orbit from r_in outward is stable):
// zero torque only at the true inner edge r_in; the torque integral runs through R_b.
export function jmnSpectrum(M0, xs = spectrumGrid(), { rin = 1e-10, n = 3000 } = {}) {
  const g = matched(M0);
  const seg = discSegment(g, 0, 0, 0, 1, matchedGrid(rin, g.Rb, ROUT, n));
  return xs.map(x => [Math.log10(x), Math.log10(Math.max(segmentLuminosity(seg, x), 1e-20))]);
}
// Original spectrum.py prescription (separate zero-torque edge at R_b), kept for comparison only
export function jmnSpectrumSplit(M0, xs = spectrumGrid(), { rin = 1e-10, n = 3000 } = {}) {
  const s = jmn(M0);
  const inner = discSegment(s.interior, rin, s.Rb, n), outer = discSegment(s.exterior, s.Rb, ROUT, n);
  return xs.map(x => [Math.log10(x), Math.log10(Math.max(segmentLuminosity(inner, x) + segmentLuminosity(outer, x), 1e-20))]);
}

// Flux profile F(r) for plotting (same segments)
export function jmnFluxProfile(M0, rin = 1e-4, n = 600) {
  const g = matched(M0);
  const a = discSegment(g, 0, 0, 0, 1, matchedGrid(rin, g.Rb, ROUT, n));
  return { r: [...a.r], F: [...a.F] };
}
export function schwarzschildFluxProfile(n = 600) {
  const a = discSegment(schwarzschild(), schwarzschildISCO, ROUT, n);
  return { r: [...a.r], F: [...a.F] };
}

// ---------- shadow / observed intensity (port of JMN-shadow) ----------
// Optically thin, radially free-falling emitter with j ∝ 1/r^2; I_o(b) = ∫ g^3 j A / k^r dr

// tanh–sinh quadrature on [a,b]; robust to integrable endpoint singularities
export function tanhSinh(f, a, b, level = 6) {
  const h = Math.pow(2, -level), c = 0.5 * (a + b), d = 0.5 * (b - a);
  let sum = 0;
  for (let k = -6 / h; k <= 6 / h; k++) {
    const t = k * h;
    const u = 0.5 * Math.PI * Math.sinh(t);
    const ch = Math.cosh(u);
    const x = Math.tanh(u);
    const w = 0.5 * Math.PI * Math.cosh(t) / (ch * ch);
    if (w < 1e-300) continue;
    const xx = c + d * x;
    if (xx <= a || xx >= b) continue;
    const v = f(xx);
    if (isFinite(v)) sum += w * v;
  }
  return sum * h * d;
}

function kr(A, B, r, b) {
  const rad = (A / B) * (1 - A * b * b / (r * r));
  return Math.sqrt(Math.max(rad, 0));
}
function gFactor(A, B, r, b, outgoing) {
  const k = kr(A, B, r, b);
  const s = outgoing ? 1 : -1;
  return 1 / (1 / A + s * k * (B / A) * Math.sqrt(Math.max((1 - A) / (A * B), 0)));
}
export function integrand(g, r, b, outgoing) {
  const A = g.A(r), B = g.B(r);
  const k = kr(A, B, r, b);
  if (k <= 0) return 0;
  return Math.pow(gFactor(A, B, r, b, outgoing), 3) * A / (r * r) / k;
}
// integrate over [a,b] in log r (for ranges that start near r = 0)
export const logInt = (f, a, b, lv) => tanhSinh(s => { const r = Math.exp(s); return f(r) * r; }, Math.log(a), Math.log(b), lv);

// Solve r / sqrt(A(r)) = b by bisection on [lo, hi] (function increasing there)
export function turningPoint(Afun, b, lo, hi) {
  const h = r => r / Math.sqrt(Afun(r)) - b;
  for (let i = 0; i < 200; i++) {
    const m = 0.5 * (lo + hi);
    if (h(m) > 0) hi = m; else lo = m;
  }
  return 0.5 * (lo + hi);
}
export function outerTurningPoint(Afun, b, rph, robs) {
  let hi = Math.max(robs, 2 * b);
  while (hi / Math.sqrt(Afun(hi)) < b) hi *= 2;
  return turningPoint(Afun, b, rph * (1 + 1e-8), hi);
}

export const criticalImpact = () => 3 * Math.sqrt(3) * M;

// Observed intensity at impact parameter b for JMN-1 with any M0 in (0,1)
export function jmnIntensity(M0, b, { robs = 50, rmin = 1e-8, level = 6 } = {}) {
  const s = jmn(M0), I = s.interior, X = s.exterior, Rb = s.Rb;
  if (M0 > thresholds.photonSphere) {
    // Photon sphere at 3M outside R_b (port of intensity.jmn1_intensity)
    const bc = criticalImpact();
    if (b < bc) {
      return logInt(r => integrand(I, r, b, true), rmin, Rb, level)
           + tanhSinh(r => integrand(X, r, b, true), Rb, robs, level);
    }
    const tp = outerTurningPoint(X.A, b, 3 * M, robs);
    return tanhSinh(r => integrand(X, r, b, false), tp, robs, level)
                 + tanhSinh(r => integrand(X, r, b, true), tp, robs, level);
  }
  // No photon sphere: A/r^2 decreases monotonically, so every ray has exactly one
  // turning point and returns to the observer (incoming + outgoing branches).
  const bAtRb = Rb / Math.sqrt(I.A(Rb));
  if (b >= bAtRb) {
    const tp = turningPoint(X.A, b, Rb, Math.max(robs, 2 * b) * 4);
    return tanhSinh(r => integrand(X, r, b, false) + integrand(X, r, b, true), tp, robs, level);
  }
  // turning point inside the JMN interior: r^{1-q/2}/sqrt(a0) = b, analytic
  const a0 = I.A(1);
  const tp = Math.pow(b * Math.sqrt(a0), 1 / (1 - s.q / 2));
  return logInt(r => integrand(I, r, b, false) + integrand(I, r, b, true), tp, Rb, level)
       + tanhSinh(r => integrand(X, r, b, false) + integrand(X, r, b, true), Rb, robs, level);
}

export function schwarzschildIntensity(b, { robs = 50, level = 6 } = {}) {
  const X = schwarzschild(), bc = criticalImpact();
  if (b < bc) return tanhSinh(r => integrand(X, r, b, true), 2 * M * (1 + 1e-8), robs, level);
  const tp = outerTurningPoint(X.A, b, 3 * M, robs);
  return tanhSinh(r => integrand(X, r, b, false) + integrand(X, r, b, true), tp, robs, level);
}

export function intensityProfile(fn, bmax = 15, n = 160) {
  const bs = [], Is = [];
  for (let i = 0; i < n; i++) { const b = 0.02 + (bmax - 0.02) * i / (n - 1); bs.push(b); Is.push(fn(b)); }
  return { b: bs, I: Is };
}
