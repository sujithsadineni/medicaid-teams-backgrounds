// "Default" family: the hex-icon + ➕ hub look of the original background.
// #09/#11 port kit generators/build.py; #01 and #02 are redrawn from their PNGs
// (no script survives). All are moved into the final layout and safe zones (kit §3a).
import { THEME, type Theme } from '../config/theme'
import { esc, f0, hotPill, rng, type RenderOpts } from './shared'

type Kind = 'clip' | 'heart' | 'cloud' | 'steth' | 'people' | 'chart' | 'ai'

const hexpath = (x: number, y: number, r: number) =>
  'M' + [0, 60, 120, 180, 240, 300].map((a) => `${(x + r * Math.cos((a * Math.PI) / 180)).toFixed(1)},${(y + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`).join(' L') + 'Z'

/** Line icons from build.py, drawn around (x, y). */
function icon(kind: Kind, x: number, y: number) {
  const s = 'stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"'
  switch (kind) {
    case 'clip': return `<g ${s}><rect x="${x - 14}" y="${y - 17}" width="28" height="36" rx="4"/><rect x="${x - 7}" y="${y - 22}" width="14" height="8" rx="2"/><path d="M${x - 7} ${y - 2}h14M${x - 7} ${y + 6}h10"/></g>`
    case 'heart': return `<g ${s}><path d="M${x} ${y + 16} C${x - 26} ${y} ${x - 22} ${y - 20} ${x - 8} ${y - 18} C${x - 3} ${y - 17} ${x} ${y - 13} ${x} ${y - 11} C${x} ${y - 13} ${x + 3} ${y - 17} ${x + 8} ${y - 18} C${x + 22} ${y - 20} ${x + 26} ${y} ${x} ${y + 16}Z"/><path d="M${x - 16} ${y - 2}h7l4-7 5 12 4-5h9"/></g>`
    case 'cloud': return `<g ${s}><path d="M${x - 14} ${y + 8} a10 10 0 0 1 0-20 a14 14 0 0 1 27 2 a9 9 0 0 1 1 18z"/><path d="M${x} ${y - 6}v14M${x - 5} ${y + 3}l5 5 5-5"/></g>`
    case 'steth': return `<g ${s}><path d="M${x - 12} ${y - 18}v10a10 10 0 0 0 20 0v-10"/><path d="M${x - 2} ${y + 2}v6a10 10 0 0 0 20 0v-4"/><circle cx="${x + 18}" cy="${y}" r="4"/></g>`
    case 'people': return `<g ${s}><circle cx="${x}" cy="${y - 8}" r="7"/><path d="M${x - 13} ${y + 15}a13 11 0 0 1 26 0"/><circle cx="${x - 15}" cy="${y - 4}" r="5"/><circle cx="${x + 15}" cy="${y - 4}" r="5"/></g>`
    case 'chart': return `<g fill="#fff"><rect x="${x - 14}" y="${y}" width="7" height="12" rx="1.5"/><rect x="${x - 3}" y="${y - 8}" width="7" height="20" rx="1.5"/><rect x="${x + 8}" y="${y - 16}" width="7" height="28" rx="1.5"/></g>`
    case 'ai': return `<g ${s}><rect x="${x - 15}" y="${y - 10}" width="30" height="22" rx="6"/><path d="M${x} ${y - 10}v-7"/><circle cx="${x}" cy="${y - 19}" r="2.5"/></g><text x="${x}" y="${y + 6}" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">AI</text>`
  }
}

/** Hexagon node: outer halo hex, filled hex, icon. */
const hexNode = (x: number, y: number, kind: Kind, t: Theme, r = 42, hot = false) => hot
  ? `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="url(#hg)"/><path d="${hexpath(x, y, r + 8)}" fill="none" stroke="${t.highlight}" stroke-opacity=".6" stroke-width="2" stroke-dasharray="3 5"/>` +
    `<path d="${hexpath(x, y, r)}" fill="${t.bg[2]}"/><path d="${hexpath(x, y, r)}" fill="${t.highlight}" fill-opacity=".22" stroke="${t.highlight}" stroke-width="3"/>${icon(kind, x, y)}`
  : `<path d="${hexpath(x, y, r + 8)}" fill="none" stroke="${t.line[1]}" stroke-opacity=".3" stroke-width="2"/>` +
  `<path d="${hexpath(x, y, r)}" fill="${t.bg2}" fill-opacity=".6" stroke="${t.line[1]}" stroke-width="2.5"/>${icon(kind, x, y)}`

/** Circle node (the original's EVV heart). */
const circleNode = (x: number, y: number, kind: Kind, t: Theme, r = 42) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${t.bg2}" fill-opacity=".6" stroke="${t.line[0]}" stroke-opacity=".7" stroke-width="2.5"/>${icon(kind, x, y)}`

/** The white ➕ hub with its glow and dashed ring. */
const hub = (x: number, y: number, t: Theme, r = 58) => {
  const k = r / 58
  return `<circle cx="${x}" cy="${y}" r="${130 * k}" fill="url(#hubglow)"/>` +
    `<circle cx="${x}" cy="${y}" r="${72 * k}" fill="none" stroke="${t.line[0]}" stroke-opacity=".5" stroke-width="2" stroke-dasharray="3 7"/>` +
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${51 * k}" fill="${t.bg[0]}"/>` +
    `<path d="M-10 -30h20v20h20v20h-20v20h-20v-20h-20v-20h20z" fill="#fff" transform="translate(${x} ${y}) scale(${k})"/>`
}

/** Label factory: the highlighted team becomes a glowing pill (same look as the Neural versions). */
const labeler = (HL: string | null, t: Theme) => (x: number, y: number, s: string, op = 1) =>
  s === HL ? hotPill(x, y - 8, s, t, 22, 38) : text(x, y, s, op)

const text = (x: number, y: number, s: string, op = 1, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" class="lb"${op < 1 ? ` opacity="${op}"` : ''}>${esc(s)}</text>`

type Box = { x0: number; x1: number; y0: number; y1: number }
/** Circuit traces (straight, 45°, straight) with end dots and a few ‹‹‹‹‹ chevrons, inside a box. */
function traces(t: Theme, seed: number, n: number, box: Box, chevrons = 0) {
  const r = rng(seed)
  const cols = [t.line[0], t.line[1], t.halo]
  let o = ''
  for (let i = 0; i < n; i++) {
    const c = r.choice(cols)
    const x0 = r.uniform(box.x0, box.x1 - 160), y0 = r.uniform(box.y0, box.y1)
    const x1 = x0 + r.uniform(40, 160), dy = r.choice([-1, 1]) * r.uniform(10, 40)
    const y1 = Math.min(box.y1, Math.max(box.y0, y0 + dy))
    const x2 = Math.min(box.x1, x1 + Math.abs(y1 - y0) + r.uniform(60, 220))
    o += `<path d="M${f0(x0)} ${f0(y0)} H${f0(x1)} L${f0(x1 + Math.abs(y1 - y0))} ${f0(y1)} H${f0(x2)}" stroke="${c}" stroke-opacity=".45" stroke-width="2" fill="none"/>` +
      `<circle cx="${f0(x0)}" cy="${f0(y0)}" r="3" fill="${c}" opacity=".7"/><circle cx="${f0(x2)}" cy="${f0(y1)}" r="3.5" fill="${c}" opacity=".9"/>`
  }
  for (let i = 0; i < chevrons; i++) {
    const c = r.choice([t.line[0], t.line[1]])
    o += `<text x="${f0(r.uniform(box.x0, box.x1 - 80))}" y="${f0(r.uniform(box.y0 + 10, box.y1))}" fill="${c}" opacity=".55" font-size="22" font-weight="600" letter-spacing="1">${r.choice(['›››››', '‹‹‹‹‹'])}</text>`
  }
  return o
}

/** Shared defs for this family: hub glow and a left-edge fade for the top band. */
const extraDefs = (t: Theme) =>
  `<defs><radialGradient id="hubglow"><stop offset="0" stop-color="${t.halo}" stop-opacity=".5"/><stop offset="1" stop-color="${t.halo}" stop-opacity="0"/></radialGradient>
<linearGradient id="lfade" gradientUnits="userSpaceOnUse" x1="580" y1="0" x2="820" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
<mask id="lmask"><rect width="1920" height="1080" fill="url(#lfade)"/></mask></defs>`

const links = (hx: number, hy: number, pts: [number, number][], t: Theme, hot: boolean[] = []) =>
  pts.map(([x, y], i) => hot[i]
    ? `<path d="M${hx} ${hy} L${x} ${y}" stroke="${t.highlight}" stroke-opacity=".95" stroke-width="3"/>`
    : `<path d="M${hx} ${hy} L${x} ${y}" stroke="${t.line[0]}" stroke-opacity=".55" stroke-width="2"/>`).join('')

/** System chips under the title (#09/#11). Moved up from the bottom-left, where Teams puts the name card. */
function chips(t: Theme, o0: RenderOpts) {
  // Start below whatever the title block ends with (pill, department line or title), see chrome() in shared.ts.
  const dept = o0.dept ?? 'above', pill = o0.highlight && o0.pill !== false
  const end = pill ? { above: 500, below: 510, off: 440 }[dept] : { above: 404, below: 420, off: 340 }[dept]
  const names = ['PCDU', 'MES', 'NCAnalytics', 'HCBS', 'IO', 'EPS', 'MIS', 'PDM/CVO']
  let o = `<text x="172" y="${end + 48}" font-size="18" font-weight="600" letter-spacing="3" fill="${t.dept}">SYSTEMS</text>`
  let x = 172, y = end + 70
  for (const s of names) {
    const w = s.length * 11.5 + 36
    if (x + w > 560) { x = 172; y += 54 }
    o += s === o0.highlight
      ? `<rect x="${f0(x)}" y="${y}" width="${f0(w)}" height="44" rx="22" fill="${t.highlight}" fill-opacity=".2" stroke="${t.highlight}" stroke-width="2.5"/>` +
        `<text x="${f0(x + w / 2)}" y="${y + 29}" text-anchor="middle" font-size="20" font-weight="800" fill="${t.pillText}">${esc(s)}</text>`
      : `<rect x="${f0(x)}" y="${y}" width="${f0(w)}" height="44" rx="22" fill="#fff" fill-opacity=".07" stroke="${t.line[0]}" stroke-opacity=".4" stroke-width="2"/>` +
        `<text x="${f0(x + w / 2)}" y="${y + 29}" text-anchor="middle" font-size="20" font-weight="600" fill="${t.label}">${esc(s)}</text>`
    x += w + 10
  }
  return o
}

// ---------- #01 Original, redrawn ----------
export function hubOriginal({ theme: t = THEME, highlight: HL }: RenderOpts) {
  const lb = labeler(HL, t)
  let o = extraDefs(t)
  o += `<g mask="url(#lmask)">${traces(t, 101, 26, { x0: 600, x1: 1860, y0: 30, y1: 320 }, 12)}</g>`
  const H: [number, number] = [1230, 150]
  o += links(H[0], H[1], [[1395, 150], [1455, 273]], t)
  o += hub(H[0], H[1], t, 52)
  o += hexNode(1395, 150, 'clip', t, 38) + circleNode(1542, 150, 'heart', t, 38) + hexNode(1685, 145, 'steth', t, 38)
  o += hexNode(1455, 273, 'cloud', t, 38) + hexNode(1735, 250, 'people', t, 34) + hexNode(1818, 318, 'chart', t, 30) + icon('ai', 1838, 214)
  const L: [number, number, string][] = [
    [660, 64, 'MES'], [668, 150, 'PCDU'], [702, 240, 'HCBS'], [960, 90, 'PBA'], [897, 178, 'NCAnalytics'], [1090, 160, 'IO'],
    [1420, 66, 'T-MSIS'], [1277, 262, 'NCTracks'], [1800, 92, 'PASRR'], [1790, 178, 'MIS'], [1552, 232, 'EVV'],
    [1540, 336, 'EPS'], [1660, 330, 'PDM/CVO'], [1818, 386, 'DAP'],
  ]
  o += L.map(([x, y, s]) => lb(x, y, s)).join('')
  return o
}

// ---------- #02 First redesign ----------
export function hubFirst({ theme: t = THEME, highlight: HL }: RenderOpts) {
  const lb = labeler(HL, t)
  let o = extraDefs(t)
  o += `<g mask="url(#lmask)">${traces(t, 202, 18, { x0: 600, x1: 1400, y0: 40, y1: 310 }, 8)}</g>`
  const H: [number, number] = [1580, 250]
  const N: [number, number, Kind, string, number][] = [
    [1400, 120, 'clip', 'PBA', -62], [1780, 110, 'heart', 'EVV', -62], [1450, 390, 'cloud', 'NCTracks', 76],
    [1790, 380, 'steth', 'PASRR', 76], [1620, 500, 'people', 'T-MSIS', 76], [1480, 610, 'ai', 'AI', 74], [1790, 590, 'chart', 'DAP', 74],
  ]
  o += links(H[0], H[1], N.map(([x, y]) => [x, y]), t, N.map((n) => n[3] === HL)) + hub(H[0], H[1], t)
  for (const [x, y, k, s, dy] of N) o += hexNode(x, y, k, t, 42, s === HL) + lb(x, y + dy, s)
  // The systems without an icon, quieter, across the top band.
  const F: [number, number, string][] = [
    [720, 90, 'MES'], [900, 190, 'PCDU'], [1080, 100, 'NCAnalytics'], [740, 280, 'HCBS'], [1240, 220, 'IO'], [1060, 290, 'EPS'], [1250, 70, 'MIS'],
  ]
  o += F.map(([x, y, s]) => lb(x, y, s, 0.6)).join('') + lb(1270, 150, 'PDM/CVO', 0.6)
  return o
}

// ---------- #09 Hub with system chips / #11 Simplified hub ----------
const HUB09: [number, number] = [1650, 250]
const NODES09: [number, number, Kind, string, number][] = [
  [1470, 120, 'clip', 'PBA', -62], [1805, 120, 'heart', 'EVV', -62], [1470, 370, 'cloud', 'NCTracks', 76],
  [1805, 370, 'steth', 'PASRR', 76], [1650, 480, 'people', 'T-MSIS', 76], [1490, 590, 'ai', 'AI', 74], [1805, 590, 'chart', 'DAP', 74],
]
function hubNetwork(t: Theme, withTraces: boolean, opts: RenderOpts) {
  const HL = opts.highlight, lb = labeler(HL, t)
  let o = extraDefs(t)
  if (withTraces) o += traces(t, 7, 6, { x0: 1400, x1: 1860, y0: 170, y1: 540 }, 2)
  o += links(HUB09[0], HUB09[1], NODES09.map(([x, y]) => [x, y]), t, NODES09.map((n) => n[3] === HL)) + hub(HUB09[0], HUB09[1], t)
  for (const [x, y, k, s, dy] of NODES09) o += hexNode(x, y, k, t, 42, s === HL) + lb(x, y + dy, s)
  return o + chips(t, opts)
}
export const hubChips = (o: RenderOpts) => hubNetwork(o.theme ?? THEME, true, o)
export const hubSimple = (o: RenderOpts) => hubNetwork(o.theme ?? THEME, false, o)
