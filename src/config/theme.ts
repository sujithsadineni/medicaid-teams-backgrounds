// Background colour themes. Carbon Cyan is the kit's final palette (§3c); the other four
// come from generators/const_hl.py THEMES, mapped onto the same tokens.
export interface Theme {
  id: string
  name: string
  /** Main radial background: centre, middle (45%), edge. */
  bg: [string, string, string]
  /** Secondary bottom-left glow. */
  bg2: string
  /** Line gradient start → end. */
  line: [string, string]
  halo: string
  highlight: string
  core: string
  pillText: string
  label: string
  dept: string
  ring: string
  grid: string
  mesh: string
  dust: string
  seal: string
}

export const CARBON_CYAN: Theme = {
  id: 'carbon-cyan', name: 'Carbon Cyan',
  bg: ['#1a2a55', '#0b1533', '#02050f'], bg2: '#22306b', line: ['#9fb8f0', '#8a8fd8'], halo: '#8fa8ff',
  highlight: '#46e6ff', core: '#eafcff', pillText: '#c9f8ff',
  label: '#eef3ff', dept: '#d2def7', ring: '#c8d6ff', grid: '#9fb8f0', mesh: '#a9bcf5', dust: '#e3ecff', seal: '#ffd86b',
}

const GOLD = { highlight: '#ffd36b', core: '#fff6d8', pillText: '#ffe9a8' }

export const THEMES: Theme[] = [
  CARBON_CYAN,
  {
    id: 'midnight-gold', name: 'Midnight Gold', ...GOLD,
    bg: ['#1f4ea6', '#102d68', '#050f27'], bg2: '#2a3f9e', line: ['#6fd6ff', '#a990ff'], halo: '#5fd4ff',
    label: '#ffffff', dept: '#a9cdf2', ring: '#8fdcff', grid: '#8fdcff', mesh: '#a9cdf2', dust: '#cfe9ff', seal: '#ffd86b',
  },
  {
    id: 'aurora', name: 'Aurora', ...GOLD,
    bg: ['#3a2f8f', '#1c1650', '#07061c'], bg2: '#0f6b7a', line: ['#5ff0d0', '#b48cff'], halo: '#46e8c8',
    label: '#ffffff', dept: '#c5bdf0', ring: '#8ff5df', grid: '#8ff5df', mesh: '#c5bdf0', dust: '#d9fff6', seal: '#ffd86b',
  },
  {
    id: 'teal-night', name: 'Teal Night', ...GOLD,
    bg: ['#127082', '#0a3d4c', '#03141b'], bg2: '#1a4f6b', line: ['#6ff0e0', '#7fb8ff'], halo: '#4fe3d0',
    label: '#ffffff', dept: '#9fd3d0', ring: '#9ff3ea', grid: '#9ff3ea', mesh: '#9fd3d0', dust: '#dffcf8', seal: '#ffd86b',
  },
  {
    id: 'carolina-sky', name: 'Carolina Sky', ...GOLD,
    bg: ['#4a8ee0', '#2258a8', '#0c2a5e'], bg2: '#3a5fc0', line: ['#eef8ff', '#cfdcff'], halo: '#ffffff',
    label: '#ffffff', dept: '#e0ecff', ring: '#ffffff', grid: '#e0ecff', mesh: '#e0ecff', dust: '#ffffff', seal: '#ffd86b',
  },
]

/** Kept for existing imports: the default theme. */
export const THEME = CARBON_CYAN

const mix = (hex: string, to: number, k: number) =>
  '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, '0')).join('')

/** A theme from one picked colour: it becomes the background; lines and labels stay Carbon Cyan. */
export const customTheme = (hex: string): Theme => ({
  ...CARBON_CYAN, id: 'custom', name: 'Custom',
  bg: [hex, mix(hex, 0, 0.55), mix(hex, 0, 0.9)], bg2: mix(hex, 255, 0.1),
})

export const themeById = (id: string | null, custom: string) =>
  id === 'custom' ? customTheme(custom) : THEMES.find((t) => t.id === id) ?? CARBON_CYAN
