// Generalized JMN (GJMN) physics, computed live in the browser.
// Trivedi & Joshi, Phys. Rev. D 114, 064065 (2026); equation numbers refer to that paper.
// Units: G = c = 1, total mass M = 1.  Mass function F(r) = (M0 + Mn r^n) r^3, v_e = r^2, R = r^3.
// Ported from Jay Verma Trivedi's Colab (spectrum) and Mathematica (shadow) notebooks.
import * as P from '../../js/physics.js';

export const M = P.M;

// ---------- the model ----------
// Total mass at the boundary: 2M = M0 Rb + Mn Rb^{(n+3)/3}   (Sec. III)
export const m0Of = (Rb, Mn, n = 2) => (2 * M - Mn * Math.pow(Rb, (n + 3) / 3)) / Rb;
export function rbOf(M0, Mn, n = 2) {            // solve 2M = M0 Rb + Mn Rb^{(n+3)/3} for Rb
  const f = R => M0 * R + Mn * Math.pow(R, (n + 3) / 3) - 2 * M;
  let lo = 1e-6, hi = 2 * M / M0;                // f(hi) <= 0 for Mn <= 0
  if (f(hi) > 0) hi = 2 * M / M0;
  while (f(hi) < 0) { hi *= 1.5; if (hi > 1e6) return NaN; }
  for (let i = 0; i < 200; i++) { const m = 0.5 * (lo + hi); if (f(m) > 0) hi = m; else lo = m; }
  return 0.5 * (lo + hi);
}

// Initial density (t = t_i, R = r): ρ_i = F'/r^2 = 3M0 + (3+n) Mn r^n, on 0 ≤ r ≤ r_b = Rb^{1/3}
export const rhoInitial = (M0, Mn, n, r) => 3 * M0 + (3 + n) * Mn * Math.pow(r, n);
// Equilibrium density (eq. 18 with v_e = r^2), in the physical radius R = r^3:
// ρ_e = (3M0 + (3+n) Mn R^{n/3}) / (3 R^2)
export const rhoEq = (M0, Mn, n, R) => (3 * M0 + (3 + n) * Mn * Math.pow(R, n / 3)) / (3 * R * R);
// M(R) ≡ F/r^3 = M0 + Mn R^{n/3};  k = p_θe/ρ_e = M / (4(1 − M))
export const mOf = (M0, Mn, n, R) => M0 + Mn * Math.pow(R, n / 3);
export const kOf = (M0, Mn, n, R) => { const m = mOf(M0, Mn, n, R); return m / (4 * (1 - m)); };

// Physical conditions (Sec. III), checked on the whole interior 0 < R ≤ Rb.
// With Mn < 0, M(R) is largest at the centre and ρ is smallest at the boundary.
export function conditions(M0, Mn, n, Rb) {
  const mC = M0, rhoB = 3 * M0 + (3 + n) * Mn * Math.pow(Rb, n / 3);
  return {
    noHorizon: mC < 1,               // M0 + Mn R^{n/3} < 1 for all R
    wec: mC <= 4 / 3 && rhoB > 0,    // k ≥ −1 and ρ > 0 everywhere
    causal: mC < 4 / 5,              // c_θ^2 = k < 1 everywhere
    density: rhoB > 0,
  };
}
export const allowed = (M0, Mn, n, Rb) => { const c = conditions(M0, Mn, n, Rb); return Mn <= 0 && c.noHorizon && c.wec && c.causal; };
// Most negative Mn allowed at a given Rb (n, M fixed):
//   ρ > 0 at the edge:   Mn > −6M / (n Rb^{(n+3)/3})
//   c_θ < 1 at the centre (M0 < 4/5):  Mn > −(4/5 − 2M/Rb) / Rb^{n/3}
export function mnMin(Rb, n = 2) {
  const dens = -6 * M / (n * Math.pow(Rb, (n + 3) / 3));
  const caus = -(0.8 - 2 * M / Rb) / Math.pow(Rb, n / 3);
  return Math.max(dens, caus);
}
// Bound as printed in the paper, eq. (25), for comparison
export const mnMinPaper = (Rb, n = 2) => -6 * M / ((3 + n) * Math.pow(Rb, n + 1) - 3 * Math.pow(Rb, (n + 3) / 3));

// ---------- metric, eq. (23) ----------
// ds^2 = −A dt^2 + B dR^2 + R^2 dΩ^2,   B = 1/(1 − M0 − Mn R^{n/3})
// A = [ (1−M0−Mn Rb^{n/3})^{(3+n(1−M0))/3} / (1−M0−Mn R^{n/3}) · (R/Rb)^{n M0/3} ]^{3/(n(1−M0))}
export function gjmn(M0, Mn, n = 2, Rb = rbOf(M0, Mn, n)) {
  const a = 1 - M0, X = 1 - M0 - Mn * Math.pow(Rb, n / 3), p = 3 / (n * a);
  const lnA = R => (1 + p) * Math.log(X) - p * Math.log(1 - M0 - Mn * Math.pow(R, n / 3)) + (M0 / a) * Math.log(R / Rb);
  // d lnA/dR = (M0 + u/Y)/(aR),  u = Mn R^{n/3}, Y = 1 − M0 − u
  const dl = R => { const u = Mn * Math.pow(R, n / 3), Y = 1 - M0 - u; return (M0 + u / Y) / (a * R); };
  const ddl = R => { const u = Mn * Math.pow(R, n / 3), Y = 1 - M0 - u; return -(M0 + u / Y) / (a * R * R) + (n / 3) * u / (R * R * Y * Y); };
  const interior = {
    A: R => Math.exp(lnA(R)),
    dA: R => Math.exp(lnA(R)) * dl(R),
    d2A: R => Math.exp(lnA(R)) * (dl(R) ** 2 + ddl(R)),
    B: R => 1 / (1 - M0 - Mn * Math.pow(R, n / 3)),
  };
  return { M0, Mn, n, Rb, interior, exterior: P.schwarzschild() };
}
// JMN-1 with the same boundary radius (Mn = 0, M0 = 2M/Rb)
export const jmnSameRb = Rb => gjmn(2 * M / Rb, 0, 2, Rb);

export function matched(s) {
  const I = s.interior, X = s.exterior, pick = r => (r < s.Rb ? I : X);
  return { Rb: s.Rb, A: r => pick(r).A(r), dA: r => pick(r).dA(r), d2A: r => pick(r).d2A(r), B: r => pick(r).B(r) };
}

// Effective potential for photons, U_eff = A/r^2 (eq. 30)
export const uEff = (s, r) => matched(s).A(r) / (r * r);

// Outgoing radial null rays, dR/dt = sqrt(A/B) (cf. eq. 27); near R = 0, dR/dt ∝ R^{M0/(2(1−M0))}
export const nullSpeed = (s, R) => { const g = matched(s); return Math.sqrt(g.A(R) / g.B(R)); };

// Kretschmann scalar, eq. (28)
export function kretschmann(M0, Mn, n, R) {
  const x = Math.pow(R, n / 3);
  return (297 * M0 ** 4 - 18 * M0 ** 3 * (30 + Mn * (-66 + n) * x) + 3 * M0 ** 2 * (84 + 4 * Mn * (-135 + 4 * n) * x + 3 * Mn ** 2 * (198 - 6 * n + n * n) * x * x)
    + Mn ** 2 * x * x * (-6 * n * (4 - 8 * Mn * x + 3 * Mn ** 2 * x * x) + n * n * (12 - 20 * Mn * x + 9 * Mn ** 2 * x * x) + 9 * (28 - 60 * Mn * x + 33 * Mn ** 2 * x * x))
    + 2 * M0 * Mn * x * (Mn * n * n * x * (-10 + 9 * Mn * x) - 3 * n * (4 - 16 * Mn * x + 9 * Mn ** 2 * x * x) + 18 * (14 - 45 * Mn * x + 33 * Mn ** 2 * x * x)))
    / (36 * R ** 4 * (-1 + M0 + Mn * x) ** 2);
}

// ---------- accretion disc (eqs. 41–46) ----------
// One continuous Novikov–Thorne disc (Rb ≥ 6M): zero torque only at r_in, integral runs through Rb.
export function spectrum(s, xs = P.spectrumGrid(), { rin = 1e-10, n = 3000 } = {}) {
  const g = matched(s);
  const seg = P.discSegment(g, 0, 0, 0, 1, P.matchedGrid(rin, s.Rb, P.ROUT, n));
  return xs.map(x => [Math.log10(x), Math.log10(Math.max(P.segmentLuminosity(seg, x), 1e-20))]);
}
// The notebook's prescription (separate zero-torque edge at Rb), for validation only
export function spectrumSplit(s, xs = P.spectrumGrid(), { rin = 1e-10, n = 3000 } = {}) {
  const inner = P.discSegment(s.interior, rin, s.Rb, n), outer = P.discSegment(s.exterior, s.Rb, P.ROUT, n);
  return xs.map(x => [Math.log10(x), Math.log10(Math.max(P.segmentLuminosity(inner, x) + P.segmentLuminosity(outer, x), 1e-20))]);
}
export const orbitAt = (s, r) => P.orbit(r < s.Rb ? s.interior : s.exterior, r);

// ---------- shadow (eqs. 34–40) ----------
// Optically thin gas in radial free fall, j ∝ 1/r^2, observer at r_obs = 50M (as in the notebook).
export function intensity(s, b, { robs = 50, rmin = 1e-8, level = 6 } = {}) {
  const I = s.interior, X = s.exterior, Rb = s.Rb, bc = P.criticalImpact();
  if (Rb < 3 * M) {
    // photon sphere at 3M in the Schwarzschild exterior
    if (b < bc) return P.logInt(r => P.integrand(I, r, b, true), rmin, Rb, level)
                     + P.tanhSinh(r => P.integrand(X, r, b, true), Rb, robs, level);
    const tp = P.outerTurningPoint(X.A, b, 3 * M, robs);
    return P.tanhSinh(r => P.integrand(X, r, b, false), tp, robs, level) + P.tanhSinh(r => P.integrand(X, r, b, true), tp, robs, level);
  }
  // no photon sphere: one turning point per ray, found numerically (r/√A increases with r)
  const both = (g, r) => P.integrand(g, r, b, false) + P.integrand(g, r, b, true);
  const bAtRb = Rb / Math.sqrt(I.A(Rb));
  if (b >= bAtRb) {
    const tp = P.turningPoint(X.A, b, Rb, Math.max(robs, 2 * b) * 4);
    return P.tanhSinh(r => both(X, r), tp, robs, level);
  }
  const tp = P.turningPoint(I.A, b, 1e-12, Rb);
  return P.logInt(r => both(I, r), tp, Rb, level) + P.tanhSinh(r => both(X, r), Rb, robs, level);
}

// Circular orbits reach the centre only if 2A − A'R > 0 there (eq. 41); near R = 0,
// A ∝ R^{M0/(1−M0)}, so this needs M0 < 2/3. Lowest Mn keeping a continuous disc at Rb ≥ 6M:
export const mnMinDisc = (Rb, n = 2) => Math.max(mnMin(Rb, n), -(2 / 3 - 2 * M / Rb) / Math.pow(Rb, n / 3));
// Outgoing radial null ray, eq. (27) written as √(−g_tt/g_RR) from eq. (23):
// coordinate time to travel from R0 to R1 (finite as R0 → 0 only for M0 < 2/3)
export function lightTime(s, R0, R1, N = 400) {
  const g = s.interior, a = Math.log(R0), b = Math.log(R1); let t = 0;
  for (let i = 0; i < N; i++) { const u = a + (b - a) * (i + 0.5) / N, R = Math.exp(u); t += R / Math.sqrt(g.A(R) / g.B(R)) * (b - a) / N; }
  // analytic tail from 0 to R0, where dR/dt ≈ v(R0) (R/R0)^p, p = M0/(2(1 − M0))
  const p = s.M0 / (2 * (1 - s.M0));
  return p < 1 ? t + R0 / (Math.sqrt(g.A(R0) / g.B(R0)) * (1 - p)) : Infinity;
}
