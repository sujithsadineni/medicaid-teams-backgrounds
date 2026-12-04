// Constellation v2: faithful port of kit generators/const_hl.py (timeline #26–#35),
// with its own layout (title top-left, department under it, ★ pill, seal 1590/735).
// Drawn in the Midnight Gold base colours, then recoloured with const_hl.py's THEMES maps,
// exactly how the PNGs were made.
import { THEME, type Theme } from '../config/theme'
import { SYSTEMS } from '../config/projects'
import { esc, glowCss, labelCss, rng, type Assets, type Dept, type RenderOpts } from './shared'

const MAPS: Record<string, Record<string, string>> = {
  'midnight-gold': {},
  aurora: { '#1f4ea6': '#3a2f8f', '#102d68': '#1c1650', '#050f27': '#07061c', '#2a3f9e': '#0f6b7a', '#4fc3ff': '#34e0c0', '#6fd6ff': '#5ff0d0', '#a990ff': '#b48cff', '#5fd4ff': '#46e8c8', '#8fdcff': '#8ff5df', '#bfe6ff': '#c9fff2', '#cfe9ff': '#d9fff6', '#9b7dff': '#b48cff', '#a9cdf2': '#c5bdf0' },
  'teal-night': { '#1f4ea6': '#127082', '#102d68': '#0a3d4c', '#050f27': '#03141b', '#2a3f9e': '#1a4f6b', '#4fc3ff': '#4fe3d0', '#6fd6ff': '#6ff0e0', '#a990ff': '#7fb8ff', '#5fd4ff': '#4fe3d0', '#8fdcff': '#9ff3ea', '#bfe6ff': '#cffaf4', '#cfe9ff': '#dffcf8', '#9b7dff': '#7fb8ff', '#a9cdf2': '#9fd3d0' },
  'carbon-cyan': {
    '#1f4ea6': '#1a2a55', '#102d68': '#0b1533', '#050f27': '#02050f', '#2a3f9e': '#22306b', '#4fc3ff': '#6f8cff', '#6fd6ff': '#8aa6e8', '#a990ff': '#7c86c8', '#5fd4ff': '#8fa8ff', '#8fdcff': '#b8c8ff', '#bfe6ff': '#d6e0ff', '#9b7dff': '#8a7dff', '#a9cdf2': '#9fb0d8',
    '#ffd36b': '#46e6ff', '#ffe08a': '#7ff0ff', '#ffc24d': '#3fc8ff', '#ffb84d': '#3fc8ff', '#ffe9a8': '#c9f8ff', '#fff6d8': '#e9fdff',
  },
  'carolina-sky': { '#1f4ea6': '#4a8ee0', '#102d68': '#2258a8', '#050f27': '#0c2a5e', '#2a3f9e': '#3a5fc0', '#4fc3ff': '#bfe9ff', '#6fd6ff': '#eef8ff', '#a990ff': '#cfdcff', '#5fd4ff': '#ffffff', '#8fdcff': '#ffffff', '#bfe6ff': '#ffffff', '#9b7dff': '#d0c8ff', '#a9cdf2': '#e0ecff' },
}

const P: [number, number][] = [[690, 80], [860, 190], [1010, 70], [1160, 220], [1300, 95], [1450, 215], [1590, 70], [1760, 150],
  [1560, 350], [1800, 330], [1640, 490], [1830, 535], [1500, 625], [1690, 655], [1080, 140]]
const ORDER = [0, 1, 2, 14, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
const LAB: Record<number, string> = Object.fromEntries(ORDER.map((p, i) => [p, SYSTEMS[i]]))

// Decoration depends only on seeds, so it is built once (stable across renders).
const r = rng(4)
const clash = ([ex, ey]: [number, number]) =>
  P.some(([x, y]) => (x > 1700 ? x - 175 < ex && ex < x + 5 : x + 5 < ex && ex < x + 200) && y - 50 < ey && ey < y - 2)
const EXTRA = [
  ...Array.from({ length: 22 }, (): [number, number] => [Math.round(r.uniform(640, 1880)), Math.round(r.uniform(30, 290))]),
  ...Array.from({ length: 10 }, (): [number, number] => [Math.round(r.uniform(1450, 1890)), Math.round(r.uniform(300, 640))]),
].filter((e) => !clash(e))
const ALLP = [...P, ...EXTRA]
const r2 = rng(11)
const FAR = [
  ...Array.from({ length: 70 }, () => [r2.uniform(560, 1900), r2.uniform(10, 300)]),
  ...Array.from({ length: 30 }, () => [r2.uniform(1420, 1900), r2.uniform(300, 660)]),
].map(([x, y]) => `<circle cx="${Math.round(x)}" cy="${Math.round(y)}" r="${r2.choice([0.8, 1, 1.3])}" fill="#cfe9ff" opacity="${r2.uniform(0.15, 0.4).toFixed(2)}"/>`).join('')
const NEAR = ALLP.map((a, i) => ALLP.map((b, j) => [j, (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2] as const).sort((u, v) => u[1] - v[1]).slice(1, 4).map(([j]) => j).filter((j) => j > i))
const CHAIN: [number, number][] = [[0, 1], [1, 14], [2, 14], [14, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 9], [5, 8], [8, 10], [9, 11], [10, 11], [11, 13], [13, 12]]

/** @font-face rules for the embedded Inter weights. */
export const fontCss = (a: Assets) => `@font-face{font-family:InterBG;font-weight:500;src:url(${a.inter500 ?? a.inter600})}
@font-face{font-family:InterBG;font-weight:600;src:url(${a.inter600})}
@font-face{font-family:InterBG;font-weight:800;src:url(${a.inter800})}
text{font-family:InterBG,Inter,sans-serif}`

/** Recolour an SVG drawn in the Midnight Gold base colours, like const_hl.py. A custom colour only replaces the four background colours. */
export function recolour(svg: string, theme: Theme) {
  const map: Record<string, string> = theme.id === 'custom'
    ? { '#1f4ea6': theme.bg[0], '#102d68': theme.bg[1], '#050f27': theme.bg[2], '#2a3f9e': theme.bg2, ...CYAN }
    : { ...(MAPS[theme.id] ?? MAPS['carbon-cyan']) }
  // A star colour picked in the app replaces the gold family (only when it differs from what the theme already gives).
  if (theme.highlight !== (map['#ffd36b'] ?? '#ffd36b')) {
    for (const k of ['#ffd36b', '#ffe08a', '#ffc24d', '#ffb84d']) map[k] = theme.highlight
    map['#ffe9a8'] = theme.pillText; map['#fff6d8'] = theme.core
  }
  const keys = Object.keys(map)
  return keys.length ? svg.replace(new RegExp(keys.join('|'), 'g'), (m) => map[m]) : svg
}

const CYAN = { '#ffd36b': '#46e6ff', '#ffe08a': '#7ff0ff', '#ffc24d': '#3fc8ff', '#ffb84d': '#3fc8ff', '#ffe9a8': '#c9f8ff', '#fff6d8': '#e9fdff' }

/** Title, department line and accent bar for the v2-style layout. Returns the pill's y as well. */
export function v2Text(dept: Dept = 'above') {
  const sb = (y: number) => `<text class="sb"><tspan x="124" y="${y}">NC Department of Health</tspan><tspan x="124" y="${y + 30}">and Human Services</tspan></text>`
  const tt = (y: number) => `<rect x="90" y="${y - 68}" width="6" height="250" rx="3" fill="url(#bar)"/>
<text class="tt" filter="url(#ts)"><tspan x="122" y="${y}">Medicaid</tspan><tspan x="122" y="${y + 74}">Information</tspan><tspan x="122" y="${y + 148}">Technology</tspan></text>`
  if (dept === 'above') return { svg: sb(110) + tt(230), pillY: 414 }
  if (dept === 'below') return { svg: tt(178) + sb(398), pillY: 462 }
  return { svg: tt(178), pillY: 360 }
}

export function constV2Full({ highlight, theme = THEME, dept, pill: showPill = true, labels, glow }: RenderOpts, a: Assets) {
  const T = v2Text(dept)
  const HL = highlight
  const H = HL ? Number(Object.entries(LAB).find(([, v]) => v === HL)?.[0] ?? -1) : -1
  const E: string[] = []
  ALLP.forEach((p, i) => NEAR[i].forEach((j) => {
    const main = i < 15 && j < 15, hot = H === i || H === j
    E.push(`<path d="M${p[0]} ${p[1]} L${ALLP[j][0]} ${ALLP[j][1]}" stroke="${hot ? 'url(#gl)' : 'url(#ln)'}" stroke-opacity="${hot ? 1 : main ? 0.9 : 0.45}" stroke-width="${hot ? 3 : main ? 2.2 : 1.3}" stroke-linecap="round"/>`)
  }))
  for (const [i, j] of CHAIN) {
    const hot = H === i || H === j
    E.push(`<path d="M${P[i][0]} ${P[i][1]} L${P[j][0]} ${P[j][1]}" stroke="${hot ? 'url(#gl)' : 'url(#ln)'}" stroke-opacity="${hot ? 1 : 0.8}" stroke-width="${hot ? 3 : 2}" stroke-linecap="round"/>`)
  }
  const tw = ([[760, 30], [1380, 280], [1890, 260], [1470, 470], [1660, 25], [905, 300]] as const)
    .map(([x, y]) => `<g opacity=".55"><path d="M${x - 7} ${y}H${x + 7}M${x} ${y - 7}V${y + 7}" stroke="#e6f6ff" stroke-width="1" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/></g>`).join('')
  const mid = EXTRA.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#bfe6ff" opacity=".75" filter="url(#g1)"/>`).join('')
  let nodes = ''
  P.forEach(([x, y], i) => {
    const [anc, dx] = x > 1700 ? ['end', -22] : ['start', 22]
    if (i === H) {
      nodes += `<circle cx="${x}" cy="${y}" r="100" fill="url(#hg)"/><circle cx="${x}" cy="${y}" r="36" fill="none" stroke="#ffd36b" stroke-opacity=".6" stroke-width="1.5" stroke-dasharray="3 5"/>` +
        `<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#ffd36b" stroke-width="3"/><circle cx="${x}" cy="${y}" r="11" fill="#fff6d8" filter="url(#gg)"/>` +
        `<text x="${x + (x > 1700 ? -30 : 30)}" y="${y - 24}" text-anchor="${anc}" class="hl">${esc(LAB[i])}</text>`
      return
    }
    nodes += `<circle cx="${x}" cy="${y}" r="26" fill="url(#halo)"/><circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#8fdcff" stroke-opacity=".55" stroke-width="1.5"/>` +
      `<circle cx="${x}" cy="${y}" r="7.5" fill="#fff" filter="url(#g2)"/><text x="${x + dx}" y="${y - 16}" text-anchor="${anc}" class="lb">${esc(LAB[i])}</text>`
  })
  const pill = HL && showPill
    ? `<g transform="translate(124 ${T.pillY})"><rect width="${HL.length * 24 + 100}" height="64" rx="32" fill="#ffd36b" fill-opacity=".13" stroke="#ffd36b" stroke-width="2.5"/>
<path d="M34 15 l4.3 11.5 12 .5 -9.4 7.5 3.2 11.8 -10.1 -6.7 -10.1 6.7 3.2 -11.8 -9.4 -7.5 12 -.5z" fill="#ffd36b"/><text x="62" y="44" class="pj">${esc(HL)}</text></g>`
    : ''
  const css = `${fontCss(a)}
.lb{font-weight:600;font-size:23px;fill:#fff;letter-spacing:.3px;filter:url(#ts)}
.tt{font-weight:800;font-size:66px;fill:#fff;letter-spacing:-1px}
.sb{font-weight:500;font-size:22px;fill:#a9cdf2}
.hl{font-weight:800;font-size:32px;fill:#ffd36b;letter-spacing:.5px;filter:url(#ts)}
.pj{font-weight:800;font-size:34px;fill:#ffe9a8;letter-spacing:1px}${labelCss(labels)}${glowCss(glow)}`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><style>${css}</style>
<defs>
<radialGradient id="bg" cx="72%" cy="18%" r="100%"><stop offset="0" stop-color="#1f4ea6"/><stop offset=".45" stop-color="#102d68"/><stop offset="1" stop-color="#050f27"/></radialGradient>
<radialGradient id="bg2" cx="10%" cy="95%" r="55%"><stop offset="0" stop-color="#2a3f9e" stop-opacity=".35"/><stop offset="1" stop-color="#2a3f9e" stop-opacity="0"/></radialGradient>
<radialGradient id="neb" cx="80%" cy="22%" r="35%"><stop offset="0" stop-color="#4fc3ff" stop-opacity=".16"/><stop offset="1" stop-color="#4fc3ff" stop-opacity="0"/></radialGradient>
<linearGradient id="ln" gradientUnits="userSpaceOnUse" x1="600" y1="0" x2="1900" y2="740"><stop offset="0" stop-color="#6fd6ff"/><stop offset="1" stop-color="#a990ff"/></linearGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#5fd4ff" stop-opacity=".45"/><stop offset="1" stop-color="#5fd4ff" stop-opacity="0"/></radialGradient>
<radialGradient id="sg"><stop offset=".55" stop-color="#ffd86b" stop-opacity=".2"/><stop offset="1" stop-color="#ffd86b" stop-opacity="0"/></radialGradient>
<linearGradient id="gl" gradientUnits="userSpaceOnUse" x1="600" y1="0" x2="1900" y2="740"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffc24d"/></linearGradient>
<radialGradient id="hg"><stop offset="0" stop-color="#ffd36b" stop-opacity=".55"/><stop offset=".5" stop-color="#ffb84d" stop-opacity=".15"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient>
<linearGradient id="nb" x1="0" x2="1"><stop offset="0" stop-color="#5fd4ff" stop-opacity="0"/><stop offset=".4" stop-color="#5fd4ff" stop-opacity=".14"/><stop offset="1" stop-color="#9b7dff" stop-opacity=".14"/></linearGradient>
<filter id="blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
<filter id="gg" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="g1" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="g2" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="ts" x="-10%" y="-40%" width="120%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#020a1f" flood-opacity=".7"/></filter>
<linearGradient id="bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fd6ff"/><stop offset="1" stop-color="#a990ff"/></linearGradient>
</defs>
<rect width="1920" height="1080" fill="url(#bg)"/><rect width="1920" height="1080" fill="url(#bg2)"/><rect width="1920" height="1080" fill="url(#neb)"/>
<path d="M620 150 C900 60 1200 240 1500 130 C1720 60 1900 140 1860 330 C1830 480 1720 560 1650 660" stroke="url(#nb)" stroke-width="160" fill="none" filter="url(#blur)" stroke-linecap="round"/>${FAR}${tw}${E.join('')}${mid}${nodes}
${T.svg}
${pill}
<circle cx="1730" cy="875" r="200" fill="url(#sg)"/>
<circle cx="1730" cy="875" r="152" fill="none" stroke="#ffd86b" stroke-opacity=".45" stroke-width="2.5"/>
<image href="${a.seal}" x="1590" y="735" width="280" height="280" filter="url(#ts)"/>
</svg>`
  return recolour(svg, theme)
}
