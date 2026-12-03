// Content: one idea per step. Equations follow Jay Verma Trivedi's handwritten
// derivation (equation numbers in brackets refer to those notes).
import * as V from './visuals.js';
import * as P from './physics.js';

export const CHAPTERS = ['Start', 'The question', 'Equilibrium from collapse', 'The collapse', 'The derivation', 'Exploring JMN-1', 'AGN and quenching'];

// numbers quoted in the text are computed, not typed in
const pc = v => (100 * v).toFixed(1) + '%';
const effS = pc(P.effSchwarzschild()), effK = pc(P.effKerr(1));

// ---------- derivation: one equation per step, with a fading trail ----------
const D = [
  { tag: 'metric', title: 'A spherical, collapsing cloud',
    eq: 'ds^2 = -e^{2\\nu}dt^2 + \\frac{R\'^2}{G}\\,dr^2 + R^2 d\\Omega^2',
    body: '<p>Comoving coordinates: each shell keeps its label $r$ as it falls. $\\nu$, $R$ and $G$ are functions of $t$ and $r$; $R$ is the physical (areal) radius of shell $r$.</p>' },
  { tag: 'matter', title: 'Matter with only tangential pressure',
    eq: '\\begin{gathered} T^t_{\\ t} = -\\rho,\\qquad T^r_{\\ r} = p_r = 0 \\\\[4pt] T^\\theta_{\\ \\theta} = T^\\phi_{\\ \\phi} = p_\\theta \\end{gathered}',
    body: '<p>Energy density $\\rho$, zero radial pressure, tangential pressure $p_\\theta$.</p>' },
  { tag: 'eq. (2) · ★', title: 'No flow between shells',
    eq: 'G^0_{\\ 1} = 0 \\;\\Rightarrow\\; \\dot G = \\frac{2G\\nu\'\\dot R}{R\'}',
    body: '<p>The off-diagonal Einstein equation fixes how $G$ evolves.</p>' },
  { tag: 'eq. (5)', title: 'The mass function',
    eq: 'F = R\\left(1 - G + e^{-2\\nu}\\dot R^2\\right),\\qquad \\rho = \\frac{F\'}{R^2 R\'}',
    body: '<p>$F$ is the Misner–Sharp mass function: $F/2$ is the mass inside shell $r$. The density is its radial derivative.</p>' },
  { tag: 'eq. (7)', title: 'Mass inside each shell is fixed',
    eq: 'p_r = -\\frac{\\dot F}{\\dot R R^2} = 0 \\;\\Rightarrow\\; F = F(r)',
    body: '<p>With no radial pressure, no work is done across shells, so $F$ cannot change in time.</p>' },
  { tag: 'eqs. (8)–(10)', title: 'Pressure shapes the lapse',
    eq: '\\begin{gathered} p_\\theta = \\frac{R\\rho\\,\\nu\'}{2R\'} \\\\[4pt] k \\equiv \\frac{p_\\theta}{\\rho} \\;\\Rightarrow\\; \\nu\' = \\frac{2kR\'}{R} \\end{gathered}',
    body: '<p>Tangential pressure alone determines $\\nu$. With $k=0$ (dust) the lapse would be trivial.</p>' },
  { tag: 'freedom', title: 'Two free choices',
    eq: '\\underbrace{\\rho,\\,p_\\theta,\\,\\nu,\\,G,\\,F,\\,R}_{6\\ \\text{unknowns}} \\;-\\; \\underbrace{4}_{\\text{Einstein eqs.}} \\;=\\; 2',
    body: '<p>We choose the mass function $F(r)$, once and for all, and the pressure $p_\\theta(r,v)$, which must be supplied at all times.</p>' },
  { tag: 'eq. (★★)', title: 'Following the collapse',
    eq: '\\begin{gathered} R = r\\,v(r,t),\\qquad v(r,t_i) = 1 \\\\[4pt] R\'>0,\\qquad F = M(r)\\,r^3 \\end{gathered}',
    body: '<p>The scaling function $v$ starts at 1 and decreases as the cloud contracts. $R\'>0$ forbids shell crossing.</p>' },
  { tag: 'eq. (11)', title: 'Solving for G',
    eq: 'G = b(r)\\,\\exp\\!\\left(4\\!\\int\\!\\frac{k}{v}\\,dv\\right)',
    body: '<p>From ★ with $\\nu\' = 2kR\'/R$: $\\dot G/G = 4k\\dot v/v$.</p>' },
  { tag: 'eq. (12)', title: 'An effective potential',
    eq: '\\dot v^2 + V(r,v) = 0,\\qquad V = -e^{2\\nu}\\left(\\frac{M}{v} + \\frac{G-1}{r^2}\\right)',
    body: '<p>Each shell moves like a particle in a potential. Equilibrium needs $\\dot v = \\ddot v = 0$, i.e. $V = 0$ and $V_{,v} = 0$.</p>' },
  { tag: 'eqs. (16)–(17)', title: 'Equilibrium',
    eq: 'G_e = 1 - \\frac{r^2 M}{v_e},\\qquad (G_{,v})_e = \\frac{M r^2}{v_e^2}',
    body: '<p>As $t\\to\\infty$, $v \\to v_e(r)$: the collapse halts.</p>' },
  { tag: 'eq. (18)', title: 'Equilibrium density',
    eq: '\\rho_e = \\frac{3M + rM\'}{v_e^2\\,(v_e + r v_e\')}',
    body: '<p>Fixed entirely by the mass function and the final profile $v_e$.</p>' },
  { tag: 'eq. (20)', title: 'Equilibrium pressure',
    eq: 'p_{\\theta e} = \\frac{M r^2\\,(3M + rM\')}{4\\,v_e^2\\,(v_e - Mr^2)\\,(v_e + r v_e\')}',
    body: '<p>The tangential pressure needed to hold the configuration up.</p>' },
  { tag: 'eq. (21)', title: 'No trapped surfaces',
    eq: '\\begin{gathered} G_e = \\frac{\\rho_e}{\\rho_e + 4p_{\\theta e}} \\\\[4pt] \\frac{F}{R} = 1 - G_e = \\frac{4p_{\\theta e}}{\\rho_e + 4p_{\\theta e}} < 1 \\end{gathered}',
    body: '<p>For positive $\\rho_e$ and $p_{\\theta e}$, $F/R<1$: the region near the centre is not trapped.</p>' },
  { tag: 'toy model', title: 'A simple choice',
    eq: 'F = M_0 r^3,\\qquad v_e = r^{\\alpha},\\qquad R = r^{1+\\alpha}',
    body: '<p>$\\alpha = 0$ is regular. For $\\alpha>0$, $v_e(0) = 0$: the centre is crushed to a singularity at $r=0$, and by eq. (21) it is not hidden behind a horizon.</p>' },
  { tag: 'toy model', title: 'How the centre behaves', interactive: V.alphaPlot,
    eq: '\\rho_e = \\frac{3M_0}{(1+\\alpha)\\,R^{3\\alpha/(1+\\alpha)}},\\quad p_{\\theta e} = \\frac{3M_0^2\\,R^{\\frac{2-4\\alpha}{1+\\alpha}}}{4(1+\\alpha)\\left(1 - M_0 R^{\\frac{2-\\alpha}{1+\\alpha}}\\right)}',
    body: '<p>$$\\rho_e = \\frac{3M_0}{(1+\\alpha)\\,R^{3\\alpha/(1+\\alpha)}}$$ $$p_{\\theta e} = \\frac{3M_0^2\\,R^{(2-4\\alpha)/(1+\\alpha)}}{4(1+\\alpha)\\left(1 - M_0 R^{(2-\\alpha)/(1+\\alpha)}\\right)}$$</p><p>At the centre $p_{\\theta e}\\to 0$ for $\\alpha<1/2$, tends to a constant at $\\alpha = 1/2$, and diverges for $\\alpha>1/2$.</p>' },
  { tag: 'α = 2', title: 'JMN-1: a linear equation of state',
    eq: '\\rho_e = \\frac{M_0}{R^2},\\qquad p_{\\theta e} = k\\,\\rho_e,\\qquad k = \\frac{M_0}{4(1-M_0)}',
    body: '<p>With $\\alpha=2$, density and pressure both diverge as $R^{-2}$. At the boundary $R_b$ the Misner–Sharp mass is $2M = M_0 R_b$.</p>' },
  { tag: 'conditions', title: 'What keeps it physical', interactive: V.conditions,
    eq: 'M_0 < 1,\\qquad k\\ge -1 \\Leftrightarrow M_0<1 \\ \\text{or}\\ M_0 \\ge \\tfrac43,\\qquad c_\\theta^2 = k < 1 \\Leftrightarrow M_0 < \\tfrac45',
    body: '<ul><li>No event horizon: $M_0<1$.</li><li>Weak energy condition, $k\\ge-1$: holds for $M_0<1$ or $M_0\\ge 4/3$, so it is automatic once $M_0<1$.</li><li>Sound speed $c_\\theta=\\sqrt{k}$ below light speed: $M_0<4/5$.</li></ul>' },
  { tag: 'eq. (10), α = 2', title: 'The lapse',
    eq: '\\begin{gathered} \\nu = 2\\!\\int\\! k\\frac{R\'}{R}dr = 6k\\ln r + \\ln c = \\ln\\!\\left(cR^{2k}\\right) \\\\[4pt] e^{2\\nu} = c^2 R^{\\frac{M_0}{1-M_0}} \\equiv C\\,R^{\\frac{M_0}{1-M_0}} \\end{gathered}',
    body: '<p>For $\\alpha = 2$, $R = r^3$ so $R\'/R = 3/r$. Here $e^{2\\nu} = c^2R^{M_0/(1-M_0)}$, and $c^2$ is absorbed into the constant $C$.</p>' },
  { tag: 'matching', title: 'Join to the outside',
    eq: 'C\\,R_b^{\\frac{M_0}{1-M_0}} = 1 - \\frac{2M}{R_b} = 1 - M_0',
    body: '<p>Interior: $ds^2 = -C R^{M_0/(1-M_0)}dt^2 + \\frac{dR^2}{1-M_0} + R^2 d\\Omega^2$. Outside $R_b$ is Schwarzschild with $2M = M_0R_b$; continuity of $g_{tt}$ fixes $C$.</p>' },
  { tag: 'eq. (24)', title: 'The JMN-1 spacetime', interactive: V.metricMatch,
    eq: 'ds^2 = -(1-M_0)\\left(\\frac{R}{R_b}\\right)^{\\frac{M_0}{1-M_0}}dt^2 + \\frac{dR^2}{1-M_0} + R^2 d\\Omega^2',
    body: '<p>$$ds^2 = -(1-M_0)\\left(\\frac{R}{R_b}\\right)^{\\frac{M_0}{1-M_0}}dt^2 + \\frac{dR^2}{1-M_0} + R^2 d\\Omega^2$$</p><p>for $R<R_b$, Schwarzschild outside. Both metric functions meet continuously at $R_b$.</p>' },
];

function eqVisual(i) {
  return (host, ctx) => {
    const d = D[i];
    if (d.interactive) return d.interactive(host, ctx);
    const wrap = document.createElement('div'); wrap.className = 'eqstage';
    const trail = D.slice(Math.max(0, i - 3), i).map(p => `<div>${ctx.tex('$' + p.eq + '$')}</div>`).join('');
    wrap.innerHTML = `<div class="trail" aria-hidden="true">${trail}</div><div class="tag">${d.tag}</div><div class="now fadein">${ctx.tex('$$' + d.eq + '$$')}</div>`;
    host.appendChild(wrap);
  };
}

export const STEPS = [
  // 0 · start
  { ch: 0, id: 'start', dark: true, visual: V.hero,
    title: 'A naked singularity, born from collapse',
    body: '<p>The Joshi–Malafarina–Narayan spacetime, JMN-1, is an equilibrium that gravitational collapse can settle into. At its centre is a singularity with no event horizon around it.</p><p>This explainer builds it step by step, then asks what it would look like, and what it could do to a galaxy.</p>' },
  { ch: 0, id: 'how', dark: true, visual: V.galaxy,
    title: 'How to read this',
    body: '<p>One idea per step. Use the arrow keys, the buttons, or swipe. Every slider recomputes its curves live from the equations.</p><p class="note">Conventions throughout: $G=c=1$; signature $(-,+,+,+)$; $M$ is the total mass seen from outside; a dot is $\\partial_t$ and a prime is $\\partial_r$ in comoving coordinates.</p>' },

  // 1 · the question
  { ch: 1, id: 'question', visual: V.trio,
    title: 'A question about equilibrium',
    body: '<p>In 2011 Pankaj Joshi, Daniele Malafarina and Ramesh Narayan posed a question in <i>Classical and Quantum Gravity</i>:</p><blockquote>“a question of much physical interest is if and under what conditions can we have equilibrium configurations that originate from dynamical gravitational collapse within general relativity.”<cite>Joshi, Malafarina &amp; Narayan, CQG 28, 235018 (2011)</cite></blockquote>' },
  { ch: 1, id: 'answer', dark: true, visual: V.galaxy,
    title: 'Their answer',
    body: '<blockquote>“We show that the equilibrium geometries generated by this method form a subset of static solutions to the Einstein equations, and that they can either be regular or develop a naked singularity at the center.”<cite>Abstract, CQG 28, 235018 (2011)</cite></blockquote>' },
  { ch: 1, id: 'why', dark: true, visual: V.hero,
    title: 'Why astronomers should care',
    body: '<blockquote>“if an accretion disk is present around such a naked singularity it could be observationally distinguished from a disk around a black hole.”<cite>Abstract, CQG 28, 235018 (2011)</cite></blockquote><p>The ultra-compact objects at galactic centres are exactly where such discs live.</p>' },

  // 2 · equilibrium from collapse
  { ch: 2, id: 'equilibria', visual: V.starform,
    title: 'Equilibria come from collapse',
    body: '<p>Almost everything we see is an equilibrium that formed through gravitational collapse. A cloud falls inward until pressure balances gravity.</p><blockquote>“planets, stars, galaxies, all of which form via gravitational collapse”<cite>JMN, CQG 28, 235018 (2011)</cite></blockquote>' },
  { ch: 2, id: 'idea', visual: V.tangential,
    title: 'The JMN idea',
    body: '<p>Do the same in general relativity: follow a collapsing cloud until it stops, and read off the equilibrium.</p><p>The matter has no radial pressure. Tangential pressure $p_\\theta$ alone holds each shell up, like particles circling in every plane.</p>' },
  { ch: 2, id: 'surprise', dark: true, visual: V.naked,
    title: 'The surprise',
    body: '<p>The equilibrium has a singularity at its centre, and no event horizon forms around it.</p><p>It is <b>naked</b>: light from arbitrarily close to the singularity can reach a distant observer.</p>' },

  // 3 · the collapse
  { ch: 3, id: 'overdensity', dark: true, visual: V.perturb,
    title: 'A small overdensity',
    body: '<p>Perturbations in the early universe make some regions slightly denser than their surroundings. Gravity takes over, and the region collapses.</p>' },
  { ch: 3, id: 'slowing', visual: V.collapse,
    title: 'The collapse slows down',
    body: '<p>Each shell falls more and more slowly. True equilibrium, $\\dot R = 0$, is reached only as comoving time $t \\to \\infty$.</p>' },
  { ch: 3, id: 'late', visual: (h, c) => V.zones(h, c, 0.3),
    title: 'The cloud at late times',
    body: '<p>At large $t$ the cloud is quasi-static: $\\dot R$ is tiny. There is an ultra-compact, ultra-dense central region, but no singularity yet.</p><p>Around it lies JMN matter, matched at the boundary $R_b$ to Schwarzschild vacuum.</p>' },
  { ch: 3, id: 'why-jmn', visual: (h, c) => V.zones(h, c, 0.97),
    title: 'Why JMN-1 describes it',
    body: '<p>Because the cloud is so nearly static, the equilibrium JMN-1 metric describes it at large $t$. The singularity itself appears only in the limit $t\\to\\infty$.</p>' },

  // 4 · derivation
  { ch: 4, id: 'derivation', visual: (h, c) => V.choice(h, c, { yes: 'd1', no: 'regimes', count: D.length }),
    title: 'Read the derivation?',
    body: `<p>The next ${D.length} steps derive JMN-1 from gravitational collapse, one equation at a time, following the handwritten notes.</p><p>Read them, or skip straight to the physics.</p>` },
  ...D.map((d, i) => ({ ch: 4, id: 'd' + (i + 1), title: d.title, body: d.body, visual: eqVisual(i) })),

  // 5 · exploring
  { ch: 5, id: 'regimes', visual: V.regimes,
    title: 'One number: $M_0$',
    body: '<p>Inside $R_b$ the JMN-1 metric is $$ds^2 = -(1-M_0)\\left(\\tfrac{R}{R_b}\\right)^{\\frac{M_0}{1-M_0}}dt^2 + \\tfrac{dR^2}{1-M_0} + R^2 d\\Omega^2,$$ Schwarzschild outside. $M_0 = 2M/R_b$ measures compactness.</p><ul><li>$M_0<1$: no horizon.</li><li>$M_0<2/3$: no photon sphere ($R_b>3M$).</li><li>$M_0\\le1/3$: $R_b\\ge 6M$, a single continuous disc. This is the case we follow for discs.</li></ul>' },
  { ch: 5, id: 'orbits', dark: true, visual: V.orbits,
    title: 'Orbits all the way in',
    body: '<p>Inside $R_b$, circular orbits are stable at every radius, down to the centre. Around a Schwarzschild black hole of the same mass the disc must end at $6M$.</p><p>Outside $R_b$ the two spacetimes are identical.</p>' },
  { ch: 5, id: 'efficiency', visual: V.efficiency,
    title: 'Radiative efficiency',
    body: `<p>Gas spirals inward through circular orbits, radiating a fraction $\\eta = 1-E(r_{\\rm in})$ of its rest mass.</p><ul><li>Schwarzschild, edge at $6M$: ${effS}.</li><li>Kerr, maximal spin: up to ${effK}.</li><li>JMN-1: $E\\to0$ as $r_{\\rm in}\\to0$, so $\\eta\\to100\\%$ in principle.</li></ul>` },
  { ch: 5, id: 'spectrum', visual: V.spectrum,
    title: 'What the disc looks like',
    body: '<p>Outside $R_b$ the discs agree. The JMN-1 disc adds hotter emission from deep inside $R_b$, where a black hole has no disc at all, so its spectrum is brighter and extends to higher frequencies.</p><p class="note">Novikov–Thorne thin disc; $T_*$ as in Joshi, Malafarina &amp; Narayan, CQG 31, 015002 (2014).</p>' },
  { ch: 5, id: 'shadow', dark: true, visual: V.shadowA,
    title: 'A shadow, when $M_0 > 2/3$',
    body: '<p>Now $R_b<3M$, so the photon sphere lies in the Schwarzschild exterior. The shadow is the same as a black hole’s, with radius $3\\sqrt3\\,M$.</p><p class="note">Optically thin gas falling radially, emissivity $\\propto 1/r^2$, observer at $50M$.</p>' },
  { ch: 5, id: 'full-moon', dark: true, visual: V.shadowB,
    title: 'No shadow, when $M_0 < 2/3$',
    body: '<p>With no photon sphere, every ray turns around and comes back out. The centre stays bright: a full-moon image instead of a shadow.</p><p class="note">Same gas model. See Shaikh, Kocherlakota, Narayan &amp; Joshi, MNRAS 482, 52 (2019).</p>' },

  // 6 · AGN and quenching
  { ch: 6, id: 'jwst', dark: true, visual: V.jwst,
    title: 'Galaxies that stopped early',
    body: '<p>JWST has now found well over a hundred massive galaxies that had already stopped forming stars at redshift $z>3$.</p><p class="note">First reported by <a href="https://arxiv.org/abs/2208.00986">Carnall et al. 2023</a>. Large samples: <a href="https://arxiv.org/abs/2604.05022">PANORAMIC, Ji et al. 2026</a> (101 high-confidence candidates at $z\\gtrsim3$); <a href="https://arxiv.org/abs/2512.14881">COSMOS-Web, Binh et al. 2025</a> (171 at $3\\le z<5$).</p>' },
  { ch: 6, id: 'outflow', dark: true, visual: V.outflow,
    title: 'Quenching needs a sustained engine',
    body: '<p>Shutting star formation down, and keeping it down, needs a powerful outflow sustained over long times.</p>' },
  { ch: 6, id: 'rising', dark: true, visual: V.quench,
    title: 'An efficiency that rises with time',
    body: '<p>In the quasi-static JMN picture the collapse keeps slowing and the ultra-dense core keeps shrinking. The disc creeps inward and its efficiency climbs toward 100%: a sustained, strengthening outflow.</p><p class="note">η at each inner edge is computed with the JMN-1 metric, the late-time description. The time axis is schematic.</p>' },
  { ch: 6, id: 'paper', dark: true, visual: V.galaxy,
    title: 'The paper',
    body: '<blockquote>“We propose models of Astrophysical Black holes (ABHs) without event horizons (EHs), as a more viable explanation for the long-term quenching phenomenon in galaxies.”<cite>J. Verma Trivedi, P. S. Joshi, G. Krishna, P. L. Biermann, <a href="https://doi.org/10.1016/j.jheap.2026.100597">J. High Energy Astrophys. 53, 100597 (2026)</a> · <a href="https://arxiv.org/abs/2501.00899">arXiv:2501.00899</a></cite></blockquote>' },
  { ch: 6, id: 'next', dark: true, visual: V.hero,
    title: 'Next: is JMN-1 realistic?',
    body: '<p>JMN-1 starts from a perfectly uniform cloud, $\\rho = 3M_0$. A real overdensity should be smooth. The generalized JMN models test whether that matters.</p><p class="note"><a href="https://doi.org/10.1103/n7v4-qc7x">Trivedi &amp; Joshi, Phys. Rev. D 114, 064065 (2026)</a>. Code: <a href="https://github.com/jayvermatrivedi/jmn-accretion-disk">jmn-accretion-disk</a>, <a href="https://github.com/jayvermatrivedi/JMN-shadow">JMN-shadow</a>.</p>' },
];
