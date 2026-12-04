import { THEME } from '../config/theme'
import { CHAIN, POS, dust, f0, hstar, label, rng, type Pt, type RenderOpts } from './shared'

/** PCB-style trace: straight, 45° chamfer, straight. */
function trace([x1, y1]: Pt, [x2, y2]: Pt) {
  const dx = x2 - x1, dy = y2 - y1, sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1
  if (Math.abs(dx) > Math.abs(dy)) {
    const k = x1 + (sx * (Math.abs(dx) - Math.abs(dy))) / 2
    return `M${x1} ${y1} H${f0(k)} L${f0(k + sx * Math.abs(dy))} ${y2} H${x2}`
  }
  const k = y1 + (sy * (Math.abs(dy) - Math.abs(dx))) / 2
  return `M${x1} ${y1} V${f0(k)} L${x2} ${f0(k + sy * Math.abs(dx))} V${y2}`
}

export function circuitSky({ highlight: HL, theme: t = THEME }: RenderOpts) {
  const C = t.highlight
  const r = rng(4)
  let o = ''
  // 22 faint stubs, each kept wholly inside the safe zone (kit §3a) and 60px off the right edge.
  for (let n = 0; n < 22; ) {
    let x = r.uniform(600, 1880)
    const y = r.random() < 0.6 ? r.uniform(20, 300) : r.uniform(300, 700)
    if (x < 1420 && y > 300) x = r.uniform(1440, 1880)
    const L = r.uniform(60, 180), d = r.choice([1, -1])
    const lo = Math.min(x, x + d * (L + 60)), hi = Math.max(x, x + d * (L + 60))
    const inTop = y + 20 <= 300 && lo >= 600, inRight = lo >= 1420 && y + 20 <= 700
    if (hi > 1860 || !(inTop || inRight)) continue
    n++
    o += `<path d="M${f0(x)} ${f0(y)} h${f0(d * L)} l${d * 20} 20 h${d * 40}" stroke="${t.grid}" stroke-opacity=".25" stroke-width="2" fill="none"/><circle cx="${f0(x)}" cy="${f0(y)}" r="2.5" fill="none" stroke="${t.grid}" stroke-opacity=".3" stroke-width="2"/>`
  }
  for (const [a, b] of CHAIN) {
    const hot = HL === a || HL === b, d = trace(POS[a], POS[b])
    if (hot) o += `<path d="${d}" stroke="${C}" stroke-width="8" stroke-opacity=".3" fill="none" filter="url(#soft)"/>`
    o += `<path d="${d}" stroke="${hot ? C : t.mesh}" stroke-opacity="${hot ? 1 : 0.75}" stroke-width="${hot ? 3.2 : 2.4}" fill="none" stroke-linejoin="round"/>`
  }
  for (const [name, [x, y]] of Object.entries(POS)) {
    o += name === HL
      ? hstar(x, y, t)
      : `<circle cx="${x}" cy="${y}" r="22" fill="url(#halo)"/><circle cx="${x}" cy="${y}" r="10" fill="${t.bg[1]}" stroke="${t.ring}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4.5" fill="#fff" filter="url(#g2)"/>`
    o += label(HL, name, x, y)
  }
  return dust(t, 8, 110) + o
}
