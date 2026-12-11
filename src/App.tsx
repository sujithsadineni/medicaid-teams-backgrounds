import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react'
import { render, type Assets } from './designs'
import { familyById, familyOfDesign, type Family, type Variant } from './designs/families'
import { FamilyTabs } from './components/FamilyTabs'
import { ACCENTS, TEAM_GAP, type Dept, type Labels } from './designs/shared'
import { themeById } from './config/theme'
import { highlightOf, projectById } from './config/projects'
import { exportPng, loadAssets, svgUrl } from './render/exportPng'
import { Filmstrip } from './components/Filmstrip'
import { Inspector, type Accent, type Settings } from './components/Inspector'
import { TeamsPreview } from './components/TeamsPreview'

const params = new URLSearchParams(location.search)
/** ?render=1 shows only the 1920×1080 background, for screenshots and CI. */
const RAW = params.has('render')

const pick = (f: Family, id: string | null) => f.variants.find((v) => v.id === id) ?? f.variants[0] ?? null
const one = <T extends string>(v: string | null, ok: readonly T[], d: T) => (ok.includes(v as T) ? (v as T) : d)

export default function App() {
  // ?family= is only read for old links; new links carry just ?design=.
  const [family, setFamily] = useState(() => familyOfDesign(params.get('design')) ?? familyById(params.get('family')))
  const [variant, setVariant] = useState<Variant | null>(() => pick(family, params.get('design')))
  const [s, setS] = useState<Settings>(() => ({
    project: projectById(params.get('project') ?? 'pcdu'),
    pill: params.get('pill') !== '0',
    dept: one<Dept>(params.get('dept'), ['above', 'below', 'off'], 'above'),
    accent: one<Accent>(params.get('accent'), ['purple', 'white', 'gold', 'sky', 'custom'], 'purple'),
    accentCustom: '#' + (params.get('acolor') ?? 'ff9ad5'),
    labels: one<Labels>(params.get('labels'), ['all', 'none'], 'all'),
    glow: params.get('glow') === '1',
    teamScale: Math.min(1.75, Math.max(0.75, Number(params.get('size')) || 1)),
    teamGap: Math.min(80, Math.max(0, Number(params.get('gap') ?? TEAM_GAP) || 0)),
  }))
  const set = (p: Partial<Settings>) => setS((o) => ({ ...o, ...p }))
  const [themeId, setThemeId] = useState(params.get('theme') ?? 'midnight-gold')
  const [custom, setCustom] = useState('#' + (params.get('color') ?? '1a2a55'))
  const [assets, setAssets] = useState<Assets | null>(null)
  const [loadErr, setLoadErr] = useState('')

  useEffect(() => { loadAssets().then(setAssets, () => setLoadErr('Could not load the seal or fonts. Check your connection and reload.')) }, [])

  // Neural versions draw names inside their pills, so the label setting doesn't apply there.
  const labelsApply = family.id !== 'neural'
  // Deferred so dragging the custom colour picker never blocks the input.
  const base = useMemo(() => themeById(themeId, custom), [themeId, custom])
  const theme = useDeferredValue(base)
  const accent = s.accent === 'custom' ? s.accentCustom : ACCENTS[s.accent]
  const opts = useMemo(
    () => ({ highlight: null, team: highlightOf(s.project), theme, dept: s.dept, pill: s.pill, teamScale: s.teamScale, teamGap: s.teamGap, accent, labels: labelsApply ? s.labels : 'all' as const, glow: s.glow }),
    [theme, s, labelsApply, accent],
  )

  // Shareable link with only what differs from the defaults (Gold Constellation, PCDU, Midnight Gold).
  useEffect(() => {
    if (RAW) return
    const p = new URLSearchParams()
    const home = familyById(null)
    if (variant && variant.id !== home.variants[0].id) p.set('design', variant.id)
    else if (!variant && family.id !== home.id) p.set('family', family.id)
    if (s.project.id !== 'pcdu') p.set('project', s.project.id)
    if (themeId !== 'midnight-gold') p.set('theme', themeId)
    if (themeId === 'custom') p.set('color', custom.slice(1))
    if (!s.pill) p.set('pill', '0')
    if (s.dept !== 'above') p.set('dept', s.dept)
    if (s.accent !== 'purple') p.set('accent', s.accent)
    if (s.accent === 'custom') p.set('acolor', s.accentCustom.slice(1))
    if (s.labels !== 'all') p.set('labels', s.labels)
    if (s.glow) p.set('glow', '1')
    if (s.teamScale !== 1) p.set('size', String(s.teamScale))
    if (s.teamGap !== TEAM_GAP) p.set('gap', String(s.teamGap))
    const q = p.toString()
    history.replaceState(null, '', q ? `?${q}` : location.pathname)
  }, [family, variant, s, themeId, custom])

  const svgs = useMemo(
    () => (assets ? Object.fromEntries(family.variants.map((v) => [v.id, render(v, opts, assets)])) : {}),
    [assets, opts, family],
  )
  const urls = useMemo(() => Object.fromEntries(Object.entries(svgs).map(([k, v]) => [k, svgUrl(v)])), [svgs])
  useEffect(() => () => Object.values(urls).forEach(URL.revokeObjectURL), [urls])

  // Gallery tiles: the same version and settings, with someone else's team in the pill.
  const renderFor = useCallback(
    (team: string) => (variant && assets ? svgUrl(render(variant, { ...opts, team }, assets)) : undefined),
    [variant, assets, opts],
  )

  const chooseFamily = (f: Family) => { setFamily(f); setVariant(pick(f, null)) }
  const chooseCustom = (hex: string) => { setCustom(hex); setThemeId('custom') }

  const team = opts.team ? ` - ${opts.team.replace('/', '-')}` : ''
  const filename = variant ? `Medicaid IT - ${variant.name} - ${theme.name}${team}.png` : ''
  const alt = variant ? `${variant.name} background in ${theme.name}` : ''

  if (RAW) return variant && urls[variant.id] ? <img id="raw" src={urls[variant.id]} alt={alt} width={1920} height={1080} /> : null

  return (
    <div className="app">
      <header className="nav">
        <h1>Medicaid IT Teams Backgrounds</h1>
        <FamilyTabs value={family} onChange={chooseFamily} />
        <span />
      </header>
      <main className="work">
        {loadErr && <p role="alert" className="error">{loadErr}</p>}
        {variant && <TeamsPreview url={urls[variant.id]} alt={alt} renderFor={renderFor} />}
        <Filmstrip family={family} value={variant} onChange={setVariant} urls={urls} />
      </main>
      <Inspector
        s={s} set={set} theme={theme} custom={custom} onTheme={setThemeId} onCustom={chooseCustom}
        labelsApply={labelsApply} filename={filename}
        onDownload={(k) => (variant ? exportPng(svgs[variant.id], k, k === 2 ? filename.replace(/\.png$/, ' - 4K.png') : filename) : Promise.resolve())}
      />
    </div>
  )
}
