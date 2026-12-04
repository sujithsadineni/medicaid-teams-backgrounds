// "Neural Network" family. #14/#16/#15 port kit generators/nn.py, #25 ports neural.py.
// Moved into the final layout; strokes raised to 2px for Teams video (kit §3f);
// right-hand pills pulled in to stay 60px off the edge (kit §3a).
import { THEME, type Theme } from '../config/theme'
import { SYSTEMS } from '../config/projects'
import { dust, esc, f1, hotPill, rng, type RenderOpts } from './shared'

const SYS = SYSTEMS as readonly string[]
type P = [number, number]

const tw = (s: string, fs: number) => s.length * fs * 0.62

function pill(x: number, y: number, s: string, t: Theme, fs = 20, h = 40, stroke = t.line[0], hot = false) {
  if (hot) return hotPill(x, y, s, t, fs, h)
  const w = Math.max(tw(s, fs) + 36, 84)
  return `<rect x="${f1(x - w / 2)}" y="${y - h / 2}" width="${f1(w)}" height="${h}" rx="${h / 2}" fill="${t.bg[1]}" stroke="${stroke}" stroke-width="2"/>` +
    `<text x="${x}" y="${f1(y + fs * 0.36)}" text-anchor="middle" font-size="${fs}" font-weight="600" fill="${t.label}">${esc(s)}</text>`
}
/** Horizontal S-curve between two points. */
const edge = (a: P, b: P, c: string, o: number, w = 2) =>
  `<path d="M${f1(a[0])} ${f1(a[1])} C${f1((a[0] + b[0]) / 2)} ${f1(a[1])} ${f1((a[0] + b[0]) / 2)} ${f1(b[1])} ${f1(b[0])} ${f1(b[1])}" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" fill="none"/>`
/** Vertical S-curve. */
const vedge = (a: P, b: P, c: string, o: number, w = 2) =>
  `<path d="M${f1(a[0])} ${f1(a[1])} C${f1(a[0])} ${f1((a[1] + b[1]) / 2)} ${f1(b[0])} ${f1((a[1] + b[1]) / 2)} ${f1(b[0])} ${f1(b[1])}" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" fill="none"/>`

const glowDef = (t: Theme) =>
  `<defs><radialGradient id="nnglow"><stop offset="0" stop-color="${t.halo}" stop-opacity=".5"/><stop offset="1" stop-color="${t.halo}" stop-opacity="0"/></radialGradient></defs>`

function plus(cx: number, cy: number, t: Theme, r = 44) {
  const k = r * 0.52, w = r * 0.36
  return `<circle cx="${cx}" cy="${cy}" r="${r * 2.2}" fill="url(#nnglow)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/><circle cx="${cx}" cy="${cy}" r="${f1(r * 0.86)}" fill="${t.bg[0]}"/>` +
    `<path d="M${f1(cx - w / 2)} ${f1(cy - k)}h${f1(w)}v${f1(k - w / 2)}h${f1(k - w / 2)}v${f1(w)}h-${f1(k - w / 2)}v${f1(k - w / 2)}h-${f1(w)}v-${f1(k - w / 2)}h-${f1(k - w / 2)}v-${f1(w)}h${f1(k - w / 2)}z" fill="#fff"/>`
}

// ---------- #14 Layers: 5 layers × 3 across the top band ----------
export function nnLayers({ theme: t = THEME, highlight: HL }: RenderOpts) {
  const cols = [720, 985, 1250, 1515, 1780], rows = [60, 150, 240]
  const pos: P[] = SYS.map((_, i) => [cols[Math.floor(i / 3)], rows[i % 3]])
  let o = '', hot = ''
  for (let L = 0; L < 4; L++)
    for (let a = 0; a < 3; a++)
      for (let b = 0; b < 3; b++) {
        const i = L * 3 + a, j = (L + 1) * 3 + b, p = pos[i], q = pos[j]
        if (SYS[i] === HL || SYS[j] === HL) hot += edge([p[0] + 62, p[1]], [q[0] - 62, q[1]], t.highlight, 0.95, 2.6)
        else o += edge([p[0] + 62, p[1]], [q[0] - 62, q[1]], t.line[0], 0.35)
      }
  return o + hot + pos.map(([x, y], i) => pill(x, y, SYS[i], t, 21, 44, t.line[0], SYS[i] === HL)).join('')
}

// ---------- #16 Hub: two sides converge into the ➕ hub ----------
export function nnHub({ theme: t = THEME, highlight: HL }: RenderOpts) {
  const hub: P = [1250, 150]
  const ys = [52, 116, 180, 244]
  const L1: P[] = ys.map((y) => [700, y]), L2: P[] = ys.map((y) => [955, y])
  const R1: P[] = ys.map((y) => [1560, y]), R2: P[] = [84, 148, 212].map((y) => [1790, y])
  const side = [...L1, ...L2, ...R1, ...R2]
  // Edges touching the highlighted pill go gold and are drawn last, on top.
  const name = (p: P) => SYS[side.indexOf(p)]
  let o = glowDef(t), hot = ''
  const add = (a: P, b: P, c: string, op: number, from: P | null, to: P | null) => {
    if ((from && name(from) === HL) || (to && name(to) === HL)) hot += edge(a, b, t.highlight, 0.95, 2.6)
    else o += edge(a, b, c, op)
  }
  for (const a of L1) for (const b of L2) add([a[0] + 58, a[1]], [b[0] - 58, b[1]], t.line[0], 0.3, a, b)
  for (const b of L2) add([b[0] + 58, b[1]], [hub[0] - 50, hub[1]], t.line[1], 0.6, b, null)
  for (const b of R1) add([hub[0] + 50, hub[1]], [b[0] - 80, b[1]], t.line[1], 0.6, null, b)
  for (const a of R1) for (const b of R2) add([a[0] + 80, a[1]], [b[0] - 58, b[1]], t.line[0], 0.3, a, b)
  return o + hot + plus(hub[0], hub[1], t) + side.map(([x, y], i) => pill(x, y, SYS[i], t, 18, 36, t.line[0], SYS[i] === HL)).join('')
}

// ---------- #15 Navy Gold: two labelled rows with a hidden layer between ----------
export function nnNavyGold({ theme: t = THEME, highlight: HL }: RenderOpts) {
  const gold = t.seal // stays gold in every theme: it's the point of this version
  const xs8 = Array.from({ length: 8 }, (_, i) => 690 + i * 158), xs7 = Array.from({ length: 7 }, (_, i) => 769 + i * 158)
  const hid: P[] = Array.from({ length: 12 }, (_, i) => [690 + i * 100, 150])
  let o = '', hot = ''
  xs8.forEach((x, i) => { for (const h of hid) if (SYS[i] === HL) hot += vedge([x, 72], h, t.highlight, 0.85, 2.6); else o += vedge([x, 72], h, gold, 0.16) })
  for (const h of hid) xs7.forEach((x, i) => { if (SYS[8 + i] === HL) hot += vedge(h, [x, 232], t.highlight, 0.85, 2.6); else o += vedge(h, [x, 232], gold, 0.16) })
  o += hot + hid.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${t.bg[1]}" stroke="${gold}" stroke-width="2.5"/>`).join('')
  o += xs8.map((x, i) => pill(x, 52, SYS[i], t, 18, 36, gold, SYS[i] === HL)).join('')
  o += xs7.map((x, i) => pill(x, 252, SYS[8 + i], t, 18, 36, gold, SYS[8 + i] === HL)).join('')
  return o
}

// ---------- #25 Neural: 8 layers, labelled nodes, pulses ----------
const R = [55, 125, 195, 265]
const LAYERS: P[][] = [
  ...[660, 830, 1000, 1170, 1340, 1510].map((x) => R.map((y): P => [x, y])),
  [60, 180, 300, 420, 540].map((y): P => [1680, y]),
  [110, 230, 350, 470, 590].map((y): P => [1850, y]),
]
const LABEL: Record<string, string> = {
  '660,55': 'NCTracks', '660,195': 'MES', '830,125': 'MIS', '830,265': 'PCDU', '1000,55': 'PBA', '1000,195': 'T-MSIS',
  '1170,125': 'PASRR', '1170,265': 'HCBS', '1340,55': 'NCAnalytics', '1340,195': 'IO', '1510,125': 'EVV', '1510,265': 'EPS',
  '1680,420': 'DAP', '1850,350': 'PDM/CVO', '1850,590': 'AI',
}
const bez = (a: P, b: P, u: number): P => {
  const mx = (a[0] + b[0]) / 2
  return [(1 - u) ** 3 * a[0] + 3 * (1 - u) ** 2 * u * mx + 3 * (1 - u) * u * u * mx + u ** 3 * b[0], (1 - u) ** 3 * a[1] + 3 * (1 - u) ** 2 * u * a[1] + 3 * (1 - u) * u * u * b[1] + u ** 3 * b[1]]
}

export function nnNeural({ theme: t = THEME, highlight: HL }: RenderOpts) {
  const r = rng(5)
  const hk = Object.keys(LABEL).find((k) => LABEL[k] === HL)
  const hp: P | null = hk ? (hk.split(',').map(Number) as P) : null
  const isHp = (p: P) => !!hp && p[0] === hp[0] && p[1] === hp[1]
  let E = '', G = '', Pz = ''
  for (let L = 0; L < LAYERS.length - 1; L++)
    for (const a of LAYERS[L])
      for (const b of LAYERS[L + 1]) {
        const mx = (a[0] + b[0]) / 2
        const d = `M${a[0]} ${a[1]} C${mx} ${a[1]} ${mx} ${b[1]} ${b[0]} ${b[1]}`
        const op = r.uniform(0.14, 0.34).toFixed(2) // always drawn from the PRNG so the scatter doesn't move with the highlight
        if (isHp(a) || isHp(b)) {
          // Gold edge with one pulse at t = .55 (neural.py).
          const [px, py] = bez(a, b, 0.55)
          G += `<path d="${d}" stroke="${t.highlight}" stroke-width="2.6" fill="none" stroke-opacity=".95"/><circle cx="${f1(px)}" cy="${f1(py)}" r="3.2" fill="${t.core}" filter="url(#g2)"/>`
        } else E += `<path d="${d}" stroke="url(#ln)" stroke-width="2" fill="none" stroke-opacity="${op}"/>`
        if (r.random() < 0.06 && !(isHp(a) || isHp(b))) {
          const [x, y] = bez(a, b, r.uniform(0.25, 0.75))
          Pz += `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.6" fill="${t.dust}" filter="url(#g2)"/>`
        }
      }
  let N = ''
  for (const layer of LAYERS)
    for (const [x, y] of layer)
      N += isHp([x, y])
        ? `<circle cx="${x}" cy="${y}" r="80" fill="url(#hg)"/><circle cx="${x}" cy="${y}" r="22" fill="none" stroke="${t.highlight}" stroke-opacity=".5" stroke-dasharray="3 5" stroke-width="1.5"/>` +
          `<circle cx="${x}" cy="${y}" r="13" fill="${t.bg[2]}" stroke="${t.highlight}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="6" fill="${t.core}" filter="url(#gg)"/>`
        : LABEL[`${x},${y}`]
        ? `<circle cx="${x}" cy="${y}" r="22" fill="url(#halo)"/><circle cx="${x}" cy="${y}" r="9" fill="${t.bg[1]}" stroke="${t.ring}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="4" fill="#fff" filter="url(#g2)"/>`
        : `<circle cx="${x}" cy="${y}" r="6" fill="${t.bg[1]}" stroke="${t.ring}" stroke-opacity=".75" stroke-width="2"/>`
  let LB = ''
  for (const [k, s] of Object.entries(LABEL)) {
    const [x, y] = k.split(',').map(Number)
    const w = s.length * 12.2 + 26, x0 = x >= 1850 ? x - 22 - w : x + 20
    if (s === HL) { const hw = s.length * 20 * 0.66 + 40; LB += hotPill(x >= 1850 ? x - 22 - hw / 2 : x + 20 + hw / 2, y, s, t, 20, 36); continue }
    LB += `<rect x="${f1(x0)}" y="${y - 17}" width="${f1(w)}" height="34" rx="17" fill="${t.bg[1]}" fill-opacity=".92" stroke="${t.line[0]}" stroke-opacity=".55" stroke-width="2"/>` +
      `<text x="${f1(x0 + w / 2)}" y="${y + 7}" text-anchor="middle" font-size="19" font-weight="600" fill="${t.label}" letter-spacing=".3">${esc(s)}</text>`
  }
  return dust(t, 9, 120) + E + G + Pz + N + LB
}
