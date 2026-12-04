import { useState } from 'react'
import type { Project } from '../config/projects'
import { TeamSelect } from './TeamSelect'
import type { Theme } from '../config/theme'
import { STAR_COLOURS, type Dept, type Labels } from '../designs/shared'
import { ThemePicker } from './ThemePicker'
import { HowToSteps } from './HowToApply'

export type Star = 'auto' | keyof typeof STAR_COLOURS
export type Settings = { project: Project; pill: boolean; dept: Dept; star: Star; labels: Labels; glow: boolean }

/** Segmented control for a few text options. */
function Seg<T extends string>({ name, value, options, onChange, disabled }: {
  name: string; value: T; options: [T, string][]; onChange: (v: T) => void; disabled?: boolean
}) {
  return (
    <div role="radiogroup" aria-label={name} className={'seg' + (disabled ? ' off' : '')}>
      {options.map(([v, l]) => (
        <label key={v} className={v === value ? 'on' : ''}>
          <input type="radio" name={name} checked={v === value} disabled={disabled} onChange={() => onChange(v)} />{l}
        </label>
      ))}
    </div>
  )
}

const STAR_NAME: Record<Star, string> = { auto: 'Matches the background', gold: 'Gold', cyan: 'Cyan', white: 'White' }

export function Inspector({ s, set, theme, custom, onTheme, onCustom, labelsApply, onDownload, filename }: {
  s: Settings; set: (p: Partial<Settings>) => void
  theme: Theme; custom: string; onTheme: (id: string) => void; onCustom: (hex: string) => void
  /** False for versions whose names are part of the drawing (Neural pills), where hiding them makes no sense. */
  labelsApply: boolean
  onDownload: (scale: 1 | 2) => Promise<void>; filename: string
}) {
  const [busy, setBusy] = useState<1 | 2 | null>(null)
  const [err, setErr] = useState('')
  const go = async (k: 1 | 2) => {
    setBusy(k); setErr('')
    try { await onDownload(k) } catch (e) { setErr((e as Error).message) } finally { setBusy(null) }
  }
  const neutral = s.project.id === 'all'
  return (
    <aside className="inspector" aria-label="Settings">
      <div className="scroll">
        <section>
          <h2 id="team-l">Your team</h2>
          <TeamSelect value={s.project} onChange={(project) => set({ project })} />
          <p className="hint">{neutral ? 'No star is highlighted' : s.project.fullName ?? `${s.project.label} gets the highlighted star`}</p>
          <div className="row">
            <div><div className="row-label" id="pill-l">Show team name</div><div className="hint">The ★ {neutral ? 'team' : s.project.label} pill under the title</div></div>
            <button type="button" role="switch" aria-checked={s.pill && !neutral} aria-labelledby="pill-l" className="switch" disabled={neutral} onClick={() => set({ pill: !s.pill })}><i /></button>
          </div>
        </section>
        <section>
          <h2>Department name</h2>
          <Seg name="Department name" value={s.dept} onChange={(dept) => set({ dept })} options={[['above', 'Above title'], ['below', 'Below title'], ['off', 'Hidden']]} />
          <p className="hint">NC Department of Health and Human Services</p>
        </section>
        <section>
          <ThemePicker value={theme} custom={custom} onChange={onTheme} onCustom={onCustom} />
        </section>
        <section>
          <h2>Star colour</h2>
          <div className="row">
          <div role="radiogroup" aria-label="Star colour" className="swatches">
            {(Object.keys(STAR_NAME) as Star[]).map((k) => (
              <label key={k} className={'swatch' + (k === s.star ? ' on' : '')} title={STAR_NAME[k]}>
                <input type="radio" name="star" checked={k === s.star} onChange={() => set({ star: k })} />
                <span className={'dot' + (k === 'auto' ? ' auto' : '')} style={k === 'auto' ? undefined : { background: STAR_COLOURS[k].highlight }}>{k === 'auto' ? 'A' : ''}</span>
                <span className="sr">{STAR_NAME[k]}</span>
              </label>
            ))}
          </div>
            {/* Glow sits beside the colours so the panel fits without scrolling. */}
            <div className="inline-switch">
              <span id="glow-l">Glow</span>
              <button type="button" role="switch" aria-checked={s.glow} aria-labelledby="glow-l" className="switch" title="Soft light around each system. Off looks crisper on video" onClick={() => set({ glow: !s.glow })}><i /></button>
            </div>
          </div>
          <p className="hint">{STAR_NAME[s.star]} · glow {s.glow ? 'on' : 'off'}</p>
        </section>
        <section>
          <h2>System labels</h2>
          <Seg name="System labels" value={s.labels} disabled={!labelsApply} onChange={(labels) => set({ labels })} options={[['all', 'All'], ['mine', 'Only mine'], ['none', 'None']]} />
          <p className="hint">{labelsApply ? 'Fewer names looks calmer behind your face' : 'The names are part of this version, so they always show'}</p>
        </section>

      </div>
      <div className="dl">
        <div className="dl-buttons">
          <button type="button" className="primary" onClick={() => go(1)} disabled={busy !== null}>{busy === 1 ? 'Preparing…' : 'Download HD'}</button>
          <button type="button" className="small" onClick={() => go(2)} disabled={busy !== null} aria-label="Download 4K, 3840 by 2160">{busy === 2 ? '…' : '4K'}</button>
        </div>
        <p className="hint">1920 × 1080 · recommended for Teams</p>
        {err && <p role="alert" className="error">{err}. Try again, or use another browser.</p>}
        <details>
          <summary>How to add it in Teams</summary>
          <HowToSteps />
        </details>
        <p className="hint file" title={filename}>{filename}</p>
      </div>
    </aside>
  )
}
