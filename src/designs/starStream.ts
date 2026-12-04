import { THEME } from '../config/theme'
import { SYSTEMS } from '../config/projects'
import { dust, esc, f0, f1, f2, hstar, label, rng, star, type Pt, type RenderOpts } from './shared'

const STREAM: Pt[] = [[660, 150], [770, 90], [880, 175], [990, 100], [1100, 190], [1210, 110], [1320, 200], [1430, 115], [1545, 195], [1660, 105], [1790, 175], [1830, 320], [1720, 440], [1840, 545], [1700, 630]]
const ORDER = SYSTEMS

/** Catmull-Rom spline through the points, as cubic Béziers. */
function spline(pts: Pt[]) {
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = i > 0 ? pts[i - 1] : pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = i + 2 < pts.length ? pts[i + 2] : p2
    d += ` C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]} ${p2[1]}`
  }
  return d
}

export function starStream({ highlight: HL, theme: t = THEME }: RenderOpts) {
  const C = t.highlight
  const path = spline(STREAM)
  let o = `<path d="${path}" stroke="${t.halo}" stroke-opacity=".35" stroke-width="46" fill="none" stroke-linecap="round" filter="url(#soft)"/>`
  o += `<path d="${path}" stroke="url(#ln)" stroke-opacity=".9" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
  o += `<path d="${path}" stroke="${t.ring}" stroke-opacity=".35" stroke-width="2" fill="none" stroke-dasharray="2 10" transform="translate(0 14)"/>`
  o += `<path d="${path}" stroke="${t.ring}" stroke-opacity=".25" stroke-width="2" fill="none" stroke-dasharray="2 14" transform="translate(0 -14)"/>`
  const r = rng(8)
  for (let i = 0; i < STREAM.length - 1; i++) {
    const [[x1, y1], [x2, y2]] = [STREAM[i], STREAM[i + 1]]
    for (let k = 0; k < 7; k++) {
      const u = r.random(), x = x1 + (x2 - x1) * u + r.gauss(0, 10), y = y1 + (y2 - y1) * u + r.gauss(0, 16)
      o += `<circle cx="${f0(x)}" cy="${f0(y)}" r="${r.choice([1.3, 1.7, 2.1])}" fill="${t.dust}" opacity="${f2(r.uniform(0.35, 0.8))}"/>`
    }
  }
  const h = HL ? ORDER.indexOf(HL as (typeof ORDER)[number]) : -1
  if (h >= 0) {
    const seg = spline(STREAM.slice(Math.max(0, h - 1), h + 2))
    o += `<path d="${seg}" stroke="${C}" stroke-width="12" stroke-opacity=".35" fill="none" filter="url(#soft)" stroke-linecap="round"/><path d="${seg}" stroke="${C}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
  }
  ORDER.forEach((name, i) => {
    const [x, y] = STREAM[i], hot = name === HL
    o += hot ? hstar(x, y, t) : star(x, y, 6.5)
    if (i >= 11) {
      // A highlighted PDM/CVO would run off the right edge, so it flips to the left of its star.
      const right = x > 1780 || i === 13 || (hot && i === 12)
      o += label(HL, name, x, y, 8, right ? 'end' : 'start', right ? -26 : 26)
    } else {
      const up = y < 140
      const ty = up ? y - 26 - (hot ? 10 : 0) : y + 44 + (hot ? 10 : 0)
      o += `<text x="${x}" y="${ty}" text-anchor="middle" class="${hot ? 'hl' : 'lb'}">${esc(name)}</text>`
    }
  })
  return dust(t, 6) + o
}
