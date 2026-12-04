import { Delaunay } from 'd3-delaunay'
import { THEME } from '../config/theme'
import { POS, dust, f0, hstar, label, rng, type Pt, type RenderOpts } from './shared'

const NAMES = Object.keys(POS)
const BASE = Object.values(POS)

// Geometry depends only on the seed, so build it once.
const r0 = rng(12)
const EXTRA: Pt[] = []
while (EXTRA.length < 14) {
  const x = r0.uniform(600, 1860), y = r0.uniform(20, 700)
  if (x < 1420 && y > 300) continue
  if (Math.min(...[...BASE, ...EXTRA].map(([a, b]) => (x - a) ** 2 + (y - b) ** 2)) < 85 ** 2) continue
  EXTRA.push([x, y])
}
const ALLP: Pt[] = [...BASE, ...EXTRA]
const TRIS: [number, number, number][] = []
{
  const tri = Delaunay.from(ALLP).triangles
  for (let i = 0; i < tri.length; i += 3) {
    const s: [number, number, number] = [tri[i], tri[i + 1], tri[i + 2]]
    const P = s.map((k) => ALLP[k])
    const long = P.some((a, j) => Math.hypot(a[0] - P[(j + 1) % 3][0], a[1] - P[(j + 1) % 3][1]) > 260)
    const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3
    if (!long && !(cx < 1420 && cy > 290)) TRIS.push(s)
  }
}
const EDGES = [...new Set(TRIS.flatMap((s) => [0, 1, 2].map((j) => [s[j], s[(j + 1) % 3]].sort((a, b) => a - b).join(','))))]
  .map((k) => k.split(',').map(Number) as [number, number])

export function crystalMesh({ highlight: HL, theme: t = THEME }: RenderOpts) {
  const C = t.highlight
  const hi = HL ? NAMES.indexOf(HL) : -1
  const r = rng(13)
  let o = ''
  for (const s of TRIS) {
    const P = s.map((k) => ALLP[k]), hot = s.includes(hi)
    const fo = r.uniform(0.02, 0.09)
    o += `<path d="M${f0(P[0][0])} ${f0(P[0][1])} L${f0(P[1][0])} ${f0(P[1][1])} L${f0(P[2][0])} ${f0(P[2][1])}Z" fill="${hot ? C : t.halo}" fill-opacity="${hot ? 0.16 : fo.toFixed(3)}"/>`
  }
  for (const [a, b] of EDGES) {
    const [A, B] = [ALLP[a], ALLP[b]], hot = a === hi || b === hi, main = a < 15 && b < 15
    o += `<path d="M${f0(A[0])} ${f0(A[1])} L${f0(B[0])} ${f0(B[1])}" stroke="${hot ? C : t.mesh}" stroke-opacity="${hot ? 0.95 : main ? 0.65 : 0.35}" stroke-width="${hot ? 3 : main ? 2.2 : 2}"/>`
  }
  for (const [x, y] of EXTRA) o += `<circle cx="${f0(x)}" cy="${f0(y)}" r="3" fill="${t.ring}" opacity=".7"/>`
  for (const [name, [x, y]] of Object.entries(POS)) {
    o += (name === HL ? hstar(x, y, t) : `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="#fff" transform="rotate(45 ${x} ${y})" filter="url(#g2)"/>`) + label(HL, name, x, y)
  }
  return dust(t, 7, 80) + o
}
