import { starStream } from './starStream'
import { starChart } from './starChart'
import { crystalMesh } from './crystalMesh'
import { circuitSky } from './circuitSky'
import { frame, type Assets, type RenderOpts } from './shared'

export type Design = {
  id: string; name: string; description: string; body: (o: RenderOpts) => string
  /** A design with its own layout (title, seal, pill) draws the whole SVG instead of going through frame(). */
  full?: (o: RenderOpts, a: Assets) => string
}

export const DESIGNS: Design[] = [
  { id: 'star-stream', name: 'Star Stream', description: 'One flowing ribbon of stars. Calmest behind a face.', body: starStream },
  { id: 'star-chart', name: 'Star Chart', description: 'Constellation over a celestial grid.', body: starChart },
  { id: 'crystal-mesh', name: 'Crystal Mesh', description: 'Faceted triangles linking every system.', body: crystalMesh },
  { id: 'circuit-sky', name: 'Circuit Sky', description: 'Systems joined by circuit-board traces.', body: circuitSky },
]


/** Full 1920×1080 SVG string with fonts and seal embedded. */
export const render = (d: Design, opts: RenderOpts, assets: Assets) => (d.full ? d.full(opts, assets) : frame(d.body(opts), opts, assets))
export type { Assets, RenderOpts }
