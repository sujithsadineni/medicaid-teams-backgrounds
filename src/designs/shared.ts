// Ported from kit generators/designs.py. Geometry and colours must match it exactly.
import { THEME, type Theme } from '../config/theme'

export type Dept = 'above' | 'below' | 'off'
export type Labels = 'all' | 'none'
/** Colour choices for the team name and the title's side line, all ≥ 7:1 on the dark themes. */
export const ACCENTS = { purple: '#c4b5fd', white: '#ffffff', gold: '#ffd36b', sky: '#7fdcff' } as const
export const ACCENT: string = ACCENTS.purple

/** Team name centred under the title. cx = title block centre, top = where the old pill started, base = font size at scale 1, gap = extra space above it (px at 1920 wide). */
export const TEAM_GAP = 24
export const teamText = (cx: number, top: number, s: string, base: number, scale = 1, fill = ACCENT, gap = TEAM_GAP) => {
  const fs = Math.round(base * scale)
  return `<text x="${cx}" y="${top + gap + Math.round(fs * 0.95)}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${fill}" letter-spacing="1" filter="url(#ts)">${esc(s)}</text>`
}
export type RenderOpts = {
  highlight: string | null; theme?: Theme
  /** Team name for the ★ pill. Separate from highlight, which the app leaves null so every team's star looks the same. */
  team?: string | null
  /** Team name size, 1 = default. */
  teamScale?: number
  /** Space between the title and the team name, px at 1920 wide. Default TEAM_GAP. */
  teamGap?: number
  /** Colour of the team name and the title's side line. Default ACCENT. */
  accent?: string
  /** Department line above or below the title, or hidden. Default above (kit §3b). */
  dept?: Dept
  /** Show the ★ team pill under the title. Default true. */
  pill?: boolean
  /** Which system names to draw: all or none. */
  labels?: Labels
  /** Soft light around the stars/nodes (halos, blooms, the highlight glow). Default true here; the app starts with it off. */
  glow?: boolean
}

/** Glow off: hides halo/glow shapes and drops blur filters on nodes. Background atmosphere (nebula, seal glow) stays. */
export const glowCss = (on = true) => on ? '' :
  '[fill="url(#halo)"],[fill="url(#hg)"],[fill="url(#hubglow)"],[fill="url(#nnglow)"],[filter="url(#soft)"]{display:none}[filter="url(#g1)"],[filter="url(#g2)"],[filter="url(#gg)"]{filter:none}'

/** Hides labels via CSS: every design draws system names with class lb and the highlighted one with hl. */
export const labelCss = (l: Labels = 'all') => (l === 'all' ? '' : '.lb{display:none}') + (l === 'none' ? '.hl{display:none}' : '')

/** Embedded assets (data URLs) so the SVG works inside <img> and on a canvas. */
export type Assets = { seal: string; inter500?: string; inter600: string; inter800: string }

export type Pt = [number, number]
export const POS: Record<string, Pt> = {
  NCTracks: [690, 80], MES: [860, 190], MIS: [1010, 70], PCDU: [1080, 140], PBA: [1160, 220], 'T-MSIS': [1300, 95],
  PASRR: [1450, 215], HCBS: [1590, 70], NCAnalytics: [1760, 150], IO: [1560, 350], EVV: [1800, 330], EPS: [1640, 490],
  'PDM/CVO': [1830, 535], DAP: [1490, 600], AI: [1700, 630],
}
export const CHAIN: [string, string][] = [
  ['NCTracks', 'MES'], ['MES', 'PCDU'], ['MIS', 'PCDU'], ['PCDU', 'PBA'], ['PBA', 'T-MSIS'], ['T-MSIS', 'PASRR'], ['PASRR', 'HCBS'],
  ['HCBS', 'NCAnalytics'], ['NCAnalytics', 'EVV'], ['PASRR', 'IO'], ['IO', 'EPS'], ['EVV', 'PDM/CVO'], ['EPS', 'PDM/CVO'],
  ['PDM/CVO', 'AI'], ['AI', 'DAP'], ['IO', 'EVV'], ['MIS', 'T-MSIS'],
]
export const SAFE = 'M560 0 H1920 V720 H1400 V330 H560 Z'

/** Seeded PRNG with the bits of Python's `random` the generators use. */
export function rng(seed: number) {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    random: next,
    uniform: (lo: number, hi: number) => lo + (hi - lo) * next(),
    choice: <T,>(xs: readonly T[]) => xs[Math.floor(next() * xs.length)],
    gauss: (mu: number, sigma: number) => mu + sigma * Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next()),
  }
}

export const f0 = (n: number) => Math.round(n).toString()
export const f1 = (n: number) => n.toFixed(1)
export const f2 = (n: number) => n.toFixed(2)

export function defs(C: string, t: Theme = THEME) {
  return `<radialGradient id="bg" cx="72%" cy="18%" r="100%"><stop offset="0" stop-color="${t.bg[0]}"/><stop offset=".45" stop-color="${t.bg[1]}"/><stop offset="1" stop-color="${t.bg[2]}"/></radialGradient>
<radialGradient id="bg2" cx="10%" cy="95%" r="55%"><stop offset="0" stop-color="${t.bg2}" stop-opacity=".35"/><stop offset="1" stop-color="${t.bg2}" stop-opacity="0"/></radialGradient>
<linearGradient id="ln" gradientUnits="userSpaceOnUse" x1="600" y1="0" x2="1900" y2="740"><stop offset="0" stop-color="${t.line[0]}"/><stop offset="1" stop-color="${t.line[1]}"/></linearGradient>
<radialGradient id="halo"><stop offset="0" stop-color="${t.halo}" stop-opacity=".45"/><stop offset="1" stop-color="${t.halo}" stop-opacity="0"/></radialGradient>
<radialGradient id="hg"><stop offset="0" stop-color="${C}" stop-opacity=".55"/><stop offset=".5" stop-color="${C}" stop-opacity=".14"/><stop offset="1" stop-color="${C}" stop-opacity="0"/></radialGradient>
<radialGradient id="sg"><stop offset=".55" stop-color="#ffd86b" stop-opacity=".2"/><stop offset="1" stop-color="#ffd86b" stop-opacity="0"/></radialGradient>
<filter id="g2" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="gg" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="ts" x="-10%" y="-40%" width="120%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#01040c" flood-opacity=".8"/></filter>
<filter id="feather"><feGaussianBlur stdDeviation="45"/></filter>
<mask id="safe"><path d="${SAFE}" fill="#fff" filter="url(#feather)"/></mask>
<linearGradient id="bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.line[0]}"/><stop offset="1" stop-color="${C}"/></linearGradient>`
}

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const sb = (x: number, y: number, gap: number) => `<text class="sb"><tspan x="${x}" y="${y}">NC Department of Health</tspan><tspan x="${x}" y="${y + gap}">and Human Services</tspan></text>`

export function chrome(hl: string | null, t: Theme, seal: string, dept: Dept = 'above', scale?: number, accent = ACCENT, gap?: number) {
  const pill = hl ? teamText(357, dept === 'above' ? 426 : dept === 'below' ? 436 : 366, hl, 40, scale, accent, gap) : ''
  // Title block: department above (kit §3b), below the title, or hidden. Title moves up when the line isn't above it.
  const ty = dept === 'above' ? 224 : 164
  return `${dept === 'above' ? sb(172, 100, 32) : ''}
<rect x="138" y="${ty - 64}" width="6" height="236" rx="3" fill="${accent}"/>
<text class="tt" filter="url(#ts)"><tspan x="170" y="${ty}">Medicaid</tspan><tspan x="170" y="${ty + 74}">Information</tspan><tspan x="170" y="${ty + 148}">Technology</tspan></text>
${dept === 'below' ? sb(172, 372, 32) : ''}${pill}
<circle cx="1690" cy="855" r="190" fill="url(#sg)"/><circle cx="1690" cy="855" r="152" fill="none" stroke="${t.seal}" stroke-opacity=".45" stroke-width="2.5"/>
<image href="${seal}" x="1550" y="715" width="280" height="280" filter="url(#ts)"/>`
}

export function dust(t: Theme, seed = 3, n = 150) {
  n = Math.floor(n / 2)
  let r = rng(seed)
  let o = ''
  for (let i = 0; i < n; i++) {
    const x = r.uniform(560, 1920), y = r.uniform(0, 720)
    const rad = r.choice([1.2, 1.5, 1.9]), op = r.uniform(0.2, 0.5)
    if (x < 1400 && y > 330) continue
    o += `<circle cx="${f0(x)}" cy="${f0(y)}" r="${rad}" fill="${t.dust}" opacity="${f2(op)}"/>`
  }
  r = rng(seed + 1)
  // Faint full-canvas stars. The kit used r=.7; kept at 1.2 per the video-safe rule (§3f).
  for (let i = 0; i < 25; i++) o += `<circle cx="${f0(r.uniform(0, 1920))}" cy="${f0(r.uniform(0, 1080))}" r="1.2" fill="${t.dust}" opacity="${f2(r.uniform(0.04, 0.12))}"/>`
  return o
}

/** Per-node placement for the big highlighted label where the default collides (kit §7f). */
const HOT_NUDGE: Record<string, { anc: 'start' | 'end'; dx: number; dy: number }> = {
  // Above-left would sit on the EPS label: put it level with the star, to its left.
  'PDM/CVO': { anc: 'end', dx: -48, dy: 13 },
}

export function label(hl: string | null, text: string, x: number, y: number, dy = -18, anc?: 'start' | 'end', dx?: number) {
  const hot = text === hl
  if (hot && anc === undefined && HOT_NUDGE[text]) {
    const n = HOT_NUDGE[text]
    return `<text x="${x + n.dx}" y="${y + n.dy}" text-anchor="${n.anc}" class="hl">${esc(text)}</text>`
  }
  if (anc === undefined) [anc, dx] = x > 1700 ? ['end', -22] : ['start', 22]
  if (hot) { dx = dx! * 1.4; dy = dy - 8 }
  return `<text x="${+(x + dx!).toFixed(1)}" y="${y + dy}" text-anchor="${anc}" class="${hot ? 'hl' : 'lb'}">${esc(text)}</text>`
}

/** Highlighted name pill (neural.py style): soft glow, highlight-tinted pill, bold name. (cx, cy) = pill centre. */
export function hotPill(cx: number, cy: number, s: string, t: Theme, fs = 20, h = 40) {
  const w = s.length * fs * 0.66 + 40, C = t.highlight
  return `<ellipse cx="${f1(cx)}" cy="${cy}" rx="${f1(w * 0.85)}" ry="${h * 1.6}" fill="url(#hg)"/>` +
    `<rect x="${f1(cx - w / 2)}" y="${cy - h / 2}" width="${f1(w)}" height="${h}" rx="${h / 2}" fill="${t.bg[2]}"/>` +
    `<rect x="${f1(cx - w / 2)}" y="${cy - h / 2}" width="${f1(w)}" height="${h}" rx="${h / 2}" fill="${C}" fill-opacity=".2" stroke="${C}" stroke-width="2.5"/>` +
    `<text x="${f1(cx)}" y="${f1(cy + fs * 0.36)}" text-anchor="middle" class="hl" style="font-size:${fs}px;fill:${t.pillText}">${esc(s)}</text>`
}

export const star = (x: number, y: number, r = 7) =>
  `<circle cx="${x}" cy="${y}" r="${+(r * 3.4).toFixed(1)}" fill="url(#halo)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" filter="url(#g2)"/>`

export const hstar = (x: number, y: number, t: Theme) => {
  const C = t.highlight
  return `<circle cx="${x}" cy="${y}" r="100" fill="url(#hg)"/><circle cx="${x}" cy="${y}" r="36" fill="none" stroke="${C}" stroke-opacity=".6" stroke-width="1.5" stroke-dasharray="3 5"/>` +
    `<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="${C}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="11" fill="${t.core}" filter="url(#gg)"/>`
}

/** Wraps a design body into the full 1920×1080 SVG with fonts and seal embedded. */
export function frame(body: string, opts: RenderOpts, a: Assets) {
  const t = opts.theme ?? THEME
  const C = t.highlight
  const css = `@font-face{font-family:InterBG;font-weight:600;src:url(${a.inter600})}
@font-face{font-family:InterBG;font-weight:800;src:url(${a.inter800})}
text{font-family:InterBG,Inter,sans-serif}
.lb{font-weight:600;font-size:24px;fill:${t.label};letter-spacing:.3px;filter:url(#ts)}
.hl{font-weight:800;font-size:38px;fill:${C};letter-spacing:.5px;filter:url(#ts)}
.tt{font-weight:800;font-size:66px;fill:#fff;letter-spacing:-1px}
.sb{font-weight:600;font-size:25px;fill:${t.dept};letter-spacing:.3px}${labelCss(opts.labels)}${glowCss(opts.glow)}`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><style>${css}</style><defs>${defs(C, t)}</defs><rect width="1920" height="1080" fill="url(#bg)"/><rect width="1920" height="1080" fill="url(#bg2)"/>${body}${chrome(opts.pill === false ? null : opts.team ?? null, t, a.seal, opts.dept, opts.teamScale, opts.accent, opts.teamGap)}</svg>`
}
