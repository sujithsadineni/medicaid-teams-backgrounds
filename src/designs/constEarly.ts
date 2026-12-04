// Simple Constellation (#23 Rebuilt), ported from kit generators/star.py with its own layout.
// It is drawn in the Midnight Gold base colours (their near-identical originals
// normalised to those hex codes) so the theme swatches recolour them like v2.
import { THEME } from '../config/theme'
import { esc, glowCss, labelCss, rng, type Assets, type RenderOpts } from './shared'
import { fontCss, recolour, v2Text } from './constV2'

const LB = '.lb{font-weight:600;font-size:23px;fill:#fff;letter-spacing:.3px;filter:url(#ts)}.tt{font-weight:800;font-size:66px;fill:#fff;letter-spacing:-1px}.sb{font-weight:500;font-size:22px;fill:#a9cdf2}'
const TS = '<filter id="ts" x="-10%" y="-40%" width="120%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#020a1f" flood-opacity=".7"/></filter>'
const SG = '<radialGradient id="sg"><stop offset=".55" stop-color="#ffd86b" stop-opacity=".2"/><stop offset="1" stop-color="#ffd86b" stop-opacity="0"/></radialGradient>'

// ---------- #23 Rebuilt (star.py) ----------
const NODES: [string, number, number, 1 | 2][] = [['NCTracks', 680, 100, 2], ['MES', 835, 205, 1], ['MIS', 990, 88, 1], ['PCDU', 1125, 200, 2], ['PBA', 1262, 82, 1],
  ['T-MSIS', 1400, 198, 2], ['PASRR', 1545, 92, 1], ['HCBS', 1700, 182, 1], ['NCAnalytics', 1850, 82, 2],
  ['EVV', 1800, 318, 1], ['IO', 1565, 350, 2], ['EPS', 1705, 455, 1], ['PDM/CVO', 1855, 548, 2], ['DAP', 1535, 568, 1], ['AI', 1712, 660, 2]]
const EDGES: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [1, 3], [3, 5], [5, 7], [8, 9], [7, 9], [6, 10], [9, 10], [9, 11], [10, 11], [11, 12], [11, 13], [13, 14], [12, 14]]
const r23 = rng(21)
const STARS = Array.from({ length: 260 }, () => {
  const x = r23.uniform(0, 1920), y = r23.uniform(0, 1080)
  const near = (y < 330 && x > 560) || (x > 1400 && y < 720)
  const o = near ? r23.uniform(0.25, 0.6) : r23.uniform(0.05, 0.16)
  const rad = near ? r23.choice([0.6, 0.8, 1, 1.2, 1.6]) : r23.choice([0.5, 0.7, 0.9])
  return `<circle cx="${Math.round(x)}" cy="${Math.round(y)}" r="${rad}" fill="#cfe9ff" opacity="${o.toFixed(2)}"/>`
}).join('')

export function constRebuiltFull({ highlight: HL, theme = THEME, dept, pill: showPill = true, labels, glow }: RenderOpts, a: Assets) {
  const T = v2Text(dept)
  const h = NODES.findIndex((n) => n[0] === HL)
  const tw = ([[760, 40], [1330, 280], [1880, 250], [1480, 470], [1610, 30], [905, 290]] as const)
    .map(([x, y]) => `<g opacity=".55"><path d="M${x - 7} ${y}H${x + 7}M${x} ${y - 7}V${y + 7}" stroke="#e6f6ff" stroke-width="1" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/></g>`).join('')
  const E = EDGES.map(([i, j]) => {
    const A = NODES[i], B = NODES[j], hot = h === i || h === j
    return `<path d="M${A[1]} ${A[2]} L${B[1]} ${B[2]}" stroke="${hot ? 'url(#gl)' : 'url(#ln)'}" stroke-width="${hot ? 2.6 : 1.6}" stroke-opacity="${hot ? 1 : 0.7}" stroke-linecap="round"/>`
  }).join('')
  const N = NODES.map(([t, x, y, m], i) => {
    const [anc, dx] = x > 1760 ? ['end', -20] : ['start', 20]
    if (i === h) {
      return `<circle cx="${x}" cy="${y}" r="95" fill="url(#hg)"/><circle cx="${x}" cy="${y}" r="34" fill="none" stroke="#ffd36b" stroke-opacity=".6" stroke-width="1.5" stroke-dasharray="3 5"/>` +
        `<circle cx="${x}" cy="${y}" r="19" fill="none" stroke="#ffd36b" stroke-width="3"/><circle cx="${x}" cy="${y}" r="11" fill="#fff6d8" filter="url(#gg)"/>` +
        `<text x="${x}" y="${y + 70}" text-anchor="middle" class="hl">${esc(t)}</text>`
    }
    return `<circle cx="${x}" cy="${y}" r="${m === 2 ? 26 : 20}" fill="url(#halo)"/><circle cx="${x}" cy="${y}" r="${m === 2 ? 6.5 : 5}" fill="#fff" filter="url(#g2)"/>` +
      `<text x="${x + dx}" y="${y - 16}" text-anchor="${anc}" class="lb">${esc(t)}</text>`
  }).join('')
  const pill = HL && showPill
    ? `<g transform="translate(124 ${T.pillY - 4})"><rect width="${HL.length * 17 + 78}" height="48" rx="24" fill="#ffd36b" fill-opacity=".12" stroke="#ffd36b" stroke-width="2"/>
<path d="M26 12 l3.2 8.6 9 .4 -7 5.6 2.4 8.8 -7.6 -5 -7.6 5 2.4 -8.8 -7 -5.6 9 -.4z" fill="#ffd36b"/><text x="46" y="33" font-size="24" font-weight="800" fill="#ffe9a8" letter-spacing="1">${esc(HL)}</text></g>`
    : ''
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><style>${fontCss(a)}${LB}.hl{font-weight:800;font-size:28px;fill:#ffd36b;letter-spacing:.5px;filter:url(#ts)}${labelCss(labels)}${glowCss(glow)}</style><defs>
<radialGradient id="bg" cx="74%" cy="16%" r="105%"><stop offset="0" stop-color="#1f4ea6"/><stop offset=".42" stop-color="#102d68"/><stop offset="1" stop-color="#050f27"/></radialGradient>
<radialGradient id="bg2" cx="8%" cy="100%" r="60%"><stop offset="0" stop-color="#2a3f9e" stop-opacity=".35"/><stop offset="1" stop-color="#2a3f9e" stop-opacity="0"/></radialGradient>
<linearGradient id="ln" gradientUnits="userSpaceOnUse" x1="600" y1="0" x2="1900" y2="700"><stop offset="0" stop-color="#6fd6ff"/><stop offset="1" stop-color="#a990ff"/></linearGradient>
<linearGradient id="gl" gradientUnits="userSpaceOnUse" x1="600" y1="0" x2="1900" y2="700"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffc24d"/></linearGradient>
<linearGradient id="nb" x1="0" x2="1"><stop offset="0" stop-color="#5fd4ff" stop-opacity="0"/><stop offset=".4" stop-color="#5fd4ff" stop-opacity=".16"/><stop offset="1" stop-color="#9b7dff" stop-opacity=".16"/></linearGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#5fd4ff" stop-opacity=".5"/><stop offset="1" stop-color="#5fd4ff" stop-opacity="0"/></radialGradient>
<radialGradient id="hg"><stop offset="0" stop-color="#ffd36b" stop-opacity=".55"/><stop offset=".5" stop-color="#ffb84d" stop-opacity=".15"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient>
${SG}<filter id="blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
<filter id="g2" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="gg" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
${TS}<linearGradient id="bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fd6ff"/><stop offset="1" stop-color="#a990ff"/></linearGradient></defs>
<rect width="1920" height="1080" fill="url(#bg)"/><rect width="1920" height="1080" fill="url(#bg2)"/>
<path d="M600 160 C900 60 1200 260 1500 140 C1700 60 1900 120 1880 300 C1860 480 1700 560 1640 700" stroke="url(#nb)" stroke-width="150" fill="none" filter="url(#blur)" stroke-linecap="round"/>
${STARS}${tw}${E}${N}
${T.svg}${pill}
<circle cx="1730" cy="875" r="200" fill="url(#sg)"/><circle cx="1730" cy="875" r="152" fill="none" stroke="#ffd86b" stroke-opacity=".45" stroke-width="2.5"/>
<image href="${a.seal}" x="1590" y="735" width="280" height="280" filter="url(#ts)"/></svg>`
  return recolour(svg, theme)
}
