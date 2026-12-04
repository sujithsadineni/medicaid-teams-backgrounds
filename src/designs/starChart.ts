import { THEME } from '../config/theme'
import { CHAIN, POS, dust, f1, f0, hstar, label, rng, star, type RenderOpts } from './shared'

export function starChart({ highlight: HL, theme: t = THEME }: RenderOpts) {
  const C = t.highlight
  const cx = 1250, cy = -1500
  let g = ''
  for (let r = 1560; r < 2300; r += 95) g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.grid}" stroke-opacity=".26" stroke-width="2"/>`
  for (let a = -40; a <= 40; a += 6) {
    const th = ((90 + a) * Math.PI) / 180
    g += `<path d="M${f0(cx + 1500 * Math.cos(th))} ${f0(cy + 1500 * Math.sin(th))} L${f0(cx + 2400 * Math.cos(th))} ${f0(cy + 2400 * Math.sin(th))}" stroke="${t.grid}" stroke-opacity=".2" stroke-width="2"/>`
  }
  for (let a = -40; a <= 40; a += 2) {
    const th = ((90 + a) * Math.PI) / 180, r = 1845, r2 = r + (a % 6 === 0 ? 9 : 5)
    g += `<path d="M${f1(cx + r * Math.cos(th))} ${f1(cy + r * Math.sin(th))} L${f1(cx + r2 * Math.cos(th))} ${f1(cy + r2 * Math.sin(th))}" stroke="${t.ring}" stroke-opacity=".45" stroke-width="2"/>`
  }
  let E = ''
  for (const [a, b] of CHAIN) {
    const [A, B] = [POS[a], POS[b]], hot = HL === a || HL === b
    E += `<path d="M${A[0]} ${A[1]} L${B[0]} ${B[1]}" stroke="${hot ? C : t.ring}" stroke-opacity="${hot ? 1 : 0.7}" stroke-width="${hot ? 3 : 2}"/>`
  }
  const r = rng(2)
  let N = ''
  for (const [name, [x, y]] of Object.entries(POS)) {
    const mag = r.choice([4.5, 5.5, 6.5, 8])
    if (name === HL) {
      N += hstar(x, y, t) + ([[-52, 0, -40, 0], [40, 0, 52, 0], [0, -52, 0, -40], [0, 40, 0, 52]] as const)
        .map(([a, b, c, d]) => `<path d="M${x + a} ${y + b} L${x + c} ${y + d}" stroke="${C}" stroke-width="2"/>`).join('')
    } else N += star(x, y, mag)
    N += label(HL, name, x, y)
  }
  return `<g mask="url(#safe)">${g}</g>${dust(t, 5)}${E}${N}`
}
