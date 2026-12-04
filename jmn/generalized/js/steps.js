// Generalized JMN: one idea per step. Physics and notation follow
// Trivedi & Joshi, Phys. Rev. D 114, 064065 (2026); equation numbers refer to the paper.
import * as V0 from '../../js/visuals.js';
import * as V from './visuals.js';

export const CHAPTERS = ['The idea', 'Context', 'Mass function', 'Derivation', 'Conditions', 'Singularity', 'Shadow', 'Disc', 'Conclusion'];

// an equation with the previous ones fading above it (same look as the JMN-1 derivation)
// Equation card: the current equation, preceded by up to two short earlier ones.
// The current equation shrinks to fit the card width (never below 45%).
function renderEq(host, ctx, list, i) {
  const d = list[i];
  const wrap = document.createElement('div'); wrap.className = 'eqstage';
  const trail = list.slice(Math.max(0, i - 2), i).filter(p => p.eq && p.eq.length < 140)
    .map(p => `<div>${ctx.tex('$' + p.eq + '$')}</div>`).join('');
  wrap.innerHTML = `<div class="trail" aria-hidden="true">${trail}</div><div class="tag">${d.tag}</div><div class="now fadein">${ctx.tex('$$' + d.eq + '$$')}</div>`;
  host.appendChild(wrap);
  const now = wrap.querySelector('.now');
  let lastW = -1;
  const fit = force => {
    if (force !== true && wrap.clientWidth === lastW) return;
    lastW = wrap.clientWidth;
    now.style.fontSize = '';
    const base = parseFloat(getComputedStyle(now).fontSize);
    for (let pass = 0; pass < 6; pass++) {
      const k = now.querySelector('.katex-display > .katex') || now;
      const r = Math.min(now.clientWidth / k.scrollWidth, (wrap.clientHeight * 0.75) / now.scrollHeight);
      if (r >= 1) break;
      const cur = parseFloat(getComputedStyle(now).fontSize);
      now.style.fontSize = Math.max(base * 0.45, cur * r * 0.98) + 'px';
    }
  };
  requestAnimationFrame(() => fit(true));
  document.fonts.ready.then(() => fit(true));   // KaTeX fonts change the width once loaded
  new ResizeObserver(() => fit()).observe(wrap);
}
function eqStage(list, i) { return (host, ctx) => renderEq(host, ctx, list, i); }

// chapter 1 equations
const E1 = [
  { tag: 'eq. (9)', eq: 'P_r = -\\frac{\\dot F}{R^2\\dot R} = 0 \\;\\Rightarrow\\; F = F(r)' },
  { tag: 'eq. (7), at the initial time', eq: '\\rho = \\frac{F\'}{R^2R\'} \\;\\xrightarrow{\\;R\\,=\\,r\\;}\\; \\rho_i = \\frac{F\'}{r^2}' },
  { tag: 'eq. (20)', eq: '\\rho_i = 3M_0 \\;\\Rightarrow\\; F(r) = M_0 r^3' },
  { tag: 'eq. (21)', eq: 'F(r) = (M_0 + M_n r^n)\\,r^3' },
  { tag: 'Sec. III', eq: '\\begin{gathered} F(r) = \\Big(\\sum_{i=0}^{n} M_i r^i\\Big) r^3 \\\\[2pt] \\downarrow \\\\[2pt] F(r) = (M_0 + M_n r^n)\\,r^3 \\end{gathered}' },
];


// chapter 2: the GJMN equilibrium, one equation per step (paper Secs. II–III; notes pp. 10–14)
const D2 = [
  { tag: 'eqs. (20)–(21)', title: 'Only the mass function changes',
    eq: 'F(r) = (M_0 + M_n r^n)\\,r^3,\\qquad v_e = r^2 \;\\Rightarrow\; R = r^3',
    body: '<p>Keep JMN-1’s equilibrium profile $v_e = r^2$. Then $R = r\\,v_e = r^3$, so $r^n = R^{n/3}$ and</p><div class="eq">$$F = M_0R + M_nR^{(n+3)/3}.$$</div>' },
  { tag: 'eq. (15)', title: 'The mass per unit volume',
    eq: 'F = r^3 M(r) \;\\Rightarrow\; M(r) = M_0 + M_n r^n',
    body: '<p>The equilibrium equations use $M = F/r^3$. For JMN-1 it is the constant $M_0$; now it falls off with $r$.</p>' },
  { tag: 'eq. (18)', title: 'Equilibrium density',
    eq: '\\rho_e = \\frac{3M + rM\'}{v_e^2(v_e + rv_e\')} = \\frac{3M_0 + (3+n)M_n r^n}{3r^6}',
    body: '<p>With $v_e = r^2$, $v_e^2(v_e + rv_e\') = 3r^6$. In the physical radius,</p><div class="eq">$$\\rho_e = \\frac{3M_0 + (3+n)M_nR^{n/3}}{3R^2}.$$</div><p>$M_n = 0$ gives JMN-1’s $M_0/R^2$.</p>' },
  { tag: 'eq. (18)', title: 'Equilibrium pressure',
    eq: 'p_{\\theta e} = \\frac{1}{4}\\frac{r^2M(3M + rM\')}{v_e^2(v_e + rv_e\')(v_e - r^2M)} = \\frac{M\\,\\big(3M_0 + (3+n)M_n r^n\\big)}{12\\,r^6\\,(1 - M_0 - M_n r^n)}',
    body: '<p>The tangential pressure that holds each shell in place at the end of the collapse.</p>' },
  { tag: 'eq. (12)', title: 'An equation of state that varies',
    eq: 'k = \\frac{p_{\\theta e}}{\\rho_e} = \\frac{M}{4(1-M)} = \\frac{M_0 + M_nR^{n/3}}{4\\,(1 - M_0 - M_nR^{n/3})}',
    body: '<p>For JMN-1, $k$ is one constant. Now it changes with radius, because $M$ does.</p>' },
  { tag: 'eq. (22)', title: 'The lapse integral',
    eq: '\\begin{gathered} \\int\\frac{p_{\\theta e}R_e\'}{\\rho_eR_e}\\,d\\tilde r = \\frac{3}{4n(1-M_0)}\\Big[M_0\\ln r^n - \\ln(-1 + M_0 + M_nr^n)\\Big] + \\text{const} \\\\[4pt] = \\frac14\\ln\\left(\\frac{c\\,r^{nM_0}}{-1 + M_0 + M_nr^n}\\right)^{\\frac{3}{n(1-M_0)}} \\end{gathered}',
    body: '<p>With $R\'/R = 3/r$ the integrand is $3M/(4(1-M)\\,r)$, which splits into partial fractions in $r^n$. $c$ is an integration constant.</p>' },
  { tag: 'eq. (19)', title: 'The time part of the metric',
    eq: '-g_{tt} = e^{4\\int\\frac{p_{\\theta e}R_e\'}{\\rho_eR_e}d\\tilde r} = \\left(\\frac{c\\,R^{nM_0/3}}{-1 + M_0 + M_nR^{n/3}}\\right)^{\\frac{3}{n(1-M_0)}}',
    body: '<p>Exponentiate eq. (22) and write $r = R^{1/3}$.</p>' },
  { tag: 'eq. (19)', title: 'The radial part of the metric',
    eq: 'g_{RR}\\,dR^2 = \\frac{R_e\'^2(\\rho_e + 4p_{\\theta e})}{\\rho_e}\\,dr^2 = (1 + 4k)\\,dR^2 = \\frac{dR^2}{1 - M_0 - M_nR^{n/3}}',
    body: '<p>$R_e\'\\,dr = dR$, and $1 + 4k = 1/(1-M)$.</p>' },
  { tag: 'matching', title: 'Join to the outside',
    eq: '\\begin{gathered} 2\\mathbf{M} = M_0R_b + M_nR_b^{(n+3)/3} \\\\[4pt] c = -\\frac{(1 - M_0 - M_nR_b^{n/3})^{\\frac{3+n(1-M_0)}{3}}}{R_b^{nM_0/3}} \\end{gathered}',
    body: '<p>Outside $R_b$ is Schwarzschild, whose mass $\\mathbf{M}$ equals the Misner–Sharp mass at the boundary. Requiring $-g_{tt} = 1 - 2\\mathbf{M}/R_b$ there fixes $c$.</p>' },
  { tag: 'eq. (23)', title: 'The GJMN spacetime', interactive: V.metricMatch,
    eq: 'ds_e^2 = -\\left(\\frac{(1 - M_0 - M_nR_b^{n/3})^{\\frac{3+n(1-M_0)}{3}}}{1 - M_0 - M_nR^{n/3}}\\left(\\frac{R}{R_b}\\right)^{\\frac{nM_0}{3}}\\right)^{\\frac{3}{n(1-M_0)}}dt^2 + \\frac{dR^2}{1 - M_0 - M_nR^{n/3}} + R^2d\\Omega^2',
    body: '<div class="eq" style="font-size:clamp(.62em, 2.6vw, .82em)">$$ds_e^2 = -\\left(\\frac{(1 - M_0 - M_nR_b^{n/3})^{\\frac{3+n(1-M_0)}{3}}}{1 - M_0 - M_nR^{n/3}}\\left(\\frac{R}{R_b}\\right)^{\\frac{nM_0}{3}}\\right)^{\\frac{3}{n(1-M_0)}}dt^2$$ $$+\\ \\frac{dR^2}{1 - M_0 - M_nR^{n/3}} + R^2d\\Omega^2$$</div><p>A two-parameter family, $(M_0, M_n)$, for $R<R_b$. Both metric functions and the slope of $g_{tt}$ meet Schwarzschild continuously at $R_b$.</p>' },
  { tag: 'eq. (24)', title: 'Schwarzschild outside',
    eq: '\\begin{gathered} ds^2 = -\\left(1 - \\frac{M_0R_b + M_nR_b^{(n+3)/3}}{R}\\right)dt^2 \\\\[4pt] + \\left(1 - \\frac{M_0R_b + M_nR_b^{(n+3)/3}}{R}\\right)^{-1}dR^2 + R^2d\\Omega^2 \\end{gathered}',
    body: '<p>For $R > R_b$: vacuum, with total mass $\\mathbf{M}$. From outside, GJMN and JMN-1 with the same mass look identical down to $R_b$.</p>' },
  { tag: 'check', title: 'Setting Mₙ = 0 gives back JMN-1',
    eq: '\\begin{gathered} M_n = 0: \\\\[2pt] -g_{tt} = \\left(\\frac{(1-M_0)^{\\frac{3+n(1-M_0)}{3}}}{1-M_0}\\left(\\frac{R}{R_b}\\right)^{\\frac{nM_0}{3}}\\right)^{\\frac{3}{n(1-M_0)}} \\\\[4pt] = (1-M_0)\\left(\\frac{R}{R_b}\\right)^{\\frac{M_0}{1-M_0}} \\end{gathered}',
    body: '<p>The powers of $(1-M_0)$ combine to exactly one, and $g_{RR} = 1/(1-M_0)$: the JMN-1 metric, for any $n$.</p>' },
];
function eqVisual2(i) {
  return (host, ctx) => (D2[i].interactive ? D2[i].interactive(host, ctx) : renderEq(host, ctx, D2, i));
}

const PAPER = '<a href="https://doi.org/10.1103/n7v4-qc7x">Trivedi &amp; Joshi, Phys. Rev. D 114, 064065 (2026)</a> · <a href="https://arxiv.org/abs/2603.20676">arXiv:2603.20676</a>';

export const STEPS = [
  // 0 · the idea (paper, Sec. I)
  { ch: 0, id: 'seeds', dark: true, visual: V.seeds,
    title: 'Where galaxies and AGN come from',
    body: '<p>Galaxies, and the active galactic nuclei (AGN) at their centres, form from the gravitational collapse of overdense regions in the early universe, whose initial perturbations are encoded in the cosmic microwave background.</p><p>How such a region collapses depends crucially on how its matter is distributed.</p><p class="note">Mo, van den Bosch &amp; White, <i>Galaxy Formation and Evolution</i> (2010).</p>' },
  { ch: 0, id: 'idealized', visual: V.peakProfile,
    title: 'A uniform cloud is an idealization',
    body: '<p>The JMN collapse assumes the overdense cloud starts homogeneous. That is highly idealized.</p><p>Even in an otherwise homogeneous cosmological background, a realistic overdense region should have a smooth density profile: highest near the centre, falling gradually towards the boundary.</p>' },
  { ch: 0, id: 'observations', dark: true, visual: V0.outflow,
    title: 'JMN-1 as a model for AGN',
    body: '<ul><li>Analyses of the first image of Sgr A* highlighted JMN-1 as a viable black hole mimicker.</li><li>GRMHD simulations show that JMN-1 can launch jets as powerful as a black hole’s.</li><li>JMN-type naked singularities offer a framework for AGN feedback and the quenching of star formation.</li></ul><p class="note">EHT Collaboration, ApJL 930, L17 (2022); Uniyal, Dihingia, Mizuno &amp; Kluźniak, ApJ 993, 97 (2025); Trivedi, Joshi, Krishna &amp; Biermann, JHEAp 53, 100597 (2026).</p>' },
  { ch: 0, id: 'test', visual: V.bridge,
    title: 'Then the cloud should be realistic too',
    body: '<p>If JMN-1 is proposed as the engine of an AGN, the cloud it forms from should look like a real overdensity.</p><p>But JMN-1 starts from uniform density.</p>' },
  { ch: 0, id: 'question', visual: V.doodle,
    title: 'A question',
    body: '<p>So the collapse should start from an inhomogeneous density: densest at the centre, thinning smoothly towards the edge.</p><p>That is where Pankaj Joshi and Jay Verma Trivedi began.</p>' },
  { ch: 0, id: 'paper', dark: true, visual: V0.hero,
    title: 'The generalized JMN models',
    body: `<p>Generalize JMN-1: start the collapse from a centrally peaked density, find the equilibrium it settles into, and ask whether JMN-1’s observable properties survive: its shadow, and its accretion disc.</p><p>This part follows the paper that does this, one step at a time.</p><p class="note">${PAPER}.<br>Conventions as before: $G=c=1$, signature $(-,+,+,+)$. As in the paper, $\\mathbf{M}$ is the total mass; a prime is $\\partial_r$.</p>` },



  // 1 · the bigger picture (paper, Sec. I)
  { ch: 1, id: 'censorship', dark: true, visual: V0.naked,
    title: 'Can a singularity be seen?',
    body: '<p>Penrose’s cosmic censorship conjecture says that singularities formed in collapse stay hidden behind event horizons. More than fifty years on, it is still unproven.</p><p>The singularity theorems guarantee that singularities form, but say nothing about whether they are hidden.</p><p class="note">Penrose, Riv. Nuovo Cimento 1, 252 (1969); Hawking &amp; Ellis (1973).</p>' },
  { ch: 1, id: 'outcomes', dark: true, visual: V.outcomes,
    title: 'The initial cloud decides',
    body: '<p>Decades of collapse models give either a black hole or a naked singularity, depending sensitively on the initial density and velocity of the collapsing matter.</p><p>If naked singularities are a generic outcome, cosmic censorship becomes an observational question.</p>' },
  { ch: 1, id: 'equilibrium', visual: V0.starform,
    title: 'Collapse can also stop',
    body: '<p>With pressure, collapse need not end in a singularity at all. Stars, planets and galaxies form by collapse and settle into long-lived equilibria.</p><p>JMN-1 is such an end state: tangential pressure halts the collapse, and a naked singularity sits at the centre.</p><p class="note">Joshi, Malafarina &amp; Narayan, Class. Quantum Grav. 28, 235018 (2011).</p>' },
  // 2 · the mass function
  { ch: 2, id: 'conserved', visual: V.shells,
    title: 'The mass inside each shell never changes',
    body: '<div class="eq">$$P_r = -\\frac{\\dot F}{R^2\\dot R} = 0 \\;\\Rightarrow\\; F = F(r)$$</div><p>With zero radial pressure, the mass function $F$, the Misner–Sharp mass inside shell $r$, is conserved along each shell for the whole collapse.</p>' },
  { ch: 2, id: 'initial', visual: eqStage(E1, 1),
    title: 'Fixed once, by the initial density',
    body: '<p>At the start of collapse, $t = t_i$, the physical radius equals the shell label: $R = r$.</p><p>So the initial density alone fixes $F(r)$, and with it the mass inside every shell for all later times.</p>' },
  { ch: 2, id: 'uniform', visual: eqStage(E1, 2),
    title: 'Uniform density gives JMN-1',
    body: '<p>A homogeneous cloud, $\\rho_i = 3M_0$, gives $F = M_0r^3$. With $v_e = r^2$ this is the JMN-1 toy model.</p>' },
  { ch: 2, id: 'general', visual: V.massFunction,
    title: 'A smooth, peaked cloud needs a general F',
    body: '<div class="eq">$$F(r) = (M_0 + M_n r^n)\\,r^3,\\quad M_0>0,\\ M_n<0$$</div><div class="eq">$$\\rho_i = 3M_0 + (3+n)M_n r^n$$</div><p>The density is highest at the centre and falls smoothly towards the edge. $M_n = 0$ is JMN-1.</p><p class="note">Both clouds have the same total mass $\\mathbf{M}$ and the same final boundary $R_b$, as in the paper. At equilibrium $R = r^3$, so the cloud starts with edge $r_b = R_b^{1/3}$. It opens on the paper’s example, $M_0 = 0.7$, $M_n = -0.01$; the slider spans the physically allowed $M_n$ (chapter 3).</p>' },
  { ch: 2, id: 'why-form', visual: eqStage(E1, 4),
    title: 'Why this form',
    body: '<p>A sum of many powers of $r$ could describe almost any profile, but the metric would then have no closed form and the spacetime would be purely numerical.</p><p>Two terms keep it analytic, and enough to test JMN-1.</p><p class="note">The paper’s figures use $n = 2$; so does this explainer.</p>' },

  // 3 · the derivation
  { ch: 3, id: 'derivation', visual: (h, c) => V0.choice(h, c, { yes: 'g1', no: 'g10', count: D2.length }),
    title: 'Read the derivation?',
    body: `<p>The next ${D2.length} steps derive the GJMN equilibrium from the new mass function, one equation at a time, following the paper and the handwritten notes.</p><p>Read them, or skip to the resulting spacetime.</p>` },
  ...D2.map((d, i) => ({ ch: 3, id: 'g' + (i + 1), title: d.title, body: d.body, visual: eqVisual2(i) })),

  // 4 · physical conditions (Sec. III)
  { ch: 4, id: 'conditions', visual: V.conditionsPlot,
    title: 'Three physical conditions',
    body: '<p>Write $M(R) = M_0 + M_nR^{n/3}$, so that $k = M/(4(1-M))$. The paper asks for</p><ul><li>no event horizon: $M_0 + M_nR^{n/3} < 1$</li><li>weak energy: $k \\ge -1$, i.e. $M_0 + M_nR^{n/3} \\le \\tfrac43$, and $\\rho_e > 0$: $3M_0 + M_n(3+n)R^{n/3} > 0$</li><li>sound speed below light: $c_\\theta^2 = k < 1$, i.e. $M_0 + M_nR^{n/3} < \\tfrac45$</li></ul><p>With $M_n < 0$, $M$ is largest at the centre, where it equals $M_0$, and the density is lowest at the edge. Push $M_n$ too far and a condition fails.</p>' },
  { ch: 4, id: 'bounds', visual: V.boundsPlot,
    title: 'How negative can Mₙ be?',
    body: '<p>Combine the conditions with the matching, $2\\mathbf{M} = M_0R_b + M_nR_b^{(n+3)/3}$:</p><div class="eq">$$\\rho_e > 0:\\quad M_n > -\\frac{6\\mathbf{M}}{n\\,R_b^{(n+3)/3}}$$</div><div class="eq">$$c_\\theta < 1:\\quad M_n > -\\frac{4/5 - 2\\mathbf{M}/R_b}{R_b^{n/3}}$$</div><p>The allowed range of $M_n$ shrinks as $R_b$ grows: a cloud whose edge lies far outside its Schwarzschild radius can only be mildly inhomogeneous.</p><p class="note">Eq. (25) as printed has $R_b^{n+1}$ where $R_b^{(n+3)/3}$ appears here, mixing the initial (comoving) radius with the final one. Written consistently in $R_b$ the bounds are as above, and this explainer uses them throughout. They allow more room: at $R_b = 6\\mathbf{M}$, $M_n$ can reach $-0.141$ rather than $-0.0059$.</p>' },
  { ch: 4, id: 'parameter-space', visual: V.paramSpace,
    title: 'A two-parameter family',
    body: '<p>Each $R_b$ gives a short line in the $(M_0, M_n)$ plane, starting from JMN-1 at $M_n = 0$. Together they map out the allowed equilibria in the paper’s two regimes.</p><p class="note">Cf. Fig. 2. The paper’s left panel spans $2 \\le R_b < 3$; with $c_\\theta < 1$ at the centre ($M_0 < 4/5$), $R_b$ must in fact exceed $2.5\\mathbf{M}$. Dots: the paper’s examples, $(0.7, -0.01)$ and $(0.3498, -0.005)$.</p>' },
  { ch: 4, id: 'regimes', visual: V.regimesG,
    title: 'Always larger than 2M, and two regimes',
    body: '<p>At the edge, $M_0 + M_nR_b^{n/3} = 2\\mathbf{M}/R_b$, so “no horizon” means $R_b > 2\\mathbf{M}$: the cloud is always larger than its own Schwarzschild radius.</p><p>The paper studies two regimes:</p><ul><li>$R_b < 3\\mathbf{M}$: the photon sphere lies outside, in the Schwarzschild region.</li><li>$R_b \\ge 6\\mathbf{M}$: the edge lies outside the ISCO, so an accretion disc can reach the singularity without a break.</li></ul>' },
  { ch: 4, id: 'equilibrium-density', visual: V.eqDensity,
    title: 'Before and after collapse',
    body: '<div class="eq">$$\\rho_e = \\frac{3M_0 + (3+n)M_nR^{n/3}}{3R^2}$$</div><p>At equilibrium, both models have a density that rises as $1/R^2$ towards the centre. $M_n$ redistributes mass and adds radial inhomogeneity; the difference from JMN-1 is largest near the edge.</p><p class="note">Cf. Fig. 1(b, d). The paper’s second example, $M_0 = 0.2$, $M_n = -0.001$, has $R_b = 10.24\\mathbf{M}$. Both models are plotted against the physical radius $R$.</p>' },

  // 5 · the singularity
  { ch: 5, id: 'null-rays', visual: V.lightEscape,
    title: 'Light escapes from the centre',
    body: '<div class="eq">$$\\begin{aligned}\\frac{dR}{dt} = {} & \\big(1 - M_0 - M_nR_b^{n/3}\\big)^{\\frac{3+n(1-M_0)}{2n(1-M_0)}} \\\\ & \\times \\big(1 - M_0 - M_nR^{n/3}\\big)^{\\frac{n(1-M_0)-3}{2n(1-M_0)}}\\left(\\frac{R}{R_b}\\right)^{\\frac{M_0}{2(1-M_0)}}\\end{aligned}$$</div><p>Near the centre, outgoing light moves as $dR/dt \\propto R^{M_0/(2(1-M_0))}$. For $M_0 < 2/3$ it reaches the boundary in a finite time: light leaves the singularity, so the singularity is naked.</p><p class="note">Eq. (27) as printed has a different exponent on $(1 - M_0 - M_nR^{n/3})$; the form above is $\\sqrt{-g_{tt}/g_{RR}}$ from eq. (23). The conclusion, $M_0 < 2/3$, is unchanged.</p>' },
  { ch: 5, id: 'curvature', visual: V.curvature,
    title: 'A curvature singularity',
    body: '<p>The Kretschmann scalar, eq. (28), diverges at the centre. Its leading term,</p><div class="eq">$$K \\simeq \\frac{M_0^2\\,(297M_0^2 - 540M_0 + 252)}{36\\,(1-M_0)^2\\,R^4},$$</div><p>is set by $M_0$ alone. Everywhere else, $R > 0$, the spacetime is regular. Energy density and curvature both diverge along the escaping light rays traced back to the centre.</p>' },

  // 6 · the shadow (Sec. IV)
  { ch: 6, id: 'potential', visual: V.potential,
    title: 'Where light can orbit',
    body: '<div class="eq">$$\\frac{1}{\\beta^2} = A B\\,\\frac{1}{L^2}\\left(\\frac{dr}{d\\lambda}\\right)^2 + U_{\\rm eff},\\qquad U_{\\rm eff} = \\frac{A}{r^2}$$</div><p>A photon sphere sits where $U_{\\rm eff}$ has a maximum. In JMN-1 and GJMN that happens only when $R_b < 3\\mathbf{M}$, and it is the Schwarzschild one, at $3\\mathbf{M}$, outside the matter. Rays with $\\beta < 3\\sqrt3\\,\\mathbf{M}$ are captured.</p><p class="note">Cf. Fig. 3: JMN-1 ($M_0 = 0.6794$) and GJMN ($M_0 = 0.7$, $M_2 = -0.01$), both with $R_b = 2.9435\\mathbf{M}$.</p>' },
  { ch: 6, id: 'intensity', visual: V.intensityPlot,
    title: 'What a telescope would see',
    body: '<p>Model the accreting gas as optically thin, falling radially, and glowing with emissivity $j \\propto \\delta(\\nu_e - \\nu_0)/r^2$. Integrating along each ray with the redshift $g$,</p><div class="eq">$$I_o \\propto -\\int_\\gamma \\frac{g^3\\,k_t}{r^2\\,k^r}\\,dr$$</div><p>gives the brightness at each impact parameter $\\beta$.</p><p class="note">Cf. Fig. 4(a). Eqs. (34)–(40); observer at $50\\mathbf{M}$, as in the notebook.</p>' },
  { ch: 6, id: 'shadow', visual: V.shadowPS,
    title: 'The same shadow',
    body: '<p>With $R_b < 3\\mathbf{M}$ the shadow edge is set by the photon sphere outside the matter, at $\\beta_{ph} = 3\\sqrt3\\,\\mathbf{M}$.</p><p>GJMN casts the same shadow as JMN-1, and it cannot be told apart from a Schwarzschild black hole’s.</p><p class="note">Cf. Fig. 4(b).</p>' },
  { ch: 6, id: 'full-moon', visual: V.shadowMoon,
    title: 'Without a photon sphere',
    body: '<p>For $R_b > 3\\mathbf{M}$ there is no photon sphere. GJMN then casts the same full-moon-like image as JMN-1: bright all the way to the centre, with no shadow.</p>' },

  // 7 · the accretion disc (Sec. V)
  { ch: 7, id: 'orbits', visual: V.orbitsG,
    title: 'Orbits down to the singularity',
    body: '<div class="eq">$$E^2 = \\frac{2A^2}{2A - A_{,r}r},\\qquad \\frac{L^2}{r^2} = \\frac{A_{,r}r}{2A - A_{,r}r}$$ $$\\omega^2 = \\frac{A_{,r}}{2r}$$</div><p>For $R_b \\ge 6\\mathbf{M}$ the edge of the cloud lies outside the Schwarzschild ISCO, and circular orbits continue all the way to the centre. The disc never breaks, and matter can fall much deeper than around a black hole.</p><p class="note">Eq. (41) needs $2A - A_{,r}r > 0$. Near the centre this holds only for $M_0 < 2/3$, so the slider stops a little above the lowest allowed $M_n$: at $R_b = 6\\mathbf{M}$, at $-0.101$ instead of $-0.141$.</p>' },
  { ch: 7, id: 'spectrum', visual: V.spectrumG,
    title: 'The spectrum',
    body: '<p>Each ring of the disc radiates as a blackbody, with the Novikov–Thorne flux</p><div class="eq">$$\\begin{aligned}\\mathcal F(r) = {} & -\\frac{\\dot m}{4\\pi\\sqrt{-g}}\\frac{\\omega_{,r}}{(E-\\omega L)^2} \\\\ & \\times \\int_{r_{\\rm inner}}^{r}(E-\\omega L)L_{,\\tilde r}\\,d\\tilde r,\\end{aligned}$$</div><p>redshifted on its way to a face-on observer. Both JMN models outshine Schwarzschild at high frequencies. For the paper’s example, GJMN and JMN-1 are almost identical.</p><p class="note">Cf. Fig. 5: $M_n = -0.005$, $M_0 = 0.3498$, $R_b = 6\\mathbf{M}$. One continuous disc: the integral runs from $r_{\\rm inner} = 0$ straight through $R_b$.</p>' },
  { ch: 7, id: 'limit', visual: V.spectrumLimit,
    title: 'Further from JMN-1',
    body: '<p>The paper’s example sits close to JMN-1. Across the full allowed range, the difference grows.</p><p>As $M_n$ approaches its limit, the central density rises and $M_0$ nears $2/3$. The inner disc then sits in a deep, strongly redshifted well, and the high-frequency emission falls well below JMN-1’s.</p>' },

  // 8 · conclusion (Sec. VI)
  { ch: 8, id: 'robust', visual: V.shadowFixed,
    title: 'The shadow does not change',
    body: '<p>Starting the collapse from an inhomogeneous cloud keeps JMN-1’s structure: a two-parameter family of equilibria with a central naked singularity, joined smoothly to Schwarzschild.</p><p>When $R_b < 3\\mathbf{M}$ the shadow is set entirely by the photon sphere outside the matter, so it is blind to the interior: $\\beta_{ph} = 3\\sqrt3\\,\\mathbf{M}$, identical to JMN-1 and to a Schwarzschild black hole. The JMN geometry is robust.</p>' },
  { ch: 8, id: 'disc-summary', visual: V.spectrumFixed,
    title: 'The disc barely changes',
    body: '<p>Both JMN models give a continuous disc and more high-frequency light than a black hole. For the paper’s example, GJMN and JMN-1 are almost indistinguishable.</p><p>The allowed $M_n$ shrinks as $R_b$ grows, so strong inhomogeneity is ruled out when the cloud lies far outside its Schwarzschild radius. Nearer the limit at a given $R_b$, the spectra do separate.</p>' },
  { ch: 8, id: 'future', visual: eqStage([{ tag: 'Sec. VI', eq: 'F(r) = \\Big(\\sum_{i=0}^{N} M_i\\,r^i\\Big)\\,r^3' }], 0),
    title: 'What comes next',
    body: '<p>$F = (M_0 + M_nr^n)r^3$ is the simplest extension of JMN-1. A sum of many powers would allow arbitrary density profiles, at the cost of a fully numerical spacetime.</p><p>Whether larger deviations in density leave observable marks on the disc or elsewhere, while keeping the collapse origin, is the next question.</p>' },
  { ch: 8, id: 'end', dark: true, visual: V0.hero,
    title: 'Read the paper',
    body: `<p>${PAPER}.</p><p><a class="btn" href="../">← Back to JMN-1</a> <a class="btn primary" href="/">Jay Verma Trivedi</a></p>` },
];
