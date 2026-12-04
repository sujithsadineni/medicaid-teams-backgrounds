export type Project = { id: string; label: string; fullName?: string }

// Short names come from the kit (§4). Full names are unconfirmed, so only PCDU has one.
export const SYSTEMS = ['NCTracks', 'MES', 'MIS', 'PCDU', 'PBA', 'T-MSIS', 'PASRR', 'HCBS', 'NCAnalytics', 'IO', 'EVV', 'EPS', 'PDM/CVO', 'DAP', 'AI'] as const

const FULL: Record<string, string> = { PCDU: 'Plan Contract Deliverables Unit' }

export const ALL: Project = { id: 'all', label: 'All of Medicaid IT' }

export const PROJECTS: Project[] = [
  ALL,
  ...SYSTEMS.map((label) => ({ id: label.toLowerCase().replace(/[^a-z0-9]+/g, '-'), label, fullName: FULL[label] })),
]

export const projectById = (id: string | null) => PROJECTS.find((p) => p.id === id) ?? ALL
/** Highlight name for the renderers: null for the neutral option. */
export const highlightOf = (p: Project) => (p.id === 'all' ? null : p.label)
